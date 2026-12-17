/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const t$2 = globalThis, e$2 = t$2.ShadowRoot && (void 0 === t$2.ShadyCSS || t$2.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, s$2 = Symbol(), o$4 = /* @__PURE__ */ new WeakMap();
let n$3 = class n {
  constructor(t2, e2, o2) {
    if (this._$cssResult$ = true, o2 !== s$2) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t2, this.t = e2;
  }
  get styleSheet() {
    let t2 = this.o;
    const s2 = this.t;
    if (e$2 && void 0 === t2) {
      const e2 = void 0 !== s2 && 1 === s2.length;
      e2 && (t2 = o$4.get(s2)), void 0 === t2 && ((this.o = t2 = new CSSStyleSheet()).replaceSync(this.cssText), e2 && o$4.set(s2, t2));
    }
    return t2;
  }
  toString() {
    return this.cssText;
  }
};
const r$4 = (t2) => new n$3("string" == typeof t2 ? t2 : t2 + "", void 0, s$2), i$3 = (t2, ...e2) => {
  const o2 = 1 === t2.length ? t2[0] : e2.reduce((e3, s2, o3) => e3 + ((t3) => {
    if (true === t3._$cssResult$) return t3.cssText;
    if ("number" == typeof t3) return t3;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t3 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s2) + t2[o3 + 1], t2[0]);
  return new n$3(o2, t2, s$2);
}, S$1 = (s2, o2) => {
  if (e$2) s2.adoptedStyleSheets = o2.map((t2) => t2 instanceof CSSStyleSheet ? t2 : t2.styleSheet);
  else for (const e2 of o2) {
    const o3 = document.createElement("style"), n3 = t$2.litNonce;
    void 0 !== n3 && o3.setAttribute("nonce", n3), o3.textContent = e2.cssText, s2.appendChild(o3);
  }
}, c$2 = e$2 ? (t2) => t2 : (t2) => t2 instanceof CSSStyleSheet ? ((t3) => {
  let e2 = "";
  for (const s2 of t3.cssRules) e2 += s2.cssText;
  return r$4(e2);
})(t2) : t2;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: i$2, defineProperty: e$1, getOwnPropertyDescriptor: h$1, getOwnPropertyNames: r$3, getOwnPropertySymbols: o$3, getPrototypeOf: n$2 } = Object, a$1 = globalThis, c$1 = a$1.trustedTypes, l$1 = c$1 ? c$1.emptyScript : "", p$1 = a$1.reactiveElementPolyfillSupport, d$1 = (t2, s2) => t2, u$1 = { toAttribute(t2, s2) {
  switch (s2) {
    case Boolean:
      t2 = t2 ? l$1 : null;
      break;
    case Object:
    case Array:
      t2 = null == t2 ? t2 : JSON.stringify(t2);
  }
  return t2;
}, fromAttribute(t2, s2) {
  let i2 = t2;
  switch (s2) {
    case Boolean:
      i2 = null !== t2;
      break;
    case Number:
      i2 = null === t2 ? null : Number(t2);
      break;
    case Object:
    case Array:
      try {
        i2 = JSON.parse(t2);
      } catch (t3) {
        i2 = null;
      }
  }
  return i2;
} }, f$1 = (t2, s2) => !i$2(t2, s2), b$1 = { attribute: true, type: String, converter: u$1, reflect: false, useDefault: false, hasChanged: f$1 };
Symbol.metadata ??= Symbol("metadata"), a$1.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let y$1 = class y extends HTMLElement {
  static addInitializer(t2) {
    this._$Ei(), (this.l ??= []).push(t2);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t2, s2 = b$1) {
    if (s2.state && (s2.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t2) && ((s2 = Object.create(s2)).wrapped = true), this.elementProperties.set(t2, s2), !s2.noAccessor) {
      const i2 = Symbol(), h2 = this.getPropertyDescriptor(t2, i2, s2);
      void 0 !== h2 && e$1(this.prototype, t2, h2);
    }
  }
  static getPropertyDescriptor(t2, s2, i2) {
    const { get: e2, set: r2 } = h$1(this.prototype, t2) ?? { get() {
      return this[s2];
    }, set(t3) {
      this[s2] = t3;
    } };
    return { get: e2, set(s3) {
      const h2 = e2?.call(this);
      r2?.call(this, s3), this.requestUpdate(t2, h2, i2);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t2) {
    return this.elementProperties.get(t2) ?? b$1;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d$1("elementProperties"))) return;
    const t2 = n$2(this);
    t2.finalize(), void 0 !== t2.l && (this.l = [...t2.l]), this.elementProperties = new Map(t2.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d$1("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d$1("properties"))) {
      const t3 = this.properties, s2 = [...r$3(t3), ...o$3(t3)];
      for (const i2 of s2) this.createProperty(i2, t3[i2]);
    }
    const t2 = this[Symbol.metadata];
    if (null !== t2) {
      const s2 = litPropertyMetadata.get(t2);
      if (void 0 !== s2) for (const [t3, i2] of s2) this.elementProperties.set(t3, i2);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t3, s2] of this.elementProperties) {
      const i2 = this._$Eu(t3, s2);
      void 0 !== i2 && this._$Eh.set(i2, t3);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s2) {
    const i2 = [];
    if (Array.isArray(s2)) {
      const e2 = new Set(s2.flat(1 / 0).reverse());
      for (const s3 of e2) i2.unshift(c$2(s3));
    } else void 0 !== s2 && i2.push(c$2(s2));
    return i2;
  }
  static _$Eu(t2, s2) {
    const i2 = s2.attribute;
    return false === i2 ? void 0 : "string" == typeof i2 ? i2 : "string" == typeof t2 ? t2.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t2) => this.enableUpdating = t2), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t2) => t2(this));
  }
  addController(t2) {
    (this._$EO ??= /* @__PURE__ */ new Set()).add(t2), void 0 !== this.renderRoot && this.isConnected && t2.hostConnected?.();
  }
  removeController(t2) {
    this._$EO?.delete(t2);
  }
  _$E_() {
    const t2 = /* @__PURE__ */ new Map(), s2 = this.constructor.elementProperties;
    for (const i2 of s2.keys()) this.hasOwnProperty(i2) && (t2.set(i2, this[i2]), delete this[i2]);
    t2.size > 0 && (this._$Ep = t2);
  }
  createRenderRoot() {
    const t2 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S$1(t2, this.constructor.elementStyles), t2;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(true), this._$EO?.forEach((t2) => t2.hostConnected?.());
  }
  enableUpdating(t2) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t2) => t2.hostDisconnected?.());
  }
  attributeChangedCallback(t2, s2, i2) {
    this._$AK(t2, i2);
  }
  _$ET(t2, s2) {
    const i2 = this.constructor.elementProperties.get(t2), e2 = this.constructor._$Eu(t2, i2);
    if (void 0 !== e2 && true === i2.reflect) {
      const h2 = (void 0 !== i2.converter?.toAttribute ? i2.converter : u$1).toAttribute(s2, i2.type);
      this._$Em = t2, null == h2 ? this.removeAttribute(e2) : this.setAttribute(e2, h2), this._$Em = null;
    }
  }
  _$AK(t2, s2) {
    const i2 = this.constructor, e2 = i2._$Eh.get(t2);
    if (void 0 !== e2 && this._$Em !== e2) {
      const t3 = i2.getPropertyOptions(e2), h2 = "function" == typeof t3.converter ? { fromAttribute: t3.converter } : void 0 !== t3.converter?.fromAttribute ? t3.converter : u$1;
      this._$Em = e2;
      const r2 = h2.fromAttribute(s2, t3.type);
      this[e2] = r2 ?? this._$Ej?.get(e2) ?? r2, this._$Em = null;
    }
  }
  requestUpdate(t2, s2, i2, e2 = false, h2) {
    if (void 0 !== t2) {
      const r2 = this.constructor;
      if (false === e2 && (h2 = this[t2]), i2 ??= r2.getPropertyOptions(t2), !((i2.hasChanged ?? f$1)(h2, s2) || i2.useDefault && i2.reflect && h2 === this._$Ej?.get(t2) && !this.hasAttribute(r2._$Eu(t2, i2)))) return;
      this.C(t2, s2, i2);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t2, s2, { useDefault: i2, reflect: e2, wrapped: h2 }, r2) {
    i2 && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t2) && (this._$Ej.set(t2, r2 ?? s2 ?? this[t2]), true !== h2 || void 0 !== r2) || (this._$AL.has(t2) || (this.hasUpdated || i2 || (s2 = void 0), this._$AL.set(t2, s2)), true === e2 && this._$Em !== t2 && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t2));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t3) {
      Promise.reject(t3);
    }
    const t2 = this.scheduleUpdate();
    return null != t2 && await t2, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
        for (const [t4, s3] of this._$Ep) this[t4] = s3;
        this._$Ep = void 0;
      }
      const t3 = this.constructor.elementProperties;
      if (t3.size > 0) for (const [s3, i2] of t3) {
        const { wrapped: t4 } = i2, e2 = this[s3];
        true !== t4 || this._$AL.has(s3) || void 0 === e2 || this.C(s3, void 0, i2, e2);
      }
    }
    let t2 = false;
    const s2 = this._$AL;
    try {
      t2 = this.shouldUpdate(s2), t2 ? (this.willUpdate(s2), this._$EO?.forEach((t3) => t3.hostUpdate?.()), this.update(s2)) : this._$EM();
    } catch (s3) {
      throw t2 = false, this._$EM(), s3;
    }
    t2 && this._$AE(s2);
  }
  willUpdate(t2) {
  }
  _$AE(t2) {
    this._$EO?.forEach((t3) => t3.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t2)), this.updated(t2);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t2) {
    return true;
  }
  update(t2) {
    this._$Eq &&= this._$Eq.forEach((t3) => this._$ET(t3, this[t3])), this._$EM();
  }
  updated(t2) {
  }
  firstUpdated(t2) {
  }
};
y$1.elementStyles = [], y$1.shadowRootOptions = { mode: "open" }, y$1[d$1("elementProperties")] = /* @__PURE__ */ new Map(), y$1[d$1("finalized")] = /* @__PURE__ */ new Map(), p$1?.({ ReactiveElement: y$1 }), (a$1.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const t$1 = globalThis, i$1 = (t2) => t2, s$1 = t$1.trustedTypes, e = s$1 ? s$1.createPolicy("lit-html", { createHTML: (t2) => t2 }) : void 0, h = "$lit$", o$2 = `lit$${Math.random().toFixed(9).slice(2)}$`, n$1 = "?" + o$2, r$2 = `<${n$1}>`, l = document, c = () => l.createComment(""), a = (t2) => null === t2 || "object" != typeof t2 && "function" != typeof t2, u = Array.isArray, d = (t2) => u(t2) || "function" == typeof t2?.[Symbol.iterator], f = "[ 	\n\f\r]", v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, _ = /-->/g, m = />/g, p = RegExp(`>|${f}(?:([^\\s"'>=/]+)(${f}*=${f}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), g = /'/g, $ = /"/g, y2 = /^(?:script|style|textarea|title)$/i, x = (t2) => (i2, ...s2) => ({ _$litType$: t2, strings: i2, values: s2 }), b = x(1), E = Symbol.for("lit-noChange"), A = Symbol.for("lit-nothing"), C = /* @__PURE__ */ new WeakMap(), P = l.createTreeWalker(l, 129);
function V(t2, i2) {
  if (!u(t2) || !t2.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e ? e.createHTML(i2) : i2;
}
const N = (t2, i2) => {
  const s2 = t2.length - 1, e2 = [];
  let n3, l2 = 2 === i2 ? "<svg>" : 3 === i2 ? "<math>" : "", c2 = v;
  for (let i3 = 0; i3 < s2; i3++) {
    const s3 = t2[i3];
    let a2, u2, d2 = -1, f2 = 0;
    for (; f2 < s3.length && (c2.lastIndex = f2, u2 = c2.exec(s3), null !== u2); ) f2 = c2.lastIndex, c2 === v ? "!--" === u2[1] ? c2 = _ : void 0 !== u2[1] ? c2 = m : void 0 !== u2[2] ? (y2.test(u2[2]) && (n3 = RegExp("</" + u2[2], "g")), c2 = p) : void 0 !== u2[3] && (c2 = p) : c2 === p ? ">" === u2[0] ? (c2 = n3 ?? v, d2 = -1) : void 0 === u2[1] ? d2 = -2 : (d2 = c2.lastIndex - u2[2].length, a2 = u2[1], c2 = void 0 === u2[3] ? p : '"' === u2[3] ? $ : g) : c2 === $ || c2 === g ? c2 = p : c2 === _ || c2 === m ? c2 = v : (c2 = p, n3 = void 0);
    const x2 = c2 === p && t2[i3 + 1].startsWith("/>") ? " " : "";
    l2 += c2 === v ? s3 + r$2 : d2 >= 0 ? (e2.push(a2), s3.slice(0, d2) + h + s3.slice(d2) + o$2 + x2) : s3 + o$2 + (-2 === d2 ? i3 : x2);
  }
  return [V(t2, l2 + (t2[s2] || "<?>") + (2 === i2 ? "</svg>" : 3 === i2 ? "</math>" : "")), e2];
};
class S {
  constructor({ strings: t2, _$litType$: i2 }, e2) {
    let r2;
    this.parts = [];
    let l2 = 0, a2 = 0;
    const u2 = t2.length - 1, d2 = this.parts, [f2, v2] = N(t2, i2);
    if (this.el = S.createElement(f2, e2), P.currentNode = this.el.content, 2 === i2 || 3 === i2) {
      const t3 = this.el.content.firstChild;
      t3.replaceWith(...t3.childNodes);
    }
    for (; null !== (r2 = P.nextNode()) && d2.length < u2; ) {
      if (1 === r2.nodeType) {
        if (r2.hasAttributes()) for (const t3 of r2.getAttributeNames()) if (t3.endsWith(h)) {
          const i3 = v2[a2++], s2 = r2.getAttribute(t3).split(o$2), e3 = /([.?@])?(.*)/.exec(i3);
          d2.push({ type: 1, index: l2, name: e3[2], strings: s2, ctor: "." === e3[1] ? I : "?" === e3[1] ? L : "@" === e3[1] ? z : H }), r2.removeAttribute(t3);
        } else t3.startsWith(o$2) && (d2.push({ type: 6, index: l2 }), r2.removeAttribute(t3));
        if (y2.test(r2.tagName)) {
          const t3 = r2.textContent.split(o$2), i3 = t3.length - 1;
          if (i3 > 0) {
            r2.textContent = s$1 ? s$1.emptyScript : "";
            for (let s2 = 0; s2 < i3; s2++) r2.append(t3[s2], c()), P.nextNode(), d2.push({ type: 2, index: ++l2 });
            r2.append(t3[i3], c());
          }
        }
      } else if (8 === r2.nodeType) if (r2.data === n$1) d2.push({ type: 2, index: l2 });
      else {
        let t3 = -1;
        for (; -1 !== (t3 = r2.data.indexOf(o$2, t3 + 1)); ) d2.push({ type: 7, index: l2 }), t3 += o$2.length - 1;
      }
      l2++;
    }
  }
  static createElement(t2, i2) {
    const s2 = l.createElement("template");
    return s2.innerHTML = t2, s2;
  }
}
function M(t2, i2, s2 = t2, e2) {
  if (i2 === E) return i2;
  let h2 = void 0 !== e2 ? s2._$Co?.[e2] : s2._$Cl;
  const o2 = a(i2) ? void 0 : i2._$litDirective$;
  return h2?.constructor !== o2 && (h2?._$AO?.(false), void 0 === o2 ? h2 = void 0 : (h2 = new o2(t2), h2._$AT(t2, s2, e2)), void 0 !== e2 ? (s2._$Co ??= [])[e2] = h2 : s2._$Cl = h2), void 0 !== h2 && (i2 = M(t2, h2._$AS(t2, i2.values), h2, e2)), i2;
}
class R {
  constructor(t2, i2) {
    this._$AV = [], this._$AN = void 0, this._$AD = t2, this._$AM = i2;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t2) {
    const { el: { content: i2 }, parts: s2 } = this._$AD, e2 = (t2?.creationScope ?? l).importNode(i2, true);
    P.currentNode = e2;
    let h2 = P.nextNode(), o2 = 0, n3 = 0, r2 = s2[0];
    for (; void 0 !== r2; ) {
      if (o2 === r2.index) {
        let i3;
        2 === r2.type ? i3 = new k(h2, h2.nextSibling, this, t2) : 1 === r2.type ? i3 = new r2.ctor(h2, r2.name, r2.strings, this, t2) : 6 === r2.type && (i3 = new Z(h2, this, t2)), this._$AV.push(i3), r2 = s2[++n3];
      }
      o2 !== r2?.index && (h2 = P.nextNode(), o2++);
    }
    return P.currentNode = l, e2;
  }
  p(t2) {
    let i2 = 0;
    for (const s2 of this._$AV) void 0 !== s2 && (void 0 !== s2.strings ? (s2._$AI(t2, s2, i2), i2 += s2.strings.length - 2) : s2._$AI(t2[i2])), i2++;
  }
}
class k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t2, i2, s2, e2) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t2, this._$AB = i2, this._$AM = s2, this.options = e2, this._$Cv = e2?.isConnected ?? true;
  }
  get parentNode() {
    let t2 = this._$AA.parentNode;
    const i2 = this._$AM;
    return void 0 !== i2 && 11 === t2?.nodeType && (t2 = i2.parentNode), t2;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t2, i2 = this) {
    t2 = M(this, t2, i2), a(t2) ? t2 === A || null == t2 || "" === t2 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t2 !== this._$AH && t2 !== E && this._(t2) : void 0 !== t2._$litType$ ? this.$(t2) : void 0 !== t2.nodeType ? this.T(t2) : d(t2) ? this.k(t2) : this._(t2);
  }
  O(t2) {
    return this._$AA.parentNode.insertBefore(t2, this._$AB);
  }
  T(t2) {
    this._$AH !== t2 && (this._$AR(), this._$AH = this.O(t2));
  }
  _(t2) {
    this._$AH !== A && a(this._$AH) ? this._$AA.nextSibling.data = t2 : this.T(l.createTextNode(t2)), this._$AH = t2;
  }
  $(t2) {
    const { values: i2, _$litType$: s2 } = t2, e2 = "number" == typeof s2 ? this._$AC(t2) : (void 0 === s2.el && (s2.el = S.createElement(V(s2.h, s2.h[0]), this.options)), s2);
    if (this._$AH?._$AD === e2) this._$AH.p(i2);
    else {
      const t3 = new R(e2, this), s3 = t3.u(this.options);
      t3.p(i2), this.T(s3), this._$AH = t3;
    }
  }
  _$AC(t2) {
    let i2 = C.get(t2.strings);
    return void 0 === i2 && C.set(t2.strings, i2 = new S(t2)), i2;
  }
  k(t2) {
    u(this._$AH) || (this._$AH = [], this._$AR());
    const i2 = this._$AH;
    let s2, e2 = 0;
    for (const h2 of t2) e2 === i2.length ? i2.push(s2 = new k(this.O(c()), this.O(c()), this, this.options)) : s2 = i2[e2], s2._$AI(h2), e2++;
    e2 < i2.length && (this._$AR(s2 && s2._$AB.nextSibling, e2), i2.length = e2);
  }
  _$AR(t2 = this._$AA.nextSibling, s2) {
    for (this._$AP?.(false, true, s2); t2 !== this._$AB; ) {
      const s3 = i$1(t2).nextSibling;
      i$1(t2).remove(), t2 = s3;
    }
  }
  setConnected(t2) {
    void 0 === this._$AM && (this._$Cv = t2, this._$AP?.(t2));
  }
}
class H {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t2, i2, s2, e2, h2) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t2, this.name = i2, this._$AM = e2, this.options = h2, s2.length > 2 || "" !== s2[0] || "" !== s2[1] ? (this._$AH = Array(s2.length - 1).fill(new String()), this.strings = s2) : this._$AH = A;
  }
  _$AI(t2, i2 = this, s2, e2) {
    const h2 = this.strings;
    let o2 = false;
    if (void 0 === h2) t2 = M(this, t2, i2, 0), o2 = !a(t2) || t2 !== this._$AH && t2 !== E, o2 && (this._$AH = t2);
    else {
      const e3 = t2;
      let n3, r2;
      for (t2 = h2[0], n3 = 0; n3 < h2.length - 1; n3++) r2 = M(this, e3[s2 + n3], i2, n3), r2 === E && (r2 = this._$AH[n3]), o2 ||= !a(r2) || r2 !== this._$AH[n3], r2 === A ? t2 = A : t2 !== A && (t2 += (r2 ?? "") + h2[n3 + 1]), this._$AH[n3] = r2;
    }
    o2 && !e2 && this.j(t2);
  }
  j(t2) {
    t2 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t2 ?? "");
  }
}
class I extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t2) {
    this.element[this.name] = t2 === A ? void 0 : t2;
  }
}
class L extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t2) {
    this.element.toggleAttribute(this.name, !!t2 && t2 !== A);
  }
}
class z extends H {
  constructor(t2, i2, s2, e2, h2) {
    super(t2, i2, s2, e2, h2), this.type = 5;
  }
  _$AI(t2, i2 = this) {
    if ((t2 = M(this, t2, i2, 0) ?? A) === E) return;
    const s2 = this._$AH, e2 = t2 === A && s2 !== A || t2.capture !== s2.capture || t2.once !== s2.once || t2.passive !== s2.passive, h2 = t2 !== A && (s2 === A || e2);
    e2 && this.element.removeEventListener(this.name, this, s2), h2 && this.element.addEventListener(this.name, this, t2), this._$AH = t2;
  }
  handleEvent(t2) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t2) : this._$AH.handleEvent(t2);
  }
}
class Z {
  constructor(t2, i2, s2) {
    this.element = t2, this.type = 6, this._$AN = void 0, this._$AM = i2, this.options = s2;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t2) {
    M(this, t2);
  }
}
const B = t$1.litHtmlPolyfillSupport;
B?.(S, k), (t$1.litHtmlVersions ??= []).push("3.3.3");
const D = (t2, i2, s2) => {
  const e2 = s2?.renderBefore ?? i2;
  let h2 = e2._$litPart$;
  if (void 0 === h2) {
    const t3 = s2?.renderBefore ?? null;
    e2._$litPart$ = h2 = new k(i2.insertBefore(c(), t3), t3, void 0, s2 ?? {});
  }
  return h2._$AI(t2), h2;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const s = globalThis;
class i extends y$1 {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const t2 = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= t2.firstChild, t2;
  }
  update(t2) {
    const r2 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t2), this._$Do = D(r2, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
}
i._$litElement$ = true, i["finalized"] = true, s.litElementHydrateSupport?.({ LitElement: i });
const o$1 = s.litElementPolyfillSupport;
o$1?.({ LitElement: i });
(s.litElementVersions ??= []).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const t = (t2) => (e2, o2) => {
  void 0 !== o2 ? o2.addInitializer(() => {
    customElements.define(t2, e2);
  }) : customElements.define(t2, e2);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const o = { attribute: true, type: String, converter: u$1, reflect: false, hasChanged: f$1 }, r$1 = (t2 = o, e2, r2) => {
  const { kind: n3, metadata: i2 } = r2;
  let s2 = globalThis.litPropertyMetadata.get(i2);
  if (void 0 === s2 && globalThis.litPropertyMetadata.set(i2, s2 = /* @__PURE__ */ new Map()), "setter" === n3 && ((t2 = Object.create(t2)).wrapped = true), s2.set(r2.name, t2), "accessor" === n3) {
    const { name: o2 } = r2;
    return { set(r3) {
      const n4 = e2.get.call(this);
      e2.set.call(this, r3), this.requestUpdate(o2, n4, t2, true, r3);
    }, init(e3) {
      return void 0 !== e3 && this.C(o2, void 0, t2, e3), e3;
    } };
  }
  if ("setter" === n3) {
    const { name: o2 } = r2;
    return function(r3) {
      const n4 = this[o2];
      e2.call(this, r3), this.requestUpdate(o2, n4, t2, true, r3);
    };
  }
  throw Error("Unsupported decorator location: " + n3);
};
function n2(t2) {
  return (e2, o2) => "object" == typeof o2 ? r$1(t2, e2, o2) : ((t3, e3, o3) => {
    const r2 = e3.hasOwnProperty(o3);
    return e3.constructor.createProperty(o3, t3), r2 ? Object.getOwnPropertyDescriptor(e3, o3) : void 0;
  })(t2, e2, o2);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function r(r2) {
  return n2({ ...r2, state: true, attribute: false });
}
const CARD_NAME = "jdownloader-card";
const CARD_VERSION = "v2026-12-17-21:11:32";
const INTEGRATION_DOMAIN = "jdownloader";
const DEFAULT_ENTITY_PREFIX = "sensor.jdownloader";
const DEFAULT_REFRESH_INTERVAL = 5;
const cardStyles = i$3`
  /* Card layout */
  ha-card {
    padding: 0;
    overflow: hidden;
    --jd-primary-color: var(--primary-color, #529cf6);
    --jd-success-color: var(--success-color, #4caf50);
    --jd-warning-color: var(--accent-color, #ff9800);
    --jd-error-color: var(--error-color, #f44336);
    --jd-inactive-color: var(--state-inactive-color, #9e9e9e);
    --jd-bg-color: var(--card-background-color, var(--background-color, #ffffff));
    --jd-text-color: var(--primary-text-color, #212121);
    --jd-secondary-text: var(--secondary-text-color, #cccccc);
    --jd-bar-radius: 0.5em;
  }

  /* Header */
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 16px 8px;
    gap: 12px;
  }

  .header-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: var(--su-bearing-font-size-l, 1.25rem);
    font-weight: var(--su-bearing-font-weight-l, 600);
    color: var(--jd-text-color);
  }

  .header-title ha-icon,
  .header-icon {
    color: var(--jd-primary-color);
    font-size: 1.3rem;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 1.3rem;
    height: 1.3rem;
  }

  .header-actions {
    display: flex;
    gap: 4px;
  }

  /* Instance selector */
  .instance-selector {
    font-size: 0.85rem;
    color: var(--jd-secondary-text);
  }

  .instance-selector ha-combo-box,
  .instance-selector ha-select {
    width: 100%;
  }

  /* Toolbar (status + speed + controls) */
  .toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 16px;
    gap: 8px;
    flex-wrap: wrap;
  }

  .toolbar-left {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .status-badge {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 5px 14px;
    border-radius: 1em;
    font-size: 0.85rem;
    font-weight: 600;
    transition: all 0.3s ease;
    text-transform: capitalize;
  }

  /* Default (unknown state) */
  .status-badge {
    background: color-mix(in srgb, var(--jd-inactive-color) 12%, transparent);
    color: var(--jd-inactive-color);
  }

  /* Online / Downloading — vibrant green with glow */
  .status-badge.online {
    background: color-mix(in srgb, var(--jd-success-color) 18%, transparent);
    color: var(--jd-success-color);
    box-shadow: 0 0 8px color-mix(in srgb, var(--jd-success-color) 25%, transparent);
  }

  /* Extraction — purple/amber */
  .status-badge.extraction {
    background: color-mix(in srgb, var(--jd-warning-color) 18%, transparent);
    color: var(--jd-warning-color);
    box-shadow: 0 0 8px color-mix(in srgb, var(--jd-warning-color) 25%, transparent);
  }

  /* Paused — blue */
  .status-badge.paused {
    background: color-mix(in srgb, var(--jd-primary-color) 18%, transparent);
    color: var(--jd-primary-color);
  }

  /* Stopped — dim grey */
  .status-badge.stopped {
    background: color-mix(in srgb, var(--jd-inactive-color) 10%, transparent);
    color: var(--jd-inactive-color);
    opacity: 0.7;
  }

  /* Idle — muted yellow-green */
  .status-badge.idle {
    background: color-mix(in srgb, var(--jd-success-color) 8%, transparent);
    color: var(--jd-secondary-text);
  }

  /* Offline — red glow */
  .status-badge.offline {
    background: color-mix(in srgb, var(--jd-error-color) 15%, transparent);
    color: var(--jd-error-color);
    box-shadow: 0 0 6px color-mix(in srgb, var(--jd-error-color) 20%, transparent);
  }

  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  /* Default dot */
  .status-dot {
    background: var(--jd-inactive-color);
    animation: none;
  }

  /* Online — pulsing green dot */
  .status-dot.online {
    background: var(--jd-success-color);
    box-shadow: 0 0 6px var(--jd-success-color);
    animation: pulse-glow 1.5s ease-in-out infinite;
  }

  /* Extraction — pulsing amber */
  .status-dot.extraction {
    background: var(--jd-warning-color);
    box-shadow: 0 0 6px var(--jd-warning-color);
    animation: pulse-glow 1.5s ease-in-out infinite;
  }

  /* Paused — static blue */
  .status-dot.paused {
    background: var(--jd-primary-color);
    animation: none;
  }

  /* Stopped/Idle — dim */
  .status-dot.stopped,
  .status-dot.idle {
    background: var(--jd-inactive-color);
    animation: none;
  }

  /* Offline — pulsing red */
  .status-dot.offline {
    background: var(--jd-error-color);
    animation: pulse-glow 2s ease-in-out infinite;
  }

  @keyframes pulse-glow {
    0%,
    100% {
      opacity: 1;
      transform: scale(1);
    }
    50% {
      opacity: 0.5;
      transform: scale(0.75);
    }
  }

  .stats {
    display: flex;
    gap: 16px;
    font-size: 0.85rem;
    color: var(--jd-secondary-text);
    align-items: center;
  }

  .stat-item {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .stat-icon {
    font-size: 0.85rem;
    line-height: 1;
  }

  .controls {
    display: flex;
    gap: 4px;
    align-items: center;
  }

  .control-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border: none;
    border-radius: 50%;
    background: transparent;
    cursor: pointer;
    transition:
      background 0.2s,
      opacity 0.2s;
    color: inherit;
    outline: none;
    font-size: 16px;
    font-family:
      system-ui,
      -apple-system,
      sans-serif;
    line-height: 1;
  }

  .control-btn:disabled {
    opacity: 0.3;
    cursor: default;
  }

  .control-btn:not(:disabled):hover {
    background: color-mix(in srgb, var(--jd-text-color) 8%, transparent);
  }

  /* Action flash — immediate visual feedback on button click */
  .control-btn.action-flash {
    animation: btn-flash 0.5s ease-out;
  }

  .control-btn--success.action-flash {
    animation: btn-flash-green 0.5s ease-out;
  }

  .control-btn--primary.action-flash {
    animation: btn-flash-blue 0.5s ease-out;
  }

  .control-btn--error.action-flash {
    animation: btn-flash-red 0.5s ease-out;
  }

  @keyframes btn-flash {
    0% {
      transform: scale(1);
    }
    25% {
      transform: scale(1.3);
    }
    100% {
      transform: scale(1);
    }
  }

  @keyframes btn-flash-green {
    0% {
      transform: scale(1);
      background: transparent;
    }
    25% {
      transform: scale(1.3);
      background: color-mix(in srgb, var(--jd-success-color) 40%, transparent);
    }
    100% {
      transform: scale(1);
      background: transparent;
    }
  }

  @keyframes btn-flash-blue {
    0% {
      transform: scale(1);
      background: transparent;
    }
    25% {
      transform: scale(1.3);
      background: color-mix(in srgb, var(--jd-primary-color) 40%, transparent);
    }
    100% {
      transform: scale(1);
      background: transparent;
    }
  }

  @keyframes btn-flash-red {
    0% {
      transform: scale(1);
      background: transparent;
    }
    25% {
      transform: scale(1.3);
      background: color-mix(in srgb, var(--jd-error-color) 40%, transparent);
    }
    100% {
      transform: scale(1);
      background: transparent;
    }
  }

  .control-btn--success {
    color: var(--jd-success-color);
  }

  .control-btn--primary {
    color: var(--jd-primary-color);
  }

  .control-btn--error {
    color: var(--jd-error-color);
  }

  .control-btn--warning {
    color: var(--jd-warning-color);
  }

  /* Action button (header refresh) */
  .action-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border: none;
    border-radius: 50%;
    background: transparent;
    cursor: pointer;
    color: var(--jd-text-color);
    transition: background 0.2s;
    outline: none;
    font-size: 22px;
    font-family:
      system-ui,
      -apple-system,
      sans-serif;
    line-height: 1;
  }

  .action-btn:hover {
    background: color-mix(in srgb, var(--jd-text-color) 8%, transparent);
  }

  /* Add link section */
  .add-link-section {
    padding: 0 16px 8px;
  }

  .add-link-toggle {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 8px;
    border: 1px dashed var(--jd-secondary-text);
    border-radius: var(--mdc-shape-small, 8px);
    background: transparent;
    color: var(--jd-secondary-text);
    cursor: pointer;
    font-size: 0.85rem;
    gap: 6px;
    transition: all 0.2s;
  }

  .add-link-toggle:hover {
    border-color: var(--jd-primary-color);
    color: var(--jd-primary-color);
    background: color-mix(in srgb, var(--jd-primary-color) 5%, transparent);
  }

  .add-link-form {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    background: var(--secondary-background-color, #f5f5f5);
    border-radius: var(--mdc-shape-small, 8px);
  }

  .form-row {
    display: flex;
    gap: 8px;
    align-items: flex-start;
  }

  .form-row .flex-grow {
    flex: 1;
  }

  .form-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
  }

  .form-group label {
    font-size: 0.75rem;
    color: var(--jd-secondary-text);
    font-weight: 500;
  }

  /* Form labels */
  .form-label {
    font-size: 0.75rem;
    color: var(--jd-secondary-text);
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  /* Native form inputs — HA 2026.7 replaced MWC with Web Awesome:
   * ha-textfield → ha-input, ha-combo-box → ha-select.
   * Web Awesome components are not registered in Lovelace card context,
   * so we use native elements styled with HA theme vars.
   */
  .form-input,
  .form-textarea,
  .form-select {
    width: 100%;
    box-sizing: border-box;
    padding: 8px 12px;
    border: 1px solid color-mix(in srgb, var(--jd-text-color) 20%, transparent);
    border-radius: var(--mdc-shape-small, 8px);
    background: var(--jd-bg-color);
    color: var(--jd-text-color);
    font-size: 0.9rem;
    font-family: var(
      --paper-font-body_-_font-family,
      var(--paper-font-common_-_body_-_font-family, inherit)
    );
    line-height: 1.4;
    outline: none;
    transition: border-color 0.2s;
    -webkit-appearance: none;
    appearance: none;
  }

  .form-input:focus,
  .form-textarea:focus,
  .form-select:focus {
    border-color: var(--jd-primary-color);
    box-shadow: 0 0 0 1px var(--jd-primary-color);
  }

  .form-textarea {
    resize: vertical;
    min-height: 40px;
  }

  .form-select {
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23888' stroke-width='1.5' fill='none'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 12px center;
    padding-right: 32px;
  }

  /* Form buttons */
  .form-btn {
    min-width: 80px;
    padding: 8px 20px;
    border: none;
    border-radius: var(--mdc-shape-small, 8px);
    font-size: 0.85rem;
    font-weight: 500;
    cursor: pointer;
    font-family: inherit;
    transition:
      background 0.2s,
      opacity 0.2s;
  }

  .form-btn--plain {
    background: transparent;
    color: var(--jd-primary-color);
  }

  .form-btn--plain:hover {
    background: color-mix(in srgb, var(--jd-primary-color) 8%, transparent);
  }

  .form-btn--raised {
    background: var(--jd-primary-color);
    color: white;
  }

  .form-btn--raised:hover {
    opacity: 0.85;
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 4px;
  }

  /* Toggle (ha-checkbox style) */
  .toggle-row {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.85rem;
  }

  /* Downloads list */
  .downloads {
    padding: 8px 16px 16px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .no-downloads {
    text-align: center;
    padding: 24px 16px;
    color: var(--jd-secondary-text);
    font-size: 0.9rem;
  }

  .no-downloads-detail {
    font-size: 0.8rem;
    margin-top: 4px;
  }

  /* Package item */
  .package-item {
    background: var(--secondary-background-color, #f5f5f5);
    border-radius: var(--mdc-shape-small, 8px);
    overflow: hidden;
    transition: all 0.2s;
  }
  /* Queue item (Linkgrabber packages) */
  .queue-item {
    background: var(--secondary-background-color, #f5f5f5);
    border-left: 3px solid var(--jd-inactive-color);
    opacity: 0.8;
  }

  .queue-item .package-header:hover {
    background: color-mix(in srgb, var(--jd-inactive-color) 5%, transparent);
  }

  .queue-item .package-name {
    color: var(--jd-secondary-text);
  }

  .queue-badge {
    display: inline-flex;
    align-items: center;
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: white;
    background: var(--jd-warning-color, #ff9800);
    border-radius: 1em;
    padding: 2px 8px;
    flex-shrink: 0;
  }

  .queue-download-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border: none;
    border-radius: 50%;
    background: var(--jd-primary-color);
    color: white;
    cursor: pointer;
    flex-shrink: 0;
    font-size: 14px;
    transition:
      background 0.2s,
      transform 0.15s;
    line-height: 1;
  }

  .queue-download-btn:hover {
    background: color-mix(in srgb, var(--jd-primary-color) 80%, black);
    transform: scale(1.1);
  }

  .queue-download-btn:active {
    transform: scale(0.95);
  }

  .queue-delete-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: var(--jd-error-color, #f44336);
    cursor: pointer;
    flex-shrink: 0;
    font-size: 12px;
    transition:
      background 0.2s,
      transform 0.15s;
    line-height: 1;
    opacity: 0.6;
  }

  .queue-delete-btn:hover {
    background: color-mix(in srgb, var(--jd-error-color) 20%, transparent);
    opacity: 1;
    transform: scale(1.1);
  }

  .queue-delete-btn:active {
    transform: scale(0.95);
  }

  .progress-fill.queue {
    background: var(--jd-inactive-color);
  }

  .package-header {
    display: flex;
    align-items: center;
    padding: 10px 12px;
    gap: 10px;
    cursor: pointer;
    user-select: none;
  }

  .package-header:hover {
    background: color-mix(in srgb, var(--jd-primary-color) 5%, transparent);
  }

  .package-info {
    flex: 1;
    min-width: 0;
  }

  .package-name {
    font-size: 0.9rem;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .package-meta {
    display: flex;
    gap: 12px;
    font-size: 0.75rem;
    color: var(--jd-secondary-text);
    margin-top: 2px;
  }

  .package-meta span {
    display: flex;
    align-items: center;
    gap: 3px;
  }

  .package-meta ha-icon {
    width: 12px !important;
    height: 12px !important;
    flex-shrink: 0;
  }

  .package-status-icon {
    flex-shrink: 0;
  }

  .package-percent {
    font-size: 0.85rem;
    font-weight: 600;
    flex-shrink: 0;
    min-width: 48px;
    text-align: right;
  }

  /* Progress bar */
  .progress-bar {
    height: 3px;
    background: color-mix(in srgb, var(--jd-text-color) 10%, transparent);
    border-radius: var(--jd-bar-radius);
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    border-radius: var(--jd-bar-radius);
    transition: width 0.5s ease;
    background: var(--jd-primary-color);
  }

  .progress-fill.finished {
    background: var(--jd-success-color);
  }

  .progress-fill.stopped {
    background: var(--jd-inactive-color);
  }

  /* Links inside package */
  .package-links {
    padding: 0 12px 8px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .link-item {
    display: flex;
    align-items: center;
    padding: 6px 8px;
    gap: 8px;
    border-radius: 6px;
    font-size: 0.8rem;
  }

  .link-item:hover {
    background: color-mix(in srgb, var(--jd-text-color) 5%, transparent);
  }

  .link-name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    min-width: 0;
  }

  .link-status {
    font-size: 0.7rem;
    color: var(--jd-secondary-text);
    flex-shrink: 0;
  }

  .link-percent {
    font-size: 0.75rem;
    font-weight: 600;
    flex-shrink: 0;
    min-width: 40px;
    text-align: right;
  }

  .link-host {
    font-size: 0.7rem;
    color: var(--jd-secondary-text);
    flex-shrink: 0;
    min-width: 70px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .link-size {
    font-size: 0.75rem;
    color: var(--jd-secondary-text);
    flex-shrink: 0;
    min-width: 50px;
    text-align: right;
  }

  .link-progress {
    flex: 0 0 60px;
    height: 2px;
    background: color-mix(in srgb, var(--jd-text-color) 8%, transparent);
    border-radius: 1px;
    overflow: hidden;
  }

  .link-progress-fill {
    height: 100%;
    background: var(--jd-primary-color);
    transition: width 0.5s ease;
  }

  /* Expand/collapse chevron */
  .chevron {
    flex-shrink: 0;
    transition: transform 0.2s;
    color: var(--jd-secondary-text);
    font-size: 1rem;
    font-weight: bold;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.2rem;
  }

  .chevron.expanded {
    transform: rotate(90deg);
  }

  /* Meta icons (folder, speedometer in package meta) */
  .meta-icon {
    font-size: 0.85rem;
    line-height: 1;
    display: inline-flex;
    align-items: center;
  }

  /* Link status icon */
  .link-status-icon {
    font-size: 0.8rem;
    font-weight: bold;
    flex-shrink: 0;
    width: 1rem;
    text-align: center;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  /* Folder autocomplete popup — preserves JD folder order (not alpha-sorted) */
  .folder-list {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    max-height: 200px;
    overflow-y: auto;
    background: var(--mdc-theme-surface, #fff);
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
    z-index: 100;
    margin-top: 4px;
  }

  .folder-item {
    padding: 8px 12px;
    cursor: pointer;
    font-size: 0.85rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .folder-item:hover {
    background: color-mix(in srgb, var(--jd-primary-color) 10%, transparent);
  }

  .folder-input-wrapper {
    position: relative;
  }

  /* Error state */
  .error-state {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 24px;
    color: var(--jd-error-color);
    font-size: 0.9rem;
  }

  /* Toast notification */
  .toast {
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    padding: 12px 24px;
    background: var(--mdc-theme-surface, #333);
    color: var(--on-primary-text-color, #fff);
    border-radius: 8px;
    font-size: 0.9rem;
    z-index: 9999;
    animation: slide-up 0.3s ease;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  }

  .toast.success {
    background: var(--jd-success-color);
    color: white;
  }

  .toast.error {
    background: var(--jd-error-color);
    color: white;
  }

  @keyframes slide-up {
    from {
      transform: translate(-50%, 100%);
      opacity: 0;
    }
    to {
      transform: translate(-50%, 0);
      opacity: 1;
    }
  }

  /* Section divider */
  .section-divider {
    height: 1px;
    background: color-mix(in srgb, var(--jd-text-color) 8%, transparent);
    margin: 4px 16px;
  }

  /* Summary bar */
  .summary-bar {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 16px;
    font-size: 0.8rem;
    color: var(--jd-secondary-text);
  }

  .summary-item {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .summary-icon {
    font-size: 0.9rem;
    line-height: 1;
    display: inline-flex;
    align-items: center;
  }

  .summary-progress {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .summary-percent {
    font-weight: 600;
    color: var(--jd-text-color);
  }

  .summary-toggle {
    display: flex;
    align-items: center;
    gap: 4px;
    cursor: pointer;
    font-size: 0.75rem;
    color: var(--jd-secondary-text);
    transition: color 0.2s;
  }

  .summary-toggle:hover {
    color: var(--jd-primary-color);
  }
  @media (max-width: 400px) {
    .toolbar {
      flex-direction: column;
      align-items: flex-start;
    }

    .stats {
      width: 100%;
      justify-content: space-between;
    }

    .controls {
      margin-left: auto;
    }

    .form-row {
      flex-direction: column;
    }
  }
`;
function formatBytes(bytes) {
  if (bytes === 0) return "0 B";
  const k2 = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i2 = Math.floor(Math.log(bytes) / Math.log(k2));
  return `${(bytes / Math.pow(k2, i2)).toFixed(1)} ${sizes[i2]}`;
}
function formatSpeed(bytesPerSec) {
  return `${formatBytes(bytesPerSec)}/s`;
}
function formatEta(seconds) {
  if (!seconds || seconds <= 0) return "—";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds % 3600 / 60);
  const secs = Math.floor(seconds % 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${secs}s`;
  return `${secs}s`;
}
function formatPercent(value) {
  return `${value.toFixed(1)}%`;
}
function getDownloadStatus(item) {
  if (item.finished) return "finished";
  if (item.enabled) return "downloading";
  return "stopped";
}
function getRecentFolders() {
  try {
    const data = localStorage.getItem("jd-card-recent-folders");
    if (data) return JSON.parse(data);
  } catch {
  }
  return [];
}
function saveRecentFolder(folder) {
  if (!folder) return;
  const folders = getRecentFolders();
  const updated = [folder, ...folders.filter((f2) => f2 !== folder)].slice(0, 10);
  try {
    localStorage.setItem("jd-card-recent-folders", JSON.stringify(updated));
  } catch {
  }
}
function getFolderCache() {
  try {
    const data = localStorage.getItem("jd-card-folder-cache");
    if (data) return JSON.parse(data);
  } catch {
  }
  return null;
}
function saveFolderCache(folders) {
  try {
    const cache = { folders, timestamp: Date.now() };
    localStorage.setItem("jd-card-folder-cache", JSON.stringify(cache));
  } catch {
  }
}
const translations = {
  en: {
    status: {
      online: "Downloading",
      idle: "Idle",
      paused: "Paused",
      stopped: "Stopped",
      stopped_state: "Stopped",
      offline: "Offline",
      extraction: "Extracting"
    },
    card: {
      title: "JDownloader",
      refresh: "Refresh",
      no_downloads: "No active downloads",
      no_downloads_detail: "Add a link above to start downloading.",
      hide_finished: "Hide finished",
      show_finished: "Show finished",
      error_offline: "JDownloader is offline. Check the API URL in integration settings.",
      speed: "Speed",
      eta: "ETA",
      of: "of",
      total: "Total",
      files: "Files",
      queue: "Queue",
      linkgrabber_queue: "Linkgrabber Queue",
      waiting: "Waiting"
    },
    action: {
      play: "Start downloads",
      pause: "Pause downloads",
      resume: "Resume downloads",
      stop: "Stop downloads",
      start_success: "Downloads started",
      pause_success: "Downloads paused",
      resume_success: "Downloads resumed",
      stop_success: "Downloads stopped",
      clean_finished: "Clean finished links",
      clean_finished_success: "Finished links removed from Linkgrabber",
      move_to_download: "Move to Download List",
      move_to_download_success: "Package moved to Download List",
      delete_from_linkgrabber: "Delete from Linkgrabber",
      delete_from_linkgrabber_success: "Removed from Linkgrabber",
      speed_limit: "Toggle speed limit",
      refresh: "Refresh",
      add_link: "Add link",
      confirm_add: "Add",
      cancel: "Cancel"
    },
    add_link: {
      title: "Add Download Links",
      links_label: "Links (one per line)",
      links_placeholder: "https://example.com/file.zip",
      folder_label: "Destination Folder",
      folder_placeholder: "Leave empty for default",
      folder_recent: "Recent folders",
      folder_custom: "Custom path...",
      package_label: "Package Name",
      package_placeholder: "Leave empty for auto",
      autostart: "Start downloading",
      priority: "Priority",
      extracting: "Auto-extract",
      error_empty: "At least one link is required",
      error_failed: "Failed to add links",
      success: "Links added successfully"
    },
    downloads: {
      downloading: "Downloading",
      finished: "Finished",
      stopped: "Stopped",
      waiting: "Waiting",
      waiting_status: "Waiting"
    },
    config: {
      title: "Card Title",
      entity_status: "Status Entity",
      entity_speed: "Speed Entity",
      entity_packages: "Packages Entity",
      entity_downloads: "Downloads Entity",
      entity_linkgrabber: "Linkgrabber Entity",
      hide_title: "Hide Title",
      hide_controls: "Hide Controls",
      hide_add_link: "Hide Add Link",
      hide_progress: "Hide Progress",
      hide_speed: "Hide Speed",
      hide_eta: "Hide ETA",
      show_finished: "Show Finished Downloads",
      default_download_path: "Default Download Path",
      autostart: "Autostart Downloads",
      compact_mode: "Compact Mode",
      refresh_interval: "Refresh Interval (s)",
      max_folder_suggestions: "Max Folder Suggestions"
    }
  },
  fr: {
    status: {
      online: "Téléchargement",
      idle: "Inactif",
      paused: "En pause",
      stopped: "Arrêté",
      stopped_state: "Arrêté",
      offline: "Hors ligne",
      extraction: "Décompression"
    },
    card: {
      title: "JDownloader",
      refresh: "Actualiser",
      no_downloads: "Aucun téléchargement en cours",
      no_downloads_detail: "Ajoutez un lien ci-dessus pour commencer.",
      hide_finished: "Masquer terminés",
      show_finished: "Afficher terminés",
      error_offline: "JDownloader est hors ligne. Vérifiez l'URL API dans les paramètres.",
      speed: "Vitesse",
      eta: "Temps restant",
      of: "sur",
      total: "Total",
      files: "Fichiers",
      queue: "File d'attente",
      linkgrabber_queue: "File Linkgrabber",
      waiting: "En attente"
    },
    action: {
      play: "Démarrer",
      pause: "Pause",
      resume: "Reprendre",
      stop: "Arrêter",
      start_success: "Téléchargements démarrés",
      pause_success: "Téléchargements en pause",
      resume_success: "Téléchargements repris",
      stop_success: "Téléchargements arrêtés",
      clean_finished: "Nettoyer liens terminés",
      clean_finished_success: "Liens terminés retirés du Linkgrabber",
      move_to_download: "Passer en téléchargement",
      move_to_download_success: "Paquet passé en téléchargement",
      delete_from_linkgrabber: "Supprimer du Linkgrabber",
      delete_from_linkgrabber_success: "Retiré du Linkgrabber",
      speed_limit: "Limite de vitesse",
      refresh: "Actualiser",
      add_link: "Ajouter un lien",
      confirm_add: "Ajouter",
      cancel: "Annuler"
    },
    add_link: {
      title: "Ajouter des liens de téléchargement",
      links_label: "Liens (un par ligne)",
      links_placeholder: "https://example.com/file.zip",
      folder_label: "Dossier de destination",
      folder_placeholder: "Laisser vide pour le dossier par défaut",
      folder_recent: "Dossiers récents",
      folder_custom: "Chemin personnalisé...",
      package_label: "Nom du paquet",
      package_placeholder: "Laisser vide pour automatique",
      autostart: "Démarrer le téléchargement",
      priority: "Priorité",
      extracting: "Décompression auto",
      error_empty: "Au moins un lien est requis",
      error_failed: "Échec de l'ajout des liens",
      success: "Liens ajoutés avec succès"
    },
    downloads: {
      downloading: "En cours",
      finished: "Terminé",
      stopped: "Arrêté",
      waiting: "En attente",
      waiting_status: "En attente"
    },
    config: {
      title: "Titre de la carte",
      entity_status: "Entité Statut",
      entity_speed: "Entité Vitesse",
      entity_packages: "Entité Paquets",
      entity_downloads: "Entité Téléchargements",
      entity_linkgrabber: "Entité Linkgrabber",
      hide_title: "Masquer le titre",
      hide_controls: "Masquer les contrôles",
      hide_add_link: "Masquer l'ajout de lien",
      hide_progress: "Masquer la progression",
      hide_speed: "Masquer la vitesse",
      hide_eta: "Masquer le temps restant",
      show_finished: "Afficher les téléchargements terminés",
      default_download_path: "Chemin de téléchargement par défaut",
      autostart: "Démarrage automatique",
      compact_mode: "Mode compact",
      refresh_interval: "Intervalle de rafraîchissement (s)",
      max_folder_suggestions: "Suggestions dossiers (max)"
    }
  }
};
function getLocale(hassLanguage) {
  if (hassLanguage && hassLanguage.toLowerCase().startsWith("fr")) return "fr";
  return "en";
}
function formatMessage(messages, category, key, params) {
  const msg = messages[category]?.[key] ?? key;
  return msg;
}
function localize(hassLanguage, category, key, params) {
  const locale = getLocale(hassLanguage);
  const messages = translations[locale] ?? translations.en;
  return formatMessage(messages, category, key);
}
var __getOwnPropDesc$1 = Object.getOwnPropertyDescriptor;
var __decorateClass$1 = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc$1(target, key) : target;
  for (var i2 = decorators.length - 1, decorator; i2 >= 0; i2--)
    if (decorator = decorators[i2])
      result = decorator(result) || result;
  return result;
};
let JDownloaderCardEditor = class extends HTMLElement {
  constructor() {
    super();
    this._config = { type: "" };
    this._container = null;
    this.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = `
      :host { display: block; font-family: var(--paper-font-body_-_font-family, -apple-system, BlinkMacSystemFont, sans-serif); }
      .form { padding: 8px 0; }
      .section { font-size: 0.75rem; font-weight: 600; color: var(--primary-color, #529cf6); text-transform: uppercase; letter-spacing: 0.04em; margin: 16px 0 8px 4px; }
      .field { display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px; }
      .label { font-size: 0.7rem; color: var(--secondary-text-color, #888); font-weight: 500; text-transform: uppercase; letter-spacing: 0.04em; margin-left: 4px; }
      .input { width: 100%; box-sizing: border-box; padding: 8px 12px; border: 1px solid color-mix(in srgb, var(--primary-text-color, #000) 20%, transparent); border-radius: 8px; background: var(--card-background-color, #fff); color: var(--primary-text-color, #000); font-size: 0.9rem; outline: none; transition: border-color 0.2s; }
      .input:focus { border-color: var(--primary-color, #529cf6); box-shadow: 0 0 0 1px var(--primary-color, #529cf6); }
      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 8px; margin-bottom: 8px; }
      .tog { display: flex; align-items: center; padding: 6px 0; font-size: 0.85rem; }
      .tog-label { display: flex; align-items: center; gap: 8px; cursor: pointer; }
      .checkbox { width: 32px; height: 18px; cursor: pointer; accent-color: var(--primary-color, #529cf6); }
    `;
    this.shadowRoot.appendChild(style);
    const container = document.createElement("div");
    container.className = "form";
    this.shadowRoot.appendChild(container);
    this._container = container;
  }
  setConfig(config) {
    this._config = { ...config };
    this._render();
  }
  _render() {
    if (!this._container) return;
    this._container.innerHTML = "";
    const c2 = this._config;
    if (!c2 || Object.keys(c2).length === 0) {
      this._container.textContent = "Loading...";
      return;
    }
    const sections = [
      { title: null, fields: [["title", "Card Title", "text", "", false]] },
      {
        title: "Entities (leave blank for auto-detect)",
        fields: [
          ["entity_status", "Status", "text", "sensor.jdownloader_status", false],
          ["entity_speed", "Speed", "text", "sensor.jdownloader_speed", false],
          ["entity_packages", "Packages", "text", "sensor.jdownloader_packages", false],
          ["entity_downloads", "Downloads", "text", "sensor.jdownloader_downloads", false],
          ["entity_linkgrabber", "Linkgrabber", "text", "sensor.jdownloader_linkgrabber", false]
        ]
      },
      {
        title: null,
        fields: [
          ["default_download_path", "Default download path", "text", "/share/downloads", false],
          ["max_folder_suggestions", "Max folder suggestions", "number", "15", true]
        ]
      },
      {
        title: "Options",
        fields: [
          ["autostart", "Autostart downloads", "toggle", "0", false],
          ["show_finished", "Show finished downloads", "toggle", "1", false],
          ["compact_mode", "Compact mode", "toggle", "0", false]
        ],
        isGrid: true
      },
      {
        title: "Hide sections",
        fields: [
          ["hide_title", "Title", "toggle", "0", false],
          ["hide_controls", "Controls", "toggle", "0", false],
          ["hide_add_link", "Add link", "toggle", "0", false],
          ["hide_speed", "Speed", "toggle", "0", false],
          ["hide_eta", "ETA", "toggle", "0", false]
        ],
        isGrid: true
      }
    ];
    for (const section of sections) {
      if (section.title) {
        const div = document.createElement("div");
        div.className = "section";
        div.textContent = section.title;
        this._container.appendChild(div);
      }
      const container = document.createElement("div");
      container.className = section.isGrid ? "grid" : "";
      for (const field of section.fields) {
        const [key, label, type, defaultVal, isInt] = field;
        if (type === "toggle") {
          const div = document.createElement("div");
          div.className = "tog";
          const lbl = document.createElement("label");
          lbl.className = "tog-label";
          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.className = "checkbox";
          cb.checked = !!c2[key];
          cb.addEventListener("change", () => {
            c2[key] = cb.checked || void 0;
            this._fireConfigChanged();
          });
          const span = document.createElement("span");
          span.textContent = label;
          lbl.appendChild(cb);
          lbl.appendChild(span);
          div.appendChild(lbl);
          container.appendChild(div);
        } else {
          const fieldDiv = document.createElement("div");
          fieldDiv.className = "field";
          const labelEl = document.createElement("label");
          labelEl.className = "label";
          labelEl.textContent = label;
          const input = document.createElement("input");
          input.className = "input";
          input.type = type;
          input.placeholder = defaultVal;
          input.value = c2[key] ?? "";
          if (type === "number") {
            input.min = isInt ? "1" : "0";
            input.max = isInt ? "50" : "";
          }
          input.addEventListener("input", () => {
            const numVal = type === "number" ? Number(input.value) : 0;
            const strVal = type !== "number" ? input.value : void 0;
            const finalVal = numVal > 0 ? numVal : strVal || void 0;
            c2[key] = finalVal;
            this._fireConfigChanged();
          });
          fieldDiv.appendChild(labelEl);
          fieldDiv.appendChild(input);
          container.appendChild(fieldDiv);
        }
      }
      this._container.appendChild(container);
    }
  }
  _fireConfigChanged() {
    try {
      this.dispatchEvent(
        new CustomEvent("config-changed", {
          bubbles: true,
          composed: true,
          detail: { config: this._config }
        })
      );
    } catch {
    }
  }
};
JDownloaderCardEditor = __decorateClass$1([
  customElement("jdownloader-card-editor")
], JDownloaderCardEditor);
if (!customElements.get("jdownloader-card-editor")) {
  customElements.define("jdownloader-card-editor", JDownloaderCardEditor);
}
function customElement(name) {
  return function(cls) {
    if (!customElements.get(name)) {
      customElements.define(name, cls);
    }
    return cls;
  };
}
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i2 = decorators.length - 1, decorator; i2 >= 0; i2--)
    if (decorator = decorators[i2])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};
console.info(
  `%c  ${CARD_NAME}  
%c  ${CARD_VERSION}`,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
window.customCards = window.customCards || [];
window.customCards.push({
  type: CARD_NAME,
  name: "JDownloader Card",
  preview: true,
  description: "Manage JDownloader downloads from Home Assistant"
});
let JDownloaderCard = class extends i {
  constructor() {
    super(...arguments);
    this.showAddLinkForm = false;
    this.showFinished = true;
    this.expandedPackages = /* @__PURE__ */ new Set();
    this.folderSuggestions = [];
    this.showToast = false;
    this.toastMessage = "";
    this.toastType = "success";
    this.actionFlash = null;
    this._linkInput = "";
    this._destinationFolder = "";
    this._packageName = "";
    this._autostart = true;
    this._priority = "default";
    this._autoExtract = false;
    this._showFolderList = false;
    this._allFoldersCache = {
      folders: [],
      timestamp: 0
    };
  }
  static getConfigElement() {
    const editor = document.createElement("jdownloader-card-editor");
    return editor;
  }
  static getStubConfig() {
    return { title: "JDownloader" };
  }
  // ─── Lifecycle ──────────────────────────────────────────────────────────
  connectedCallback() {
    super.connectedCallback();
    if (this.config) {
      const interval = (this.config.refresh_interval ?? DEFAULT_REFRESH_INTERVAL) * 1e3;
      if (interval > 0 && !this._refreshIntervalId) {
        this._refreshIntervalId = window.setInterval(() => {
          this.requestUpdate();
        }, interval);
      }
    }
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._refreshIntervalId) {
      clearInterval(this._refreshIntervalId);
    }
  }
  shouldUpdate(changedProps) {
    if (!this.config) return false;
    if (changedProps.size === 0) return true;
    if (changedProps.has("hass")) return true;
    return true;
  }
  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    this.config = {
      title: "JDownloader",
      hide_title: false,
      hide_controls: false,
      hide_add_link: false,
      hide_progress: false,
      hide_speed: false,
      hide_eta: false,
      show_finished: true,
      default_download_path: void 0,
      autostart: true,
      compact_mode: false,
      max_folder_suggestions: 15,
      ...config
    };
    this._autostart = this.config.autostart ?? true;
    this._destinationFolder = this.config.default_download_path ?? "";
    this.showFinished = this.config.show_finished ?? true;
  }
  getCardSize() {
    return 3;
  }
  getLayoutOptions() {
    return {
      grid_rows: 5,
      grid_min_rows: 3,
      grid_columns: 4,
      grid_min_columns: 2
    };
  }
  // ─── Entity ID Helpers ──────────────────────────────────────────────────
  _getState(id) {
    return this.hass?.states[id];
  }
  /**
   * Auto-detect entity by scanning HA states for jdownloader platform sensors.
   * Falls back to entity_<key> in config if set explicitly.
   */
  _resolveEntity(key) {
    if (this.config[`entity_${key}`]) {
      return this.config[`entity_${key}`];
    }
    if (this.hass) {
      ` ${key.charAt(0).toUpperCase()}${key.slice(1)}`;
      for (const entityId of Object.keys(this.hass.states)) {
        if (!entityId.startsWith("sensor.")) continue;
        const attrs = this.hass.states[entityId].attributes;
        const name = attrs?.friendly_name ?? "";
        if (name.toLowerCase().includes(key.toLowerCase()) && name.toLowerCase().includes("jdownloader")) {
          return entityId;
        }
      }
    }
    return `${DEFAULT_ENTITY_PREFIX}_${key}`;
  }
  // ─── Data Access (new integration) ──────────────────────────────────────
  _getStatusEntity() {
    return this._getState(this._resolveEntity("status"));
  }
  _getSpeedEntity() {
    return this._getState(this._resolveEntity("speed"));
  }
  _getPackagesEntity() {
    return this._getState(this._resolveEntity("packages"));
  }
  _getDownloadsEntity() {
    return this._getState(this._resolveEntity("downloads"));
  }
  _getLinkgrabberEntity() {
    return this._getState(this._resolveEntity("linkgrabber"));
  }
  _getStatus() {
    const state2 = this._getStatusEntity();
    if (!state2) return "offline";
    const attrs = state2.attributes;
    if (!attrs.connected) return "offline";
    return attrs.state ?? "IDLE";
  }
  /**
   * Normalize JDownloader API status (RUNNING, ONLINE, IDLE, EXTRACTION, STOPPED_STATE, etc.)
   * to CSS-safe lowercase class names used by translations and styles.
   */
  _getStatusClass(apiStatus) {
    switch (apiStatus) {
      case "RUNNING":
      case "ONLINE":
        return "online";
      case "PAUSED":
      case "PAUSED_STATE":
        return "paused";
      case "IDLE":
        return "idle";
      case "EXTRACTION":
        return "extraction";
      case "STOPPED_STATE":
        return "stopped";
      default:
        if (apiStatus.toLowerCase() === "offline") return "offline";
        return apiStatus.toLowerCase();
    }
  }
  _isConnected() {
    const state2 = this._getStatusEntity();
    if (!state2) return false;
    return !!state2.attributes.connected;
  }
  _getSpeed() {
    const state2 = this._getSpeedEntity();
    if (!state2) return 0;
    const val = parseFloat(state2.state);
    return isNaN(val) ? 0 : val;
  }
  _getPackages() {
    const state2 = this._getPackagesEntity();
    if (!state2) return [];
    return (state2.attributes.packages || []).map((pkg) => ({
      ...pkg,
      source: "download"
    }));
  }
  _getLinkgrabberPackages() {
    const state2 = this._getLinkgrabberEntity();
    if (!state2) return [];
    return (state2.attributes.packages || []).map((pkg) => ({
      ...pkg,
      source: "linkgrabber"
    }));
  }
  _getLinkgrabberLinks() {
    const state2 = this._getLinkgrabberEntity();
    if (!state2) return [];
    return state2.attributes.links || [];
  }
  _getLinks() {
    const state2 = this._getDownloadsEntity();
    if (!state2) return [];
    return state2.attributes.links || [];
  }
  _getFolders() {
    return this._getAllFolders().slice(0, this.config.max_folder_suggestions ?? 15);
  }
  /**
   * Get ALL known folders (full cache for filtering).
   * Cache persists across renders, refreshes every 5 min.
   */
  _getAllFolders() {
    const now = Date.now();
    if (this._allFoldersCache.folders.length > 0 && now - this._allFoldersCache.timestamp < 3e5) {
      return this._allFoldersCache.folders;
    }
    const cached = getFolderCache();
    if (cached && cached.folders.length > 0 && now - cached.timestamp < 3e5) {
      this._allFoldersCache = { folders: cached.folders, timestamp: cached.timestamp };
      return cached.folders;
    }
    const statusAttrs = this.hass?.states[this._resolveEntity("status")]?.attributes ?? {};
    const history = Array.isArray(statusAttrs["folder_history"]) ? statusAttrs["folder_history"] : [];
    const packages = this._getPackages();
    const historySet = new Set(history);
    const currentFolders = packages.map((p2) => p2.saveTo).filter((p2) => p2 && !historySet.has(p2));
    const recentFolders = getRecentFolders().filter((f2) => !historySet.has(f2));
    const all = [...history, ...currentFolders, ...recentFolders];
    this._allFoldersCache = { folders: all, timestamp: now };
    saveFolderCache(all);
    return all;
  }
  _getTotalStats() {
    const packages = this._getPackages();
    const linkgrabberPackages = this._getLinkgrabberPackages();
    let totalBytes = 0;
    let loadedBytes = 0;
    let activeCount = 0;
    let finishedCount = 0;
    let totalCount = 0;
    let queueCount = 0;
    for (const pkg of packages) {
      totalBytes += pkg.bytesTotal || 0;
      loadedBytes += pkg.bytesLoaded || 0;
      totalCount += pkg.childCount || 1;
      if (pkg.finished) finishedCount++;
      if (pkg.enabled && !pkg.finished) activeCount++;
    }
    for (const pkg of linkgrabberPackages) {
      totalBytes += pkg.bytesTotal || 0;
      totalCount += pkg.childCount || 1;
      queueCount += pkg.childCount || 1;
    }
    const percent = totalBytes > 0 ? loadedBytes / totalBytes * 100 : 0;
    return { totalBytes, loadedBytes, percent, activeCount, finishedCount, totalCount, queueCount };
  }
  // ─── Actions (new integration services) ────────────────────────────────
  async _togglePlay() {
    this.actionFlash = "play";
    try {
      try {
        await this._callService(INTEGRATION_DOMAIN, "start", {});
      } catch {
        await this._callService(INTEGRATION_DOMAIN, "resume", {});
      }
      this._showToastMessage(localize(this.hass.language, "action", "start_success"), "success");
    } finally {
      setTimeout(() => {
        this.actionFlash = null;
      }, 500);
      setTimeout(() => this.requestUpdate(), 1e3);
    }
  }
  async _togglePause() {
    this.actionFlash = "pause";
    try {
      await this._callService(INTEGRATION_DOMAIN, "pause", {});
      this._showToastMessage(localize(this.hass.language, "action", "pause_success"), "success");
    } finally {
      setTimeout(() => {
        this.actionFlash = null;
      }, 500);
      setTimeout(() => this.requestUpdate(), 1e3);
    }
  }
  async _toggleResume() {
    this.actionFlash = "play";
    try {
      await this._callService(INTEGRATION_DOMAIN, "resume", {});
      this._showToastMessage(localize(this.hass.language, "action", "resume_success"), "success");
    } finally {
      setTimeout(() => {
        this.actionFlash = null;
      }, 500);
      setTimeout(() => this.requestUpdate(), 1e3);
    }
  }
  async _toggleStop() {
    this.actionFlash = "stop";
    try {
      await this._callService(INTEGRATION_DOMAIN, "stop", {});
      this._showToastMessage(localize(this.hass.language, "action", "stop_success"), "success");
    } finally {
      setTimeout(() => {
        this.actionFlash = null;
      }, 500);
      setTimeout(() => this.requestUpdate(), 1e3);
    }
  }
  async _cleanFinished() {
    try {
      await this._callService(INTEGRATION_DOMAIN, "clean_finished", {});
      this._showToastMessage(
        localize(this.hass.language, "action", "clean_finished_success"),
        "success"
      );
      setTimeout(() => this.requestUpdate(), 1e3);
    } catch {
      this._showToastMessage(localize(this.hass.language, "add_link", "error_failed"), "error");
    }
  }
  async _moveToDownload(packageUuid) {
    try {
      await this.hass?.callService(INTEGRATION_DOMAIN, "move_to_download", {
        package_ids: [packageUuid]
      });
      this._showToastMessage(
        localize(this.hass.language, "action", "move_to_download_success"),
        "success"
      );
      setTimeout(() => this.requestUpdate(), 1e3);
    } catch {
      this._showToastMessage(localize(this.hass.language, "add_link", "error_failed"), "error");
    }
  }
  async _deleteLinkgrabberPackage(packageUuid) {
    try {
      await this.hass?.callService(INTEGRATION_DOMAIN, "delete_linkgrabber", {
        linkgrabber_package_uuids: [packageUuid]
      });
      this._showToastMessage(
        localize(this.hass.language, "action", "delete_from_linkgrabber_success"),
        "success"
      );
      setTimeout(() => this.requestUpdate(), 1e3);
    } catch {
      this._showToastMessage(localize(this.hass.language, "add_link", "error_failed"), "error");
    }
  }
  async _callService(domain, service, data) {
    try {
      await this.hass?.callService(domain, service, data);
    } catch (err) {
      this._showToastMessage(localize(this.hass.language, "add_link", "error_failed"), "error");
    }
  }
  async _addLinks() {
    const links = this._linkInput.split("\n").map((l2) => l2.trim()).filter((l2) => l2.length > 0);
    if (links.length === 0) {
      this._showToastMessage(localize(this.hass.language, "add_link", "error_empty"), "error");
      return;
    }
    const serviceData = {
      links,
      autostart: this._autostart,
      priority: this._priority
    };
    if (this._destinationFolder.trim()) {
      serviceData.destination_folder = this._destinationFolder.trim();
      saveRecentFolder(this._destinationFolder.trim());
    }
    if (this._packageName.trim()) {
      serviceData.package_name = this._packageName.trim();
    }
    try {
      await this.hass?.callService(INTEGRATION_DOMAIN, "add_link", serviceData);
      this._linkInput = "";
      this._packageName = "";
      this.showAddLinkForm = false;
      this._showToastMessage(localize(this.hass.language, "add_link", "success"), "success");
      setTimeout(() => this.requestUpdate(), 1e3);
    } catch {
      this._showToastMessage(localize(this.hass.language, "add_link", "error_failed"), "error");
    }
  }
  _showToastMessage(message, type) {
    this.toastMessage = message;
    this.toastType = type;
    this.showToast = true;
    setTimeout(() => {
      this.showToast = false;
    }, 3e3);
  }
  // ─── Folder Suggestions ─────────────────────────────────────────────────
  _onFolderFocus() {
    if (this._showFolderList) return;
    this.folderSuggestions = this._getFolders();
    this._showFolderList = this.folderSuggestions.length > 0;
  }
  _onFolderBlur() {
    setTimeout(() => {
      this._showFolderList = false;
    }, 200);
  }
  _onFolderInput(ev) {
    const value = ev.target.value;
    this._destinationFolder = value;
    if (!value) {
      this._onFolderFocus();
    } else {
      const all = this._getAllFolders();
      this.folderSuggestions = all.filter((p2) => p2.toLowerCase().includes(value.toLowerCase())).slice(0, 30);
      this._showFolderList = this.folderSuggestions.length > 0 && value.length > 0;
    }
  }
  _selectFolder(folder) {
    this._destinationFolder = folder;
    this._showFolderList = false;
  }
  // ─── Expand/Collapse Package ────────────────────────────────────────────
  _togglePackage(uuid) {
    const expanded = new Set(this.expandedPackages);
    if (expanded.has(uuid)) {
      expanded.delete(uuid);
    } else {
      expanded.add(uuid);
    }
    this.expandedPackages = expanded;
  }
  // ─── Render ─────────────────────────────────────────────────────────────
  render() {
    if (!this.config || !this.hass) {
      return b``;
    }
    const lang = this.hass.language;
    const status = this._getStatus();
    const connected = this._isConnected();
    return b`
      <ha-card>
        ${!this.config.hide_title && !this.config.compact_mode ? this._renderHeader(lang) : ""}
        ${connected ? b`
                ${this._renderToolbar(lang, status)}
                ${!this.config.compact_mode ? b`
                  ${!this.config.hide_add_link ? this._renderAddLinkSection(lang) : ""}
                  ${this._renderSummaryBar(lang)} ${this._renderDownloads(lang)}
                ` : ""}
              ` : b`
                <div class="error-state">
                  <ha-icon icon="mdi:alert-circle"></ha-icon>
                  <span>${localize(lang, "card", "error_offline")}</span>
                </div>
              `}
        ${this.showToast ? this._renderToast() : ""}
      </ha-card>
    `;
  }
  // ─── Sub-renderers ──────────────────────────────────────────────────────
  _renderHeader(lang) {
    return b`
      <div class="header">
        <div class="header-title">
          <span class="header-icon">📦</span>
          <span>${this.config.title || localize(lang, "card", "title")}</span>
        </div>
        <div class="header-actions">
          <button
            class="action-btn"
            @click=${() => this.requestUpdate()}
            title="${localize(lang, "action", "refresh")}"
            aria-label="${localize(lang, "action", "refresh")}"
          >
            ↻
          </button>
        </div>
      </div>
    `;
  }
  _renderToolbar(lang, status) {
    const speed = this._getSpeed();
    const stats = this._getTotalStats();
    const statusClass = this._getStatusClass(status);
    return b`
      <div class="toolbar">
        <div class="toolbar-left">
          <div class="status-badge ${statusClass}">
            <span class="status-dot ${statusClass}"></span>
            <span>${localize(lang, "status", statusClass)}</span>
          </div>

          ${!this.config.hide_speed && stats.totalBytes > 0 && speed > 0 ? b`
                  <div class="stats">
                    <div class="stat-item" title="${localize(lang, "card", "speed")}">
                      <span class="stat-icon">⚡</span>
                      <span>${formatSpeed(speed)}</span>
                    </div>
                    ${!this.config.hide_eta ? b`
                      <div class="stat-item" title="${localize(lang, "card", "eta")}">
                        <span class="stat-icon">🕐</span>
                        <span>
                          ${stats.percent < 100 && speed > 0 ? formatEta(Math.round((stats.totalBytes - stats.loadedBytes) / speed)) : "—"}
                        </span>
                      </div>
                    ` : ""}
                  </div>
                ` : ""}
        </div>

        ${!this.config.hide_controls ? this._renderControls(lang, status) : ""}
      </div>
    `;
  }
  _renderControls(lang, status) {
    const isPaused = status === "PAUSED" || status === "PAUSED_STATE" || status.toLowerCase().includes("pause");
    const isStopped = status === "STOPPED_STATE";
    const isIdle = status === "IDLE" || status === "offline" || status === "idle";
    const needsResumeOrStart = isPaused || isStopped;
    return b`
      <div class="controls">
        <button
          class="control-btn control-btn--success ${this.actionFlash === "play" ? "action-flash" : ""}"
          @click=${this._togglePlay}
          ?disabled=${!isIdle}
          title="${localize(lang, "action", "play")}"
          aria-label="${localize(lang, "action", "play")}"
        >
          ▶
        </button>
        <button
          class="control-btn control-btn--primary ${this.actionFlash === (needsResumeOrStart ? "play" : "pause") ? "action-flash" : ""}"
          @click=${needsResumeOrStart ? isPaused ? this._toggleResume : this._togglePlay : this._togglePause}
          ?disabled=${isIdle}
          title="${localize(lang, "action", needsResumeOrStart ? "resume" : "pause")}"
          aria-label="${localize(lang, "action", needsResumeOrStart ? "resume" : "pause")}"
        >
          ${needsResumeOrStart ? "▶" : "❚❚"}
        </button>
        <button
          class="control-btn control-btn--error ${this.actionFlash === "stop" ? "action-flash" : ""}"
          @click=${this._toggleStop}
          ?disabled=${isIdle}
          title="${localize(lang, "action", "stop")}"
          aria-label="${localize(lang, "action", "stop")}"
        >
          ■
        </button>
        <button
          class="control-btn control-btn--warning"
          @click=${this._cleanFinished}
          title="${localize(lang, "action", "clean_finished")}"
          aria-label="${localize(lang, "action", "clean_finished")}"
        >
          🗑
        </button>
      </div>
    `;
  }
  _renderAddLinkSection(lang) {
    if (!this.showAddLinkForm) {
      return b`
        <div class="add-link-section">
          <button
            class="add-link-toggle"
            @click=${() => {
        this.showAddLinkForm = true;
      }}
          >
            🔗 ${localize(lang, "action", "add_link")}
          </button>
        </div>
      `;
    }
    return b`
      <div class="add-link-section">
        <div class="add-link-form">
          <!-- Links textarea -->
          <div class="form-group">
            <label class="form-label">${localize(lang, "add_link", "links_label")}</label>
            <textarea
              class="form-textarea"
              rows="2"
              .value="${this._linkInput}"
              placeholder="${localize(lang, "add_link", "links_placeholder")}"
              @input=${(ev) => {
      this._linkInput = ev.target.value;
    }}
            ></textarea>
          </div>

          <!-- Destination folder with autocomplete (preserves JD order) -->
          <div class="form-group folder-input-wrapper">
            <label class="form-label">${localize(lang, "add_link", "folder_label")}</label>
            <input
              class="form-input"
              type="text"
              .value="${this._destinationFolder}"
              placeholder="${localize(lang, "add_link", "folder_placeholder")}"
              @input=${this._onFolderInput}
              @focus=${this._onFolderFocus}
              @blur=${this._onFolderBlur}
            />
            ${this._showFolderList && this.folderSuggestions.length > 0 ? b`
                    <div class="folder-list">
                      ${this.folderSuggestions.map(
      (folder) => b`
                    <div class="folder-item" @click=${() => this._selectFolder(folder)}>
                      ${folder}
                    </div>
                  `
    )}
                    </div>
                  ` : ""}
          </div>

          <!-- Package name + priority -->
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">${localize(lang, "add_link", "package_label")}</label>
              <input
                class="form-input"
                type="text"
                .value="${this._packageName}"
                placeholder="${localize(lang, "add_link", "package_placeholder")}"
                @input=${(ev) => {
      this._packageName = ev.target.value;
    }}
              />
            </div>
            <div class="form-group" style="max-width: 140px;">
              <label class="form-label">${localize(lang, "add_link", "priority")}</label>
              <select
                class="form-select"
                .value="${this._priority}"
                @change=${(ev) => {
      this._priority = ev.target.value;
    }}
              >
                <option value="default">Default</option>
                <option value="high">High</option>
                <option value="normal">Normal</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          <!-- Toggles -->
          <div class="form-row" style="align-items: center;">
            <div class="toggle-row">
              <ha-switch
                .checked="${this._autostart}"
                @change=${(ev) => {
      this._autostart = ev.target.checked;
    }}
              ></ha-switch>
              <span>${localize(lang, "add_link", "autostart")}</span>
            </div>
          </div>

          <!-- Actions -->
          <div class="form-actions">
            <button
              class="form-btn form-btn--plain"
              @click=${() => {
      this.showAddLinkForm = false;
    }}
            >
              ${localize(lang, "action", "cancel")}
            </button>
            <button class="form-btn form-btn--raised" @click=${this._addLinks}>
              ${localize(lang, "action", "confirm_add")}
            </button>
          </div>
        </div>
      </div>
    `;
  }
  _renderSummaryBar(lang) {
    const stats = this._getTotalStats();
    if (stats.totalBytes === 0) return b``;
    return b`
      <div class="summary-bar">
        <span class="summary-item">
          <span class="summary-icon">ℹ</span>
          <span>${stats.activeCount} ${localize(lang, "downloads", "downloading")}</span>
        </span>
        <div class="summary-progress">
          <span
            >${formatBytes(stats.loadedBytes)} ${localize(lang, "card", "of")}
            ${formatBytes(stats.totalBytes)}</span
          >
          <span class="summary-percent">${formatPercent(stats.percent)}</span>
        </div>
        <div
          class="summary-toggle"
          @click=${() => {
      this.showFinished = !this.showFinished;
    }}
        >
          <span class="summary-icon">${this.showFinished ? "👁" : "🚫"}</span>
          <span
            >${this.showFinished ? localize(lang, "card", "hide_finished") : localize(lang, "card", "show_finished")}</span
          >
        </div>
      </div>
    `;
  }
  _renderDownloads(lang) {
    const packages = this._getPackages();
    const linkgrabberPackages = this._getLinkgrabberPackages();
    const allLinks = this._getLinks();
    const allLgLinks = this._getLinkgrabberLinks();
    const linksByPackage = /* @__PURE__ */ new Map();
    for (const link of allLinks) {
      const pkgUuid = link.packageUUID;
      if (!linksByPackage.has(pkgUuid)) linksByPackage.set(pkgUuid, []);
      linksByPackage.get(pkgUuid).push(link);
    }
    const lgLinksByPackage = /* @__PURE__ */ new Map();
    for (const link of allLgLinks) {
      const pkgUuid = link.packageUUID;
      if (!lgLinksByPackage.has(pkgUuid)) lgLinksByPackage.set(pkgUuid, []);
      lgLinksByPackage.get(pkgUuid).push(link);
    }
    const allPackages = [...packages, ...linkgrabberPackages];
    if (allPackages.length === 0) {
      return b`
        <div class="no-downloads">
          <div style="font-size:2rem;opacity:0.3">📥</div>
          <div>${localize(lang, "card", "no_downloads")}</div>
          <div class="no-downloads-detail">${localize(lang, "card", "no_downloads_detail")}</div>
        </div>
      `;
    }
    const filteredDownloads = packages.filter((pkg) => {
      if (this.showFinished) return true;
      return !pkg.finished;
    });
    const sortedPackages = [
      ...filteredDownloads.filter((p2) => p2.running).sort((a2, b2) => b2.speed - a2.speed),
      ...filteredDownloads.filter((p2) => !p2.running && !p2.finished),
      ...linkgrabberPackages,
      ...filteredDownloads.filter((p2) => p2.finished)
    ];
    return b`
      <div class="downloads">
        ${sortedPackages.map((pkg) => {
      const links = pkg.source === "linkgrabber" ? lgLinksByPackage.get(pkg.uuid) ?? [] : linksByPackage.get(pkg.uuid) ?? [];
      return this._renderPackage(lang, pkg, links);
    })}
      </div>
    `;
  }
  _renderPackage(lang, pkg, links) {
    const isExpanded = this.expandedPackages.has(pkg.uuid);
    const dlStatus = getDownloadStatus(pkg);
    const percent = pkg.bytesTotal > 0 ? pkg.bytesLoaded / pkg.bytesTotal * 100 : 0;
    const isQueue = pkg.source === "linkgrabber";
    if (isQueue) {
      return b`
        <div class="package-item queue-item">
          <div class="package-header" @click=${() => this._togglePackage(pkg.uuid)}>
            <span class="chevron ${isExpanded ? "expanded" : ""}">❯</span>
            <div class="package-info">
              <div class="package-name" title="${pkg.name}">${pkg.name}</div>
              <div class="package-meta">
                ${pkg.saveTo ? b`<span title="${pkg.saveTo}"><span class="meta-icon">📁</span> ${pkg.saveTo.split("/").pop()}</span>` : ""}
                <span>${pkg.childCount || 0} ${localize(lang, "card", "files")}</span>
                ${pkg.bytesTotal > 0 ? b`<span>${formatBytes(pkg.bytesTotal)}</span>` : ""}
              </div>
            </div>
            <button
              class="queue-download-btn"
              @click=${(e2) => {
        e2.stopPropagation();
        this._moveToDownload(pkg.uuid);
      }}
              title="${localize(lang, "action", "move_to_download")}"
              aria-label="${localize(lang, "action", "move_to_download")}"
            >
              ⬇
            </button>
            <button
              class="queue-delete-btn"
              @click=${(e2) => {
        e2.stopPropagation();
        this._deleteLinkgrabberPackage(pkg.uuid);
      }}
              title="${localize(lang, "action", "delete_from_linkgrabber")}"
              aria-label="${localize(lang, "action", "delete_from_linkgrabber")}"
            >
              ✕
            </button>
            <span class="queue-badge">${localize(lang, "card", "waiting")}</span>
          </div>
          ${isExpanded && links.length > 0 ? b`
                  <div class="package-links">
                    ${links.map(
        (link) => b`
                  <div class="link-item">
                    <span class="link-status-icon" style="color:var(--jd-inactive-color)">⏳</span>
                    <span class="link-name" title="${link.name}">${link.name}</span>
                    <span class="link-host">${link.host ?? ""}</span>
                    ${link.bytesTotal > 0 ? b`<span class="link-size">${formatBytes(link.bytesTotal)}</span>` : ""}
                  </div>
                `
      )}
                  </div>
                ` : ""}
          <div class="progress-bar">
            <div class="progress-fill queue" style="width: 0%"></div>
          </div>
        </div>
      `;
    }
    return b`
      <div class="package-item">
        <div class="package-header" @click=${() => this._togglePackage(pkg.uuid)}>
          <span class="chevron ${isExpanded ? "expanded" : ""}">❯</span>
          <div class="package-info">
            <div class="package-name" title="${pkg.name}">${pkg.name}</div>
            <div class="package-meta">
              ${pkg.saveTo ? b`<span title="${pkg.saveTo}"><span class="meta-icon">📁</span> ${pkg.saveTo.split("/").pop()}</span>` : ""}
              <span>${pkg.childCount || 0} ${localize(lang, "card", "files")}</span>
              ${pkg.speed > 0 ? b`<span><span class="meta-icon">⚡</span> ${formatSpeed(pkg.speed)}</span>` : ""}
            </div>
          </div>
          <span
            class="package-status-icon"
            style="color: ${dlStatus === "downloading" ? "var(--jd-primary-color)" : dlStatus === "finished" ? "var(--jd-success-color)" : "var(--jd-inactive-color)"}"
          >
            ${dlStatus === "finished" ? "✅" : dlStatus === "downloading" ? "⬇" : "⏸"}
          </span>
          <span
            class="package-percent"
            style="color: ${dlStatus === "finished" ? "var(--jd-success-color)" : "inherit"}"
            >${formatPercent(percent)}</span
          >
        </div>
        <div class="progress-bar">
          <div class="progress-fill ${dlStatus}" style="width: ${percent}%"></div>
        </div>
        ${isExpanded && links.length > 0 ? b`
                <div class="package-links">
                  ${links.map((link) => {
      const linkStatus = getDownloadStatus(link);
      const linkPercent = link.bytesTotal > 0 ? link.bytesLoaded / link.bytesTotal * 100 : 0;
      return b`
                <div class="link-item">
                  <span
                    class="link-status-icon"
                    style="color:${linkStatus === "downloading" ? "var(--jd-primary-color)" : linkStatus === "finished" ? "var(--jd-success-color)" : "var(--jd-inactive-color)"}"
                  >
                    ${linkStatus === "finished" ? "✓" : linkStatus === "downloading" ? "↓" : "❚"}
                  </span>
                  <span class="link-name" title="${link.name}">${link.name}</span>
                  <div class="link-progress">
                    <div
                      class="link-progress-fill"
                      style="width:${linkPercent}%;background:${linkStatus === "finished" ? "var(--jd-success-color)" : linkStatus === "stopped" ? "var(--jd-inactive-color)" : "var(--jd-primary-color)"}"
                    ></div>
                  </div>
                  <span class="link-percent">${formatPercent(linkPercent)}</span>
                </div>
              `;
    })}
                </div>
              ` : ""}
      </div>
    `;
  }
  _renderToast() {
    return b` <div class="toast ${this.toastType}">${this.toastMessage}</div> `;
  }
};
JDownloaderCard.styles = i$3`
    ${cardStyles}
  `;
__decorateClass([
  n2({ attribute: false })
], JDownloaderCard.prototype, "hass", 2);
__decorateClass([
  r()
], JDownloaderCard.prototype, "config", 2);
__decorateClass([
  r()
], JDownloaderCard.prototype, "showAddLinkForm", 2);
__decorateClass([
  r()
], JDownloaderCard.prototype, "showFinished", 2);
__decorateClass([
  r()
], JDownloaderCard.prototype, "expandedPackages", 2);
__decorateClass([
  r()
], JDownloaderCard.prototype, "folderSuggestions", 2);
__decorateClass([
  r()
], JDownloaderCard.prototype, "showToast", 2);
__decorateClass([
  r()
], JDownloaderCard.prototype, "toastMessage", 2);
__decorateClass([
  r()
], JDownloaderCard.prototype, "toastType", 2);
__decorateClass([
  r()
], JDownloaderCard.prototype, "actionFlash", 2);
JDownloaderCard = __decorateClass([
  t(CARD_NAME)
], JDownloaderCard);
export {
  JDownloaderCard
};
