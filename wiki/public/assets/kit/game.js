// The game's files, copied out of the client jar by tools/gamefiles.py and served with the site, so a demo never
// waits on Mojang's servers; and the small drawing helpers every demo needs. Shared by every wiki's demos; edit it in
// the templates (templates/_shared/kit) and run sync-kit.py.

const colors = new Map();
/** An ARGB int as a CSS colour. */
export function css(argb) {
  let c = colors.get(argb);
  if (!c) {
    const a = (argb >>> 24) & 255, r = (argb >>> 16) & 255, g = (argb >>> 8) & 255, b = argb & 255;
    c = `rgba(${r},${g},${b},${(a / 255).toFixed(3)})`;
    colors.set(argb, c);
  }
  return c;
}

/** Pixel art from strings: each {@code mark} in {@code rows} is one GUI pixel in {@code argb}. */
export function pixels(ctx, rows, x, y, argb, mark = 'X') {
  ctx.fillStyle = css(argb >>> 0);
  rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === mark) ctx.fillRect(x + i, y + j, 1, 1); });
}

/**
 * The game's files under {@code base}/game/, at the paths they have in the client jar. {@code base} is the URL of the
 * demo's folder: {@code new URL('.', import.meta.url)}.
 */
export function gameFiles(base) {
  const url = path => new URL('game/' + path, base);
  const bytes = async path => {
    const res = await fetch(url(path));
    if (!res.ok) throw new Error(`${path}: ${res.status}`);
    return new Uint8Array(await res.arrayBuffer());
  };
  return {
    url: path => url(path).href,
    bytes,
    json: async path => JSON.parse(new TextDecoder().decode(await bytes(path))),
    image: async path => createImageBitmap(new Blob([await bytes(path)], { type: 'image/png' })),
    /** Runs {@code each} on every path, {@code at} a time; returns what failed rather than throwing. */
    async each(paths, each, at = 8) {
      const queue = [...paths], failed = [];
      await Promise.all(Array.from({ length: at }, async () => {
        while (queue.length) {
          const path = queue.shift();
          await each(path).catch(e => failed.push(e));
        }
      }));
      return failed;
    },
  };
}
