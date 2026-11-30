// The game's font, read from its own files the way the game reads them: capitals 7 pixels tall, on a baseline 7 below
// the text's top. Shared by every wiki's demos; edit it in the templates (templates/_shared/kit) and run sync-kit.py.

import { css } from './game.js';

export const LINE = 9;
const FALLBACK = '8px sans-serif';
const decoder = new TextDecoder();

export class Font {
  constructor() {
    this.ctx = document.createElement('canvas').getContext('2d');
    this.ctx.font = FALLBACK;
    this.glyphs = new Map([[' ', { advance: 4 }], ['‌', { advance: 0 }]]);
    this.tints = new Map();
    this.cache = new Map();
  }

  /** The font the game ships, from {@code paths} (its character table and the sheets it names) read with {@code files}. */
  static async fromGame(files, paths) {
    const bytes = new Map(await Promise.all(paths.map(async path => [path, await files.bytes(path)])));
    const table = paths.find(path => path.endsWith('.json'));
    const { providers } = JSON.parse(decoder.decode(bytes.get(table))), sheets = new Map();
    await Promise.all(providers.map(async ({ file }) => {
      const path = `assets/minecraft/textures/${file.replace('minecraft:', '')}`;
      sheets.set(file, await createImageBitmap(new Blob([bytes.get(path)], { type: 'image/png' })));
    }));
    const font = new Font();
    font.load({ providers, sheets });
    return font;
  }

  /** Each sheet's cells become glyphs as wide as their rightmost pixel; the first sheet to have a character keeps it. */
  load({ providers, sheets }) {
    for (const { file, chars, ascent, height = 8 } of providers) {
      const sheet = sheets.get(file), cols = [...chars[0]].length, cw = sheet.width / cols, ch = sheet.height / chars.length, scale = height / ch;
      const canvas = Object.assign(document.createElement('canvas'), { width: sheet.width, height: sheet.height });
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(sheet, 0, 0);
      const { data } = ctx.getImageData(0, 0, sheet.width, sheet.height);
      const inked = (x, y) => { for (let i = 0; i < ch; i++) if (data[((y + i) * sheet.width + x) * 4 + 3]) return true; return false; };
      chars.forEach((row, j) => [...row].forEach((c, i) => {
        if (c === '\0' || this.glyphs.has(c)) return;
        const sx = i * cw, sy = j * ch;
        let w = cw;
        while (w > 0 && !inked(sx + w - 1, sy)) w--;
        this.glyphs.set(c, { sheet, sx, sy, sw: w, sh: ch, dw: w * scale, dh: height, top: 7 - ascent, advance: Math.floor(0.5 + w * scale) + 1 });
      }));
    }
    this.cache.clear();
  }

  /** The game draws what these sheets lack from Unifont, too large to fetch for a few characters: the browser's font stands in. */
  glyph(c) {
    let g = this.glyphs.get(c);
    if (!g) this.glyphs.set(c, g = { text: true, advance: Math.ceil(this.ctx.measureText(c).width) });
    return g;
  }

  /** {@code sheet} in one colour. */
  tint(sheet, rgb) {
    let tints = this.tints.get(rgb);
    if (!tints) this.tints.set(rgb, tints = new Map());
    let canvas = tints.get(sheet);
    if (!canvas) {
      canvas = Object.assign(document.createElement('canvas'), { width: sheet.width, height: sheet.height });
      const ctx = canvas.getContext('2d');
      ctx.drawImage(sheet, 0, 0);
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = css((0xFF000000 | rgb) >>> 0);
      ctx.fillRect(0, 0, sheet.width, sheet.height);
      tints.set(sheet, canvas);
    }
    return canvas;
  }

  /** {@code s} at ({@code x}, {@code y}) in GUI pixels, in an ARGB colour as the game takes it. */
  draw(ctx, s, x, y, color) {
    const c = color >>> 0, rgb = c & 0xFFFFFF, alpha = ctx.globalAlpha;
    ctx.globalAlpha = alpha * (c >>> 24) / 255;
    for (const char of s) {
      const g = this.glyph(char);
      if (g.sheet) ctx.drawImage(this.tint(g.sheet, rgb), g.sx, g.sy, g.sw, g.sh, x, y + g.top, g.dw, g.dh);
      else if (g.text) {
        ctx.font = FALLBACK;
        ctx.fillStyle = css((0xFF000000 | rgb) >>> 0);
        ctx.fillText(char, x, y + 7);
      }
      x += g.advance;
    }
    ctx.globalAlpha = alpha;
  }

  /** The game's drop shadow: the colour at a quarter brightness, a pixel down and right, under the text. */
  drawShadowed(ctx, s, x, y, color) {
    const c = color >>> 0;
    this.draw(ctx, s, x + 1, y + 1, ((c & 0xFF000000) | ((c & 0xFCFCFC) >> 2)) >>> 0);
    this.draw(ctx, s, x, y, c);
  }

  width(s) {
    if (!s) return 0;
    let w = this.cache.get(s);
    if (w === undefined) {
      w = 0;
      for (const c of s) w += this.glyph(c).advance;
      if (this.cache.size > 6000) this.cache.clear();
      this.cache.set(s, w);
    }
    return w;
  }

  /** The longest start of {@code s} no wider than {@code w}. */
  substrByWidth(s, w) {
    let lo = 0, hi = s.length;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.width(s.slice(0, mid)) <= w) lo = mid;
      else hi = mid - 1;
    }
    return s.slice(0, lo);
  }

  /** {@code s} cut to {@code w} with "...", as the game ellipsizes a label. */
  ellipsize(s, w) {
    if (this.width(s) <= w) return s;
    return this.substrByWidth(s, Math.max(0, w - this.width('...'))).trimEnd() + '...';
  }

  /** {@code s} broken into lines no wider than {@code w}, at spaces where it can be. */
  wrap(s, w) {
    const lines = [];
    for (const para of String(s).split('\n')) {
      let line = '';
      for (const word of para.split(' ')) {
        const next = line ? line + ' ' + word : word;
        if (this.width(next) <= w || !line) {
          line = next;
          while (this.width(line) > w && line.length > 1) {
            const fit = this.substrByWidth(line, w) || line[0];
            lines.push(fit);
            line = line.slice(fit.length);
          }
        } else {
          lines.push(line);
          line = word;
        }
      }
      lines.push(line);
    }
    return lines;
  }

  wrapHeight(s, w) {
    return this.wrap(s, w).length * LINE;
  }
}
