import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

// Zone coordinates use a fixed 0–1000 square (x east, y north), independent of image resolution.
export const MAP_SIZE = 1000;

export function saveZone({ id, shape, type, title, note, x, y, radius }, uid) {
  const fields = {
    shape, type, x, y,
    title: title.trim(),
    note: note.trim(),
    radius: shape === 'circle' ? radius : 0,
    updatedAt: serverTimestamp(),
  };
  return id
    ? updateDoc(doc(db, 'mapZones', id), fields)
    : addDoc(collection(db, 'mapZones'), { ...fields, createdBy: uid, createdAt: serverTimestamp() });
}

export const deleteZone = (id) => deleteDoc(doc(db, 'mapZones', id));
