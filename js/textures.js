// Procedural offscreen textures for gritty atmospheric hospital realism

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

class TextureLibrary {
  constructor() {
    this.cache = {};
  }

  get(name) {
    if (this.cache[name]) return this.cache[name];
    let tex = null;
    if (name === 'grunge') tex = this._makeGrunge(256, 256);
    else if (name === 'tile') tex = this._makeHospitalTile(128, 128);
    else if (name === 'brushedMetal') tex = this._makeBrushedMetal(128, 128);
    else if (name === 'stain') tex = this._makeStainMap(256, 256);
    this.cache[name] = tex;
    return tex;
  }

  // Fine film grain & weathered plaster speckles
  _makeGrunge(w, h) {
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(w, h);
    const d = img.data;
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < d.length; i += 4) {
      const n = rand();
      const v = n > 0.5 ? 210 : 12;
      d[i] = v;
      d[i + 1] = v + 8;
      d[i + 2] = v + 12;
      d[i + 3] = Math.floor(rand() * 22);
    }
    ctx.putImageData(img, 0, 0);

    // Subtle vertical water streaks & plaster blemishes
    for (let s = 0; s < 26; s++) {
      const x = rand() * w;
      const y = rand() * h;
      const len = 25 + rand() * 80;
      const g = ctx.createLinearGradient(x, y, x, y + len);
      g.addColorStop(0, 'rgba(6, 12, 16, 0.14)');
      g.addColorStop(1, 'rgba(6, 12, 16, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, 1 + rand() * 3.5, len);
    }
    return c;
  }

  // Weathered ceramic clinical tiles
  _makeHospitalTile(w, h) {
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#15252d';
    ctx.fillRect(0, 0, w, h);

    const step = 32;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const shade = ((x * 7 + y * 13) % 17) - 8;
        ctx.fillStyle = `rgb(${20 + shade * 0.4}, ${36 + shade * 0.6}, ${44 + shade * 0.7})`;
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
        // Subtle ceramic bevel highlight
        ctx.fillStyle = 'rgba(155, 220, 232, 0.045)';
        ctx.fillRect(x + 1, y + 1, step - 2, 2);
        ctx.fillStyle = 'rgba(4, 8, 12, 0.25)';
        ctx.fillRect(x + 1, y + step - 2, step - 2, 1);
      }
    }
    return c;
  }

  // Brushed industrial steel streaks
  _makeBrushedMetal(w, h) {
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#243640';
    ctx.fillRect(0, 0, w, h);
    let seed = 4242;
    const rand = () => {
      seed = (seed * 48271) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 160; i++) {
      const y = rand() * h;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(210,235,245,0.045)' : 'rgba(4,9,13,0.08)';
      ctx.fillRect(0, y, w, 1);
    }
    return c;
  }

  // Soft damp blotches for aged hospital corners
  _makeStainMap(w, h) {
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');
    let seed = 9001;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 18; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 24 + rand() * 54;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, 'rgba(6, 13, 16, 0.22)');
      g.addColorStop(1, 'rgba(6, 13, 16, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return c;
  }
}

export const textures = new TextureLibrary();
