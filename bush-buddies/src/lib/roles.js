export const ROLE_RANK = { pending: 0, member: 1, moderator: 2, admin: 3, owner: 4 };
export const rankOf = (role) => ROLE_RANK[role] ?? 0;
export const isApproved = (role) => rankOf(role) >= 1;
export const isStaff = (role) => rankOf(role) >= 2;
export const isAdmin = (role) => rankOf(role) >= 3;

/** Roles `actor` may assign to `target`. Mirrors firestore.rules, which is the real enforcement. */
export function assignableRoles(actor, target) {
  const mine = rankOf(actor.role);
  if (actor.uid === target.uid || mine < 2 || rankOf(target.role) >= mine) return [];
  if (mine === 2) return target.role === 'pending' ? ['pending', 'member'] : [];
  return ['pending', 'member', 'moderator', 'admin'].filter((role) => rankOf(role) <= mine);
}
