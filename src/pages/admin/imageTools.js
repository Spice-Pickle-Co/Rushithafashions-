// Shrinks a photo in the browser before upload: max 1200 px on the long side, aiming for ~100 KB.
// Keeps the shop fast and the free Supabase storage small. Phone photos (3–6 MB) come out at 60–120 KB.

const TARGET_KB = 110;
const MAX_SIDE = 1200;
const ACCEPT = ['image/jpeg', 'image/png', 'image/webp'];

export const ACCEPT_ATTR = ACCEPT.join(',');
export const isSupportedImage = (file) => ACCEPT.includes(file.type);

const toBlob = (canvas, type, q) => new Promise((resolve) => canvas.toBlob(resolve, type, q));

export async function compressImage(file) {
  const bmp = await createImageBitmap(file); // applies the phone's rotation automatically
  let scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  let best = null;

  for (let round = 0; round < 6; round += 1) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bmp.width * scale));
    canvas.height = Math.max(1, Math.round(bmp.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);

    for (let q = 0.86; q >= 0.5; q -= 0.06) {
      let blob = await toBlob(canvas, 'image/webp', q);
      if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', q); // older Safari can't write WebP
      if (!blob) continue;
      if (!best || blob.size < best.size) best = blob;
      if (blob.size <= TARGET_KB * 1024) { bmp.close?.(); return blob; }
    }
    scale *= 0.85; // still too big at the lowest quality → shrink and try again
  }
  bmp.close?.();
  if (!best) throw new Error('Could not process this image. Try a JPG or PNG.');
  return best;
}

export const kb = (bytes) => `${Math.max(1, Math.round(bytes / 1024))} KB`;
