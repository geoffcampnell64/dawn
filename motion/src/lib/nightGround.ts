// A real night-lights ground for the film's maps (Geoff 14 Dec, chart sparkle): NASA's Earth at night (public/earth/earth-night.jpg,
// equirectangular), reprojected once into a map's own projection through its invert(), at half resolution, and cached per key, so
// every frame only draws an image. Deterministic: same texture, same projection, same pixels.
import {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

const cache: Record<string, HTMLCanvasElement> = {};
export const useNightGround = (key: string, invert: (p: [number, number]) => [number, number] | null, w = 1920, h = 1080, src = 'earth/earth-night.jpg') => {
  const [ready, setReady] = useState(() => !!cache[key]);
  const [handle] = useState(() => (cache[key] ? null : delayRender(`night ground ${key}`)));
  useEffect(() => {
    if (cache[key]) { if (handle !== null) continueRender(handle); return; }
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => {
      const tc = document.createElement('canvas'); tc.width = img.width; tc.height = img.height;
      const tx = tc.getContext('2d')!; tx.drawImage(img, 0, 0); const sd = tx.getImageData(0, 0, img.width, img.height).data;
      const s = 2, ow = Math.ceil(w / s), oh = Math.ceil(h / s);
      const out = document.createElement('canvas'); out.width = ow; out.height = oh; const ox = out.getContext('2d')!, id = ox.createImageData(ow, oh), d = id.data;
      for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) {
        const ll = invert([x * s + s / 2, y * s + s / 2]); if (!ll || !isFinite(ll[0]) || !isFinite(ll[1])) continue;
        const u = Math.min(img.width - 1, Math.max(0, Math.floor(((ll[0] + 180) / 360) * img.width))), v = Math.min(img.height - 1, Math.max(0, Math.floor(((90 - ll[1]) / 180) * img.height)));
        const si = (v * img.width + u) * 4, di = (y * ow + x) * 4; d[di] = sd[si]; d[di + 1] = sd[si + 1]; d[di + 2] = sd[si + 2]; d[di + 3] = 255;
      }
      ox.putImageData(id, 0, 0); cache[key] = out; setReady(true); if (handle !== null) continueRender(handle);
    };
    img.onerror = () => { if (handle !== null) continueRender(handle); };
    img.src = staticFile(src);
  }, []); // eslint-disable-line
  return ready ? cache[key] ?? null : null;
};

// a plain image for canvas drawing, loaded once (held render until it arrives)
const imgs: Record<string, HTMLImageElement> = {};
export const useImageOnce = (src: string) => {
  const [ready, setReady] = useState(() => !!imgs[src]);
  const [handle] = useState(() => (imgs[src] ? null : delayRender(`image ${src}`)));
  useEffect(() => {
    if (imgs[src]) { if (handle !== null) continueRender(handle); return; }
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => { imgs[src] = img; setReady(true); if (handle !== null) continueRender(handle); };
    img.onerror = () => { if (handle !== null) continueRender(handle); };
    img.src = staticFile(src);
  }, []); // eslint-disable-line
  return ready ? imgs[src] ?? null : null;
};
