const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export function cleanCard(b) {
  const l = Array.isArray(b?.l) ? b.l : [];
  const photo = typeof b?.photo === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(b.photo) && b.photo.length <= 450000 ? b.photo : '';
  const d = {
    to: str(b?.to, 28), from: str(b?.from, 28),
    l: [str(l[0], 90), str(l[1], 90), str(l[2], 90)],
    wish: str(b?.wish, 420), cap: str(b?.cap, 50),
    theme: ['ember', 'naija', 'forest', 'night'].includes(b?.theme) ? b.theme : 'ember',
    photo
  };
  if (!d.to || !d.from || !d.l[0] || !d.l[1] || !d.l[2]) return null;
  return d;
}
export const rid = () => {
  const a = 'abcdefghjkmnpqrstuvwxyz23456789';
  const b = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(b, x => a[x % a.length]).join('');
};
export const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
