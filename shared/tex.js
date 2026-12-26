// Martingale — mini-compilateur TeX → MathML.
// Couvre le sous-ensemble utilisé par la revue (fractions, indices, racines,
// grec, opérateurs, \mathbb, \text, accents). MathML Core est rendu nativement
// par les navigateurs : aucune bibliothèque, aucune police à charger.

const GREEK = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ϵ', varepsilon: 'ε', zeta: 'ζ', eta: 'η',
  theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π',
  rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'ϕ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
  ell: 'ℓ', partial: '∂', nabla: '∇', infty: '∞',
};
const OPS = {
  cdot: '·', times: '×', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', approx: '≈', sim: '∼',
  to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', mapsto: '↦', pm: '±', mp: '∓', mid: '∣',
  in: '∈', propto: '∝', equiv: '≡', perp: '⊥', ldots: '…', cdots: '⋯', top: '⊤', star: '⋆',
  langle: '⟨', rangle: '⟩', uparrow: '↑', downarrow: '↓', infty: '∞',
};
const IGNORED = new Set(['textstyle', 'displaystyle', 'big', 'Big', 'bigg', 'Bigg', 'limits', 'nolimits']);
const LARGE = { sum: '∑', prod: '∏', int: '∫' };
const FUNCS = new Set(['max', 'min', 'ln', 'log', 'exp', 'lim', 'sup', 'inf', 'arg', 'sinh', 'cosh', 'Var', 'Cov', 'diag']);
const ACCENTS = { hat: '^', bar: '¯', tilde: '~', dot: '˙' };
const SPACES = { ',': '0.17em', ';': '0.28em', ':': '0.22em', quad: '1em', qquad: '2em', '!': '0' };

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function tokenize(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    if (c === '\\') {
      const m = /^\\([A-Za-z]+|.)/.exec(src.slice(i));
      out.push({ t: 'cmd', v: m[1], p: i, e: i + m[0].length }); i += m[0].length; continue;
    }
    if (/[0-9.]/.test(c)) {
      const m = /^[0-9]*\.?[0-9]+|^[0-9]+/.exec(src.slice(i));
      out.push({ t: 'num', v: m[0], p: i, e: i + m[0].length }); i += m[0].length; continue;
    }
    if (/[A-Za-z]/.test(c)) { out.push({ t: 'id', v: c, p: i, e: i + 1 }); i++; continue; }
    out.push({ t: 'sym', v: c, p: i, e: i + 1 }); i++;
  }
  return out;
}

class Parser {
  constructor(tokens, src) { this.k = tokens; this.i = 0; this.src = src; }
  peek() { return this.k[this.i]; }
  next() { return this.k[this.i++]; }

  // Suite d'atomes jusqu'à « } » ou \right ou fin.
  list(stop) {
    const items = [];
    while (this.i < this.k.length) {
      const tk = this.peek();
      if (stop === '}' && tk.t === 'sym' && tk.v === '}') break;
      if (stop === 'right' && tk.t === 'cmd' && tk.v === 'right') break;
      let a = this.atom();
      if (a === null) continue;
      a = this.scripts(a);
      items.push(a);
    }
    return items.join('');
  }

  group() {
    const tk = this.peek();
    if (tk && tk.t === 'sym' && tk.v === '{') {
      this.next();
      const inner = this.list('}');
      this.next();
      return `<mrow>${inner}</mrow>`;
    }
    return this.atom() ?? '<mrow></mrow>';
  }

  rawGroup() {
    // Contenu littéral entre accolades (pour \text, \mathrm…), espaces compris.
    if (!(this.peek()?.t === 'sym' && this.peek().v === '{')) return this.next()?.v ?? '';
    const open = this.next();
    let depth = 1, close = open;
    while (this.i < this.k.length) {
      const tk = this.next();
      if (tk.t === 'sym' && tk.v === '{') depth++;
      if (tk.t === 'sym' && tk.v === '}' && --depth === 0) { close = tk; break; }
    }
    return this.src.slice(open.e, close.p);
  }

  scripts(base) {
    let sub = null, sup = null;
    for (;;) {
      const tk = this.peek();
      if (!tk || tk.t !== 'sym') break;
      if (tk.v === '_' && sub === null) { this.next(); sub = this.group(); continue; }
      if (tk.v === '^' && sup === null) { this.next(); sup = this.group(); continue; }
      if (tk.v === "'") { this.next(); sup = '<mo>′</mo>'; continue; }
      break;
    }
    const large = /data-large/.test(base);
    if (sub && sup) return large ? `<munderover>${base}${sub}${sup}</munderover>` : `<msubsup>${base}${sub}${sup}</msubsup>`;
    if (sub) return large && !/∫/.test(base) ? `<munder>${base}${sub}</munder>` : `<msub>${base}${sub}</msub>`;
    if (sup) return `<msup>${base}${sup}</msup>`;
    return base;
  }

