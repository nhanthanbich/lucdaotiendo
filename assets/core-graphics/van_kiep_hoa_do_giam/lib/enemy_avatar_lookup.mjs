const slug = (name) => String(name ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[đĐ]/g, 'd')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '_')
  .replace(/^_+|_+$/g, '');

export function createEnemyAvatarLookup(enemies, avatarPathForEnemy) {
  const byName = new Map();
  for (const enemy of enemies ?? []) {
    const key = slug(enemy?.ten);
    if (!key) continue;
    const matches = byName.get(key) ?? [];
    matches.push(enemy);
    byName.set(key, matches);
  }

  const avatars = new Map();
  for (const [key, matches] of byName) {
    if (matches.length !== 1) continue;
    const path = avatarPathForEnemy(matches[0]);
    if (path) avatars.set(key, path);
  }

  return (name) => avatars.get(slug(name)) ?? null;
}
