// Martingale — utilitaires du navigateur.

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Typographie française : espaces fines insécables avant ; : ! ? » % et après «. Ne touche ni aux balises ni au TeX. */
export function frTypo(html) {
  return String(html).split(/(<[^>]+>|\$[^$]+\$)/g).map((part, i) => {
    if (i % 2) return part;
    return part
      .replace(/\s+([;:!?»%])/g, ' $1')
      .replace(/([^\s («&])([!?»])/g, '$1 $2')
      .replace(/«\s*/g, '« ');
  }).join('');
}

const nf = new Map();
/** Format numérique français, mis en cache par précision. */
export function fmt(x, digits = 2, opts = {}) {
  if (!Number.isFinite(x)) return '—';
  const key = `${digits}:${opts.sign ? 1 : 0}`;
  if (!nf.has(key)) nf.set(key, new Intl.NumberFormat('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay: opts.sign ? 'exceptZero' : 'auto' }));
  return nf.get(key).format(x);
}
export const pct = (x, digits = 1, opts) => `${fmt(x * 100, digits, opts)} %`;
export const bps = (x) => `${fmt(x * 1e4, 0)} pb`;
export const minutes = (m) => {
  const total = Math.round(m * 60);
  const mm = Math.floor(total / 60), ss = total % 60;
  if (!mm) return `${ss} s`;
  return ss ? `${mm} min ${String(ss).padStart(2, '0')}` : `${mm} min`;
};

/** Couleurs du thème courant, lues dans les variables CSS. */
export function theme() {
  const cs = getComputedStyle(document.documentElement);
  const v = (n) => cs.getPropertyValue(n).trim();
  return {
    paper: v('--paper'), paper3: v('--paper-3'), ink: v('--ink'), ink2: v('--ink-2'), ink3: v('--ink-3'), rule: v('--rule'), ruleStrong: v('--rule-strong'),
    accent: v('--accent'), ochre: v('--ochre'), teal: v('--teal'), pos: v('--pos'), neg: v('--neg'),
    mono: v('--f-mono') || 'monospace', ui: v('--f-ui') || 'sans-serif', display: v('--f-display') || 'serif',
  };
}

export function withAlpha(color, a) {
  const c = color.trim();
  if (c.startsWith('#')) {
    const h = c.length === 4 ? c.slice(1).split('').map((x) => x + x).join('') : c.slice(1, 7);
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  }
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (m) { const [r, g, b] = m[1].split(',').map((x) => x.trim()); return `rgba(${r}, ${g}, ${b}, ${a})`; }
  return c;
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const easeOutCubic = (t) => 1 - (1 - t) ** 3;
export const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

/** Exécute `fn` une fois quand l’élément devient visible. */
export function onVisible(el, fn, { threshold = 0.15, once = true } = {}) {
  if (!('IntersectionObserver' in window)) { fn(true); return () => {}; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) { fn(true); if (once) io.disconnect(); }
      else if (!once) fn(false);
    }
  }, { threshold });
  io.observe(el);
  return () => io.disconnect();
}

/** Anime une valeur de 0 à 1. */
export function tween(duration, onFrame, ease = easeOutCubic) {
  if (reducedMotion()) { onFrame(1); return Promise.resolve(); }
  return new Promise((resolve) => {
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / duration);
      onFrame(ease(t));
      if (t < 1) requestAnimationFrame(step); else resolve();
    };
    requestAnimationFrame(step);
  });
}

/** Découpe un titre en mots qui montent l’un après l’autre. */
export function riseWords(html) {
  let i = 0;
  return String(html).split(/(<[^>]+>)/g).map((part, k) => {
    if (k % 2) return part;
    return part.split(/(\s+)/).map((w) => (/^\s+$/.test(w) || !w ? w : `<span class="rise"><span style="--i:${i++}">${w}</span></span>`)).join('');
  }).join('');
}

export const hashString = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

/** Colore un extrait de code JavaScript (mots-clés, nombres, chaînes, commentaires). */
export function highlight(code) {
  const KW = /\b(const|let|var|function|return|for|while|if|else|of|in|new|break|continue|class|this|true|false|null|undefined|await|async|import|export)\b/;
  const re = /(\/\/[^\n]*)|(`[^`]*`|'[^']*'|"[^"]*")|(\b\d[\d_]*(?:\.\d+)?(?:e[-+]?\d+)?\b|\b0x[0-9a-f]+\b)|([A-Za-z_$][\w$]*)/gi;
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
    else if (m[2]) out += `<span class="s">${esc(m[2])}</span>`;
    else if (m[3]) out += `<span class="n">${esc(m[3])}</span>`;
    else out += KW.test(m[4]) && m[4].match(KW)[0] === m[4] ? `<span class="k">${m[4]}</span>` : esc(m[4]);
    last = re.lastIndex;
  }
  return out + esc(code.slice(last));
}

export const icons = {
  arrow: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>',
  close: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>',
  ext: '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M6 3H3v10h10v-3M9 3h4v4M13 3 7 9"/></svg>',
};

/** Effet d’inclinaison 3D qui suit le pointeur, avec reflet. */
export function tilt(el, max = 7) {
  if (reducedMotion() || matchMedia('(hover: none)').matches) return;
  let raf = 0;
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      el.classList.add('tilting');
      el.style.setProperty('--ry', `${(x - 0.5) * 2 * max}deg`);
      el.style.setProperty('--rx', `${(0.5 - y) * 2 * max}deg`);
      el.style.setProperty('--gx', `${x * 100}%`);
      el.style.setProperty('--gy', `${y * 100}%`);
    });
  });
  el.addEventListener('pointerleave', () => {
    cancelAnimationFrame(raf);
    el.classList.remove('tilting');
    el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
  });
}