  atom() {
    const tk = this.next();
    if (!tk) return null;
    if (tk.t === 'num') return `<mn>${tk.v}</mn>`;
    if (tk.t === 'id') return `<mi>${tk.v}</mi>`;
    if (tk.t === 'sym') {
      if (tk.v === '{') { const inner = this.list('}'); this.next(); return `<mrow>${inner}</mrow>`; }
      if (tk.v === '}') return null;
      if (tk.v === '&' || tk.v === '~') return '<mspace width="0.28em"></mspace>';
      const glyph = { '-': '−', '*': '∗' }[tk.v] ?? tk.v;
      return `<mo>${esc(glyph)}</mo>`;
    }
    const c = tk.v;
    if (c in GREEK) return /[A-Z]/.test(c[0]) || c === 'partial' || c === 'infty' || c === 'nabla' ? `<mi mathvariant="normal">${GREEK[c]}</mi>` : `<mi>${GREEK[c]}</mi>`;
    if (c in OPS) return `<mo>${OPS[c]}</mo>`;
    if (c in LARGE) return `<mo data-large="1" largeop="true">${LARGE[c]}</mo>`;
    if (c in SPACES) return `<mspace width="${SPACES[c]}"></mspace>`;
    if (c === ' ') return '<mspace width="0.25em"></mspace>';
    if (FUNCS.has(c)) return `<mi mathvariant="normal">${c}</mi><mo>&#x2061;</mo>`;
    if (c === 'operatorname') return `<mi mathvariant="normal">${esc(this.rawGroup())}</mi><mo>&#x2061;</mo>`;
    if (c === 'frac' || c === 'dfrac' || c === 'tfrac') return `<mfrac>${this.group()}${this.group()}</mfrac>`;
    if (c === 'sqrt') return `<msqrt>${this.group()}</msqrt>`;
    if (c === 'mathbb') {
      const v = this.rawGroup();
      const map = { E: '𝔼', P: 'ℙ', Q: 'ℚ', R: 'ℝ', N: 'ℕ', '1': '𝟙' };
      return `<mi>${map[v] ?? esc(v)}</mi>`;
    }
    if (IGNORED.has(c)) return null;
    if (c === 'mathcal') return `<mi mathvariant="script">${esc(this.rawGroup())}</mi>`;
    if (c === 'mathrm' || c === 'mathsf') return `<mi mathvariant="normal">${esc(this.rawGroup())}</mi>`;
    if (c === 'mathbf' || c === 'boldsymbol') return `<mi mathvariant="bold">${esc(this.rawGroup())}</mi>`;
    if (c === 'text') return `<mtext>${esc(this.rawGroup())}</mtext>`;
    if (c in ACCENTS) return `<mover accent="true">${this.group()}<mo>${ACCENTS[c]}</mo></mover>`;
    if (c === 'left') {
      const open = this.next();
      const inner = this.list('right');
      this.next(); // \right
      const close = this.next();
      const f = (t) => (t.v === '.' ? '' : `<mo stretchy="true">${esc(t.t === 'cmd' ? (t.v === '{' ? '{' : t.v === '}' ? '}' : OPS[t.v] ?? t.v) : t.v)}</mo>`);
      return `<mrow>${f(open)}${inner}${f(close)}</mrow>`;
    }
    if (c === '{' || c === '}') return `<mo>${c}</mo>`;
    if (c === '\\') return '<mspace width="1em"></mspace>';
    // Commande inconnue : on l'affiche telle quelle plutôt que d'échouer.
    return `<mtext>\\${esc(c)}</mtext>`;
  }
}

/** Compile une expression TeX en MathML. */
export function tex(src, { display = true, label } = {}) {
  const body = new Parser(tokenize(src), src).list().replace(/ data-large="1"/g, '');
  const aria = label ? ` aria-label="${esc(label)}"` : '';
  return `<math${display ? ' display="block"' : ''}${aria}><mrow>${body}</mrow></math>`;
}

/** Remplace $…$ (en ligne) dans un texte HTML par du MathML. */
export function inlineTex(html) {
  return html.replace(/\$([^$]+)\$/g, (_, s) => tex(s, { display: false }));
}
