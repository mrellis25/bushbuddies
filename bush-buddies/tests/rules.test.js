import { after, before, beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { ref, uploadBytes } from 'firebase/storage';

let env;
const as = (uid) => env.authenticatedContext(uid, { email: `${uid}@test.dev` }).firestore();

const profile = (uid, role = 'pending', extra = {}) => ({
  uid, role, applicationStatus: 'open', displayName: `name-${uid}`, photoURL: '', avatarSource: 'none',
  bio: '', steamId: '', favoriteDinos: [], preferredServers: [], skinCodes: [], ...extra,
});
const checkIn = (uid, extra = {}) => ({
  uid, displayName: `name-${uid}`, photoURL: '', species: 'Carnotaurus', diet: 'carnivore', growth: 50,
  skin: '', region: 'Delta', note: '', checkedInAt: serverTimestamp(), updatedAt: serverTimestamp(), ...extra,
});

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-bush-buddies',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
    storage: { rules: readFileSync('storage.rules', 'utf8') },
  });
});
after(() => env?.cleanup());

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    for (const [uid, role] of Object.entries({
      pend: 'pending', mem: 'member', mem2: 'member', mod: 'moderator', adm: 'admin', own: 'owner',
    })) await setDoc(doc(db, 'users', uid), profile(uid, role));
  });
});

test('sign-up defaults to pending and cannot self-assign a role', async () => {
  await assertFails(setDoc(doc(as('new'), 'users/new'), profile('new', 'member')));
  await assertFails(setDoc(doc(as('new'), 'users/new'), profile('new', 'owner')));
  await assertSucceeds(setDoc(doc(as('new'), 'users/new'), profile('new')));
});

test('approval toggle switches the default role', async () => {
  await assertSucceeds(setDoc(doc(as('adm'), 'siteConfig/settings'),
    { requireApproval: false, discordInvite: '', announcement: '', announcementActive: false }));
  await assertSucceeds(setDoc(doc(as('new'), 'users/new'), profile('new', 'member')));
});

test('own profile: editable fields only', async () => {
  await assertSucceeds(updateDoc(doc(as('mem'), 'users/mem'), { bio: 'hi' }));
  await assertFails(updateDoc(doc(as('mem'), 'users/mem'), { role: 'admin' }));
  await assertFails(updateDoc(doc(as('mem'), 'users/mem'), { discordId: '1' }));
  await assertFails(updateDoc(doc(as('mem'), 'users/mem'), { photoURL: 'https://tracker.example/x.png' }));
  await assertFails(updateDoc(doc(as('mem'), 'users/mem2'), { bio: 'x' }));
});

test('role hierarchy', async () => {
  const set = (actor, target, role) => updateDoc(doc(as(actor), 'users', target), { role });
  await assertFails(set('mem', 'pend', 'member'));
  await assertSucceeds(set('mod', 'pend', 'member'));
  await assertFails(set('mod', 'mem', 'moderator'));
  await assertSucceeds(set('adm', 'mem', 'moderator'));
  await assertFails(set('adm', 'own', 'member'));
  await assertFails(set('adm', 'mem2', 'owner'));
  await assertSucceeds(set('own', 'adm', 'member'));
});

test('pending users are locked out of member data', async () => {
  await assertFails(getDoc(doc(as('pend'), 'users/mem')));
  await assertFails(setDoc(doc(as('pend'), 'checkIns/pend'), checkIn('pend')));
  await assertFails(getDoc(doc(as('pend'), 'siteConfig/private')));
  await assertSucceeds(getDoc(doc(as('pend'), 'users/pend')));
});

test('email is private to its owner and staff', async () => {
  await assertSucceeds(setDoc(doc(as('mem'), 'users/mem/private/account'), { email: 'mem@test.dev' }));
  await assertFails(getDoc(doc(as('mem2'), 'users/mem/private/account')));
  await assertSucceeds(getDoc(doc(as('mod'), 'users/mem/private/account')));
});

test('check-ins: own only, validated, staff can remove', async () => {
  await assertSucceeds(setDoc(doc(as('mem'), 'checkIns/mem'), checkIn('mem')));
  await assertFails(setDoc(doc(as('mem'), 'checkIns/mem2'), checkIn('mem2')));
  await assertFails(setDoc(doc(as('mem'), 'checkIns/mem'), checkIn('mem', { growth: 101 })));
  await assertFails(setDoc(doc(as('mem'), 'checkIns/mem'), checkIn('mem', { displayName: 'impostor' })));
  await assertFails(deleteDoc(doc(as('mem2'), 'checkIns/mem')));
  await assertSucceeds(deleteDoc(doc(as('mod'), 'checkIns/mem')));
});

test('renaming updates profile and live entry in one batch', async () => {
  const db = as('mem');
  await setDoc(doc(db, 'checkIns/mem'), checkIn('mem'));
  const batch = writeBatch(db);
  batch.update(doc(db, 'users/mem'), { displayName: 'Renamed' });
  batch.update(doc(db, 'checkIns/mem'), { displayName: 'Renamed', updatedAt: serverTimestamp() });
  await assertSucceeds(batch.commit());
});

test('map zones: staff write, members read', async () => {
  const zone = { shape: 'circle', type: 'safe', title: 'Camp', note: '', x: 10, y: 10, radius: 50 };
  await assertFails(setDoc(doc(as('mem'), 'mapZones/a'), zone));
  await assertSucceeds(setDoc(doc(as('mod'), 'mapZones/a'), zone));
  await assertSucceeds(getDoc(doc(as('mem'), 'mapZones/a')));
});

test('settings: admin only, invite link validated', async () => {
  const settings = { requireApproval: true, discordInvite: '', announcement: '', announcementActive: false };
  await assertFails(setDoc(doc(as('mod'), 'siteConfig/settings'), settings));
  await assertFails(setDoc(doc(as('adm'), 'siteConfig/settings'), { ...settings, discordInvite: 'javascript:alert(1)' }));
  await assertSucceeds(setDoc(doc(as('adm'), 'siteConfig/settings'), { ...settings, discordInvite: 'https://discord.gg/abc' }));
});

test('storage: avatar owner only, images only', async () => {
  const upload = (uid, path, type) => uploadBytes(
    ref(env.authenticatedContext(uid).storage(), path), new Uint8Array([1, 2, 3]), { contentType: type });
  await assertSucceeds(upload('mem', 'avatars/mem/avatar', 'image/png'));
  await assertFails(upload('mem2', 'avatars/mem/avatar', 'image/png'));
  await assertFails(upload('mem', 'avatars/mem/avatar', 'image/svg+xml'));
});
