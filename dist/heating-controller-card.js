// node_modules/@lit/reactive-element/css-tag.js
/**
* @license
* Copyright 2019 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var t$1 = globalThis;
var e$2 = t$1.ShadowRoot && (void 0 === t$1.ShadyCSS || t$1.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s$2 = Symbol();
var o$3 = /* @__PURE__ */ new WeakMap();
var n$2 = class {
	constructor(t, e, o) {
		if (this._$cssResult$ = !0, o !== s$2) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = t, this.t = e;
	}
	get styleSheet() {
		let t = this.o;
		const s = this.t;
		if (e$2 && void 0 === t) {
			const e = void 0 !== s && 1 === s.length;
			e && (t = o$3.get(s)), void 0 === t && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), e && o$3.set(s, t));
		}
		return t;
	}
	toString() {
		return this.cssText;
	}
};
var r$2 = (t) => new n$2("string" == typeof t ? t : t + "", void 0, s$2);
var i$3 = (t, ...e) => {
	return new n$2(1 === t.length ? t[0] : e.reduce((e, s, o) => e + ((t) => {
		if (!0 === t._$cssResult$) return t.cssText;
		if ("number" == typeof t) return t;
		throw Error("Value passed to 'css' function must be a 'css' function result: " + t + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
	})(s) + t[o + 1], t[0]), t, s$2);
};
var S$1 = (s, o) => {
	if (e$2) s.adoptedStyleSheets = o.map((t) => t instanceof CSSStyleSheet ? t : t.styleSheet);
	else for (const e of o) {
		const o = document.createElement("style"), n = t$1.litNonce;
		void 0 !== n && o.setAttribute("nonce", n), o.textContent = e.cssText, s.appendChild(o);
	}
};
var c$2 = e$2 ? (t) => t : (t) => t instanceof CSSStyleSheet ? ((t) => {
	let e = "";
	for (const s of t.cssRules) e += s.cssText;
	return r$2(e);
})(t) : t;
// node_modules/@lit/reactive-element/reactive-element.js
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/ var { is: i$2, defineProperty: e$1, getOwnPropertyDescriptor: h$1, getOwnPropertyNames: r$1, getOwnPropertySymbols: o$2, getPrototypeOf: n$1 } = Object, a$1 = globalThis, c$1 = a$1.trustedTypes, l$1 = c$1 ? c$1.emptyScript : "", p$1 = a$1.reactiveElementPolyfillSupport, d$1 = (t, s) => t, u$1 = {
	toAttribute(t, s) {
		switch (s) {
			case Boolean:
				t = t ? l$1 : null;
				break;
			case Object:
			case Array: t = null == t ? t : JSON.stringify(t);
		}
		return t;
	},
	fromAttribute(t, s) {
		let i = t;
		switch (s) {
			case Boolean:
				i = null !== t;
				break;
			case Number:
				i = null === t ? null : Number(t);
				break;
			case Object:
			case Array: try {
				i = JSON.parse(t);
			} catch (t) {
				i = null;
			}
		}
		return i;
	}
}, f$1 = (t, s) => !i$2(t, s), b$1 = {
	attribute: !0,
	type: String,
	converter: u$1,
	reflect: !1,
	useDefault: !1,
	hasChanged: f$1
};
Symbol.metadata ??= Symbol("metadata"), a$1.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var y$1 = class extends HTMLElement {
	static addInitializer(t) {
		this._$Ei(), (this.l ??= []).push(t);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(t, s = b$1) {
		if (s.state && (s.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((s = Object.create(s)).wrapped = !0), this.elementProperties.set(t, s), !s.noAccessor) {
			const i = Symbol(), h = this.getPropertyDescriptor(t, i, s);
			void 0 !== h && e$1(this.prototype, t, h);
		}
	}
	static getPropertyDescriptor(t, s, i) {
		const { get: e, set: r } = h$1(this.prototype, t) ?? {
			get() {
				return this[s];
			},
			set(t) {
				this[s] = t;
			}
		};
		return {
			get: e,
			set(s) {
				const h = e?.call(this);
				r?.call(this, s), this.requestUpdate(t, h, i);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(t) {
		return this.elementProperties.get(t) ?? b$1;
	}
	static _$Ei() {
		if (this.hasOwnProperty(d$1("elementProperties"))) return;
		const t = n$1(this);
		t.finalize(), void 0 !== t.l && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(d$1("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(d$1("properties"))) {
			const t = this.properties, s = [...r$1(t), ...o$2(t)];
			for (const i of s) this.createProperty(i, t[i]);
		}
		const t = this[Symbol.metadata];
		if (null !== t) {
			const s = litPropertyMetadata.get(t);
			if (void 0 !== s) for (const [t, i] of s) this.elementProperties.set(t, i);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (const [t, s] of this.elementProperties) {
			const i = this._$Eu(t, s);
			void 0 !== i && this._$Eh.set(i, t);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(s) {
		const i = [];
		if (Array.isArray(s)) {
			const e = new Set(s.flat(1 / 0).reverse());
			for (const s of e) i.unshift(c$2(s));
		} else void 0 !== s && i.push(c$2(s));
		return i;
	}
	static _$Eu(t, s) {
		const i = s.attribute;
		return !1 === i ? void 0 : "string" == typeof i ? i : "string" == typeof t ? t.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((t) => this.enableUpdating = t), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t) => t(this));
	}
	addController(t) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(t), void 0 !== this.renderRoot && this.isConnected && t.hostConnected?.();
	}
	removeController(t) {
		this._$EO?.delete(t);
	}
	_$E_() {
		const t = /* @__PURE__ */ new Map(), s = this.constructor.elementProperties;
		for (const i of s.keys()) this.hasOwnProperty(i) && (t.set(i, this[i]), delete this[i]);
		t.size > 0 && (this._$Ep = t);
	}
	createRenderRoot() {
		const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return S$1(t, this.constructor.elementStyles), t;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((t) => t.hostConnected?.());
	}
	enableUpdating(t) {}
	disconnectedCallback() {
		this._$EO?.forEach((t) => t.hostDisconnected?.());
	}
	attributeChangedCallback(t, s, i) {
		this._$AK(t, i);
	}
	_$ET(t, s) {
		const i = this.constructor.elementProperties.get(t), e = this.constructor._$Eu(t, i);
		if (void 0 !== e && !0 === i.reflect) {
			const h = (void 0 !== i.converter?.toAttribute ? i.converter : u$1).toAttribute(s, i.type);
			this._$Em = t, null == h ? this.removeAttribute(e) : this.setAttribute(e, h), this._$Em = null;
		}
	}
	_$AK(t, s) {
		const i = this.constructor, e = i._$Eh.get(t);
		if (void 0 !== e && this._$Em !== e) {
			const t = i.getPropertyOptions(e), h = "function" == typeof t.converter ? { fromAttribute: t.converter } : void 0 !== t.converter?.fromAttribute ? t.converter : u$1;
			this._$Em = e;
			const r = h.fromAttribute(s, t.type);
			this[e] = r ?? this._$Ej?.get(e) ?? r, this._$Em = null;
		}
	}
	requestUpdate(t, s, i, e = !1, h) {
		if (void 0 !== t) {
			const r = this.constructor;
			if (!1 === e && (h = this[t]), i ??= r.getPropertyOptions(t), !((i.hasChanged ?? f$1)(h, s) || i.useDefault && i.reflect && h === this._$Ej?.get(t) && !this.hasAttribute(r._$Eu(t, i)))) return;
			this.C(t, s, i);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(t, s, { useDefault: i, reflect: e, wrapped: h }, r) {
		i && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(t) && (this._$Ej.set(t, r ?? s ?? this[t]), !0 !== h || void 0 !== r) || (this._$AL.has(t) || (this.hasUpdated || i || (s = void 0), this._$AL.set(t, s)), !0 === e && this._$Em !== t && (this._$Eq ??= /* @__PURE__ */ new Set()).add(t));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (t) {
			Promise.reject(t);
		}
		const t = this.scheduleUpdate();
		return null != t && await t, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (const [t, s] of this._$Ep) this[t] = s;
				this._$Ep = void 0;
			}
			const t = this.constructor.elementProperties;
			if (t.size > 0) for (const [s, i] of t) {
				const { wrapped: t } = i, e = this[s];
				!0 !== t || this._$AL.has(s) || void 0 === e || this.C(s, void 0, i, e);
			}
		}
		let t = !1;
		const s = this._$AL;
		try {
			t = this.shouldUpdate(s), t ? (this.willUpdate(s), this._$EO?.forEach((t) => t.hostUpdate?.()), this.update(s)) : this._$EM();
		} catch (s) {
			throw t = !1, this._$EM(), s;
		}
		t && this._$AE(s);
	}
	willUpdate(t) {}
	_$AE(t) {
		this._$EO?.forEach((t) => t.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(t) {
		return !0;
	}
	update(t) {
		this._$Eq &&= this._$Eq.forEach((t) => this._$ET(t, this[t])), this._$EM();
	}
	updated(t) {}
	firstUpdated(t) {}
};
y$1.elementStyles = [], y$1.shadowRootOptions = { mode: "open" }, y$1[d$1("elementProperties")] = /* @__PURE__ */ new Map(), y$1[d$1("finalized")] = /* @__PURE__ */ new Map(), p$1?.({ ReactiveElement: y$1 }), (a$1.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var t = globalThis;
var i$1 = (t) => t;
var s$1 = t.trustedTypes;
var e = s$1 ? s$1.createPolicy("lit-html", { createHTML: (t) => t }) : void 0;
var h = "$lit$";
var o$1 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n = "?" + o$1;
var r = `<${n}>`;
var l = document;
var c = () => l.createComment("");
var a = (t) => null === t || "object" != typeof t && "function" != typeof t;
var u = Array.isArray;
var d = (t) => u(t) || "function" == typeof t?.[Symbol.iterator];
var f = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p = RegExp(`>|${f}(?:([^\\s"'>=/]+)(${f}*=${f}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y = /^(?:script|style|textarea|title)$/i;
var x = (t) => (i, ...s) => ({
	_$litType$: t,
	strings: i,
	values: s
});
var b = x(1);
var E = Symbol.for("lit-noChange");
var A = Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l.createTreeWalker(l, 129);
function V(t, i) {
	if (!u(t) || !t.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return void 0 !== e ? e.createHTML(i) : i;
}
var N = (t, i) => {
	const s = t.length - 1, e = [];
	let n, l = 2 === i ? "<svg>" : 3 === i ? "<math>" : "", c = v;
	for (let i = 0; i < s; i++) {
		const s = t[i];
		let a, u, d = -1, f = 0;
		for (; f < s.length && (c.lastIndex = f, u = c.exec(s), null !== u);) f = c.lastIndex, c === v ? "!--" === u[1] ? c = _ : void 0 !== u[1] ? c = m : void 0 !== u[2] ? (y.test(u[2]) && (n = RegExp("</" + u[2], "g")), c = p) : void 0 !== u[3] && (c = p) : c === p ? ">" === u[0] ? (c = n ?? v, d = -1) : void 0 === u[1] ? d = -2 : (d = c.lastIndex - u[2].length, a = u[1], c = void 0 === u[3] ? p : "\"" === u[3] ? $ : g) : c === $ || c === g ? c = p : c === _ || c === m ? c = v : (c = p, n = void 0);
		const x = c === p && t[i + 1].startsWith("/>") ? " " : "";
		l += c === v ? s + r : d >= 0 ? (e.push(a), s.slice(0, d) + h + s.slice(d) + o$1 + x) : s + o$1 + (-2 === d ? i : x);
	}
	return [V(t, l + (t[s] || "<?>") + (2 === i ? "</svg>" : 3 === i ? "</math>" : "")), e];
};
var S = class S {
	constructor({ strings: t, _$litType$: i }, e) {
		let r;
		this.parts = [];
		let l = 0, a = 0;
		const u = t.length - 1, d = this.parts, [f, v] = N(t, i);
		if (this.el = S.createElement(f, e), P.currentNode = this.el.content, 2 === i || 3 === i) {
			const t = this.el.content.firstChild;
			t.replaceWith(...t.childNodes);
		}
		for (; null !== (r = P.nextNode()) && d.length < u;) {
			if (1 === r.nodeType) {
				if (r.hasAttributes()) for (const t of r.getAttributeNames()) if (t.endsWith(h)) {
					const i = v[a++], s = r.getAttribute(t).split(o$1), e = /([.?@])?(.*)/.exec(i);
					d.push({
						type: 1,
						index: l,
						name: e[2],
						strings: s,
						ctor: "." === e[1] ? I : "?" === e[1] ? L : "@" === e[1] ? z : H
					}), r.removeAttribute(t);
				} else t.startsWith(o$1) && (d.push({
					type: 6,
					index: l
				}), r.removeAttribute(t));
				if (y.test(r.tagName)) {
					const t = r.textContent.split(o$1), i = t.length - 1;
					if (i > 0) {
						r.textContent = s$1 ? s$1.emptyScript : "";
						for (let s = 0; s < i; s++) r.append(t[s], c()), P.nextNode(), d.push({
							type: 2,
							index: ++l
						});
						r.append(t[i], c());
					}
				}
			} else if (8 === r.nodeType) if (r.data === n) d.push({
				type: 2,
				index: l
			});
			else {
				let t = -1;
				for (; -1 !== (t = r.data.indexOf(o$1, t + 1));) d.push({
					type: 7,
					index: l
				}), t += o$1.length - 1;
			}
			l++;
		}
	}
	static createElement(t, i) {
		const s = l.createElement("template");
		return s.innerHTML = t, s;
	}
};
function M(t, i, s = t, e) {
	if (i === E) return i;
	let h = void 0 !== e ? s._$Co?.[e] : s._$Cl;
	const o = a(i) ? void 0 : i._$litDirective$;
	return h?.constructor !== o && (h?._$AO?.(!1), void 0 === o ? h = void 0 : (h = new o(t), h._$AT(t, s, e)), void 0 !== e ? (s._$Co ??= [])[e] = h : s._$Cl = h), void 0 !== h && (i = M(t, h._$AS(t, i.values), h, e)), i;
}
var R = class {
	constructor(t, i) {
		this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = i;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(t) {
		const { el: { content: i }, parts: s } = this._$AD, e = (t?.creationScope ?? l).importNode(i, !0);
		P.currentNode = e;
		let h = P.nextNode(), o = 0, n = 0, r = s[0];
		for (; void 0 !== r;) {
			if (o === r.index) {
				let i;
				2 === r.type ? i = new k(h, h.nextSibling, this, t) : 1 === r.type ? i = new r.ctor(h, r.name, r.strings, this, t) : 6 === r.type && (i = new Z(h, this, t)), this._$AV.push(i), r = s[++n];
			}
			o !== r?.index && (h = P.nextNode(), o++);
		}
		return P.currentNode = l, e;
	}
	p(t) {
		let i = 0;
		for (const s of this._$AV) void 0 !== s && (void 0 !== s.strings ? (s._$AI(t, s, i), i += s.strings.length - 2) : s._$AI(t[i])), i++;
	}
};
var k = class k {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(t, i, s, e) {
		this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t, this._$AB = i, this._$AM = s, this.options = e, this._$Cv = e?.isConnected ?? !0;
	}
	get parentNode() {
		let t = this._$AA.parentNode;
		const i = this._$AM;
		return void 0 !== i && 11 === t?.nodeType && (t = i.parentNode), t;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(t, i = this) {
		t = M(this, t, i), a(t) ? t === A || null == t || "" === t ? (this._$AH !== A && this._$AR(), this._$AH = A) : t !== this._$AH && t !== E && this._(t) : void 0 !== t._$litType$ ? this.$(t) : void 0 !== t.nodeType ? this.T(t) : d(t) ? this.k(t) : this._(t);
	}
	O(t) {
		return this._$AA.parentNode.insertBefore(t, this._$AB);
	}
	T(t) {
		this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
	}
	_(t) {
		this._$AH !== A && a(this._$AH) ? this._$AA.nextSibling.data = t : this.T(l.createTextNode(t)), this._$AH = t;
	}
	$(t) {
		const { values: i, _$litType$: s } = t, e = "number" == typeof s ? this._$AC(t) : (void 0 === s.el && (s.el = S.createElement(V(s.h, s.h[0]), this.options)), s);
		if (this._$AH?._$AD === e) this._$AH.p(i);
		else {
			const t = new R(e, this), s = t.u(this.options);
			t.p(i), this.T(s), this._$AH = t;
		}
	}
	_$AC(t) {
		let i = C.get(t.strings);
		return void 0 === i && C.set(t.strings, i = new S(t)), i;
	}
	k(t) {
		u(this._$AH) || (this._$AH = [], this._$AR());
		const i = this._$AH;
		let s, e = 0;
		for (const h of t) e === i.length ? i.push(s = new k(this.O(c()), this.O(c()), this, this.options)) : s = i[e], s._$AI(h), e++;
		e < i.length && (this._$AR(s && s._$AB.nextSibling, e), i.length = e);
	}
	_$AR(t = this._$AA.nextSibling, s) {
		for (this._$AP?.(!1, !0, s); t !== this._$AB;) {
			const s = i$1(t).nextSibling;
			i$1(t).remove(), t = s;
		}
	}
	setConnected(t) {
		void 0 === this._$AM && (this._$Cv = t, this._$AP?.(t));
	}
};
var H = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(t, i, s, e, h) {
		this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t, this.name = i, this._$AM = e, this.options = h, s.length > 2 || "" !== s[0] || "" !== s[1] ? (this._$AH = Array(s.length - 1).fill(/* @__PURE__ */ new String()), this.strings = s) : this._$AH = A;
	}
	_$AI(t, i = this, s, e) {
		const h = this.strings;
		let o = !1;
		if (void 0 === h) t = M(this, t, i, 0), o = !a(t) || t !== this._$AH && t !== E, o && (this._$AH = t);
		else {
			const e = t;
			let n, r;
			for (t = h[0], n = 0; n < h.length - 1; n++) r = M(this, e[s + n], i, n), r === E && (r = this._$AH[n]), o ||= !a(r) || r !== this._$AH[n], r === A ? t = A : t !== A && (t += (r ?? "") + h[n + 1]), this._$AH[n] = r;
		}
		o && !e && this.j(t);
	}
	j(t) {
		t === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
	}
};
var I = class extends H {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(t) {
		this.element[this.name] = t === A ? void 0 : t;
	}
};
var L = class extends H {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(t) {
		this.element.toggleAttribute(this.name, !!t && t !== A);
	}
};
var z = class extends H {
	constructor(t, i, s, e, h) {
		super(t, i, s, e, h), this.type = 5;
	}
	_$AI(t, i = this) {
		if ((t = M(this, t, i, 0) ?? A) === E) return;
		const s = this._$AH, e = t === A && s !== A || t.capture !== s.capture || t.once !== s.once || t.passive !== s.passive, h = t !== A && (s === A || e);
		e && this.element.removeEventListener(this.name, this, s), h && this.element.addEventListener(this.name, this, t), this._$AH = t;
	}
	handleEvent(t) {
		"function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t) : this._$AH.handleEvent(t);
	}
};
var Z = class {
	constructor(t, i, s) {
		this.element = t, this.type = 6, this._$AN = void 0, this._$AM = i, this.options = s;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(t) {
		M(this, t);
	}
};
var B = t.litHtmlPolyfillSupport;
B?.(S, k), (t.litHtmlVersions ??= []).push("3.3.3");
var D = (t, i, s) => {
	const e = s?.renderBefore ?? i;
	let h = e._$litPart$;
	if (void 0 === h) {
		const t = s?.renderBefore ?? null;
		e._$litPart$ = h = new k(i.insertBefore(c(), t), t, void 0, s ?? {});
	}
	return h._$AI(t), h;
};
// node_modules/lit-element/lit-element.js
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/ var s = globalThis;
var i = class extends y$1 {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		const t = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= t.firstChild, t;
	}
	update(t) {
		const r = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = D(r, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return E;
	}
};
i._$litElement$ = !0, i["finalized"] = !0, s.litElementHydrateSupport?.({ LitElement: i });
var o = s.litElementPolyfillSupport;
o?.({ LitElement: i });
(s.litElementVersions ??= []).push("4.2.2");
/** A pointer that moves further than this is a scroll, not a press. */
var MOVE_PX = 10;
var MORE_INFO = { action: "more-info" };
var NONE = { action: "none" };
/** The boiler's actions, with Mushroom's defaults: tap and hold open it, double tap does nothing. */
function boilerActions(config) {
	return {
		tap_action: config.tap_action ?? MORE_INFO,
		hold_action: config.hold_action ?? MORE_INFO,
		double_tap_action: config.double_tap_action ?? NONE
	};
}
/** A room's actions, run on its thermostat; the same defaults. */
function roomActions(config) {
	return {
		tap_action: config.room_tap_action ?? MORE_INFO,
		hold_action: config.room_hold_action ?? MORE_INFO,
		double_tap_action: config.room_double_tap_action ?? NONE
	};
}
/** Hands one gesture to Home Assistant, which runs the configured action on `entity`. */
function fireAction(node, entity, actions, gesture) {
	node.dispatchEvent(new CustomEvent("hass-action", {
		detail: {
			config: {
				...entity === void 0 ? {} : { entity },
				...actions
			},
			action: gesture
		},
		bubbles: true,
		composed: true
	}));
}
var active = (action) => action.action !== "none";
/**
* Recognises the gestures on one element. A card keeps one per element across renders (the
* timers live here) and wires its handlers into the template.
*
* Without a double tap action a tap runs at once; with one, a tap waits 250 ms for a second.
* A hold runs when the press is released, as in Mushroom.
*/
var GestureHandler = class {
	constructor() {
		this.actions = {
			tap_action: NONE,
			hold_action: NONE,
			double_tap_action: NONE
		};
		this.run = () => void 0;
		this.held = false;
		this.moved = false;
		this.down = (event) => {
			if (event.button !== 0) return;
			this.held = false;
			this.moved = false;
			this.start = {
				x: event.clientX,
				y: event.clientY
			};
			clearTimeout(this.holdTimer);
			if (active(this.actions.hold_action)) this.holdTimer = setTimeout(() => {
				this.held = true;
			}, 500);
		};
		this.move = (event) => {
			if (this.start === void 0) return;
			if (Math.hypot(event.clientX - this.start.x, event.clientY - this.start.y) > MOVE_PX) {
				this.moved = true;
				clearTimeout(this.holdTimer);
			}
		};
		this.cancel = () => {
			this.start = void 0;
			clearTimeout(this.holdTimer);
		};
		this.click = (event) => {
			event.stopPropagation();
			clearTimeout(this.holdTimer);
			this.start = void 0;
			if (this.moved) {
				this.moved = false;
				return;
			}
			if (this.held) {
				this.held = false;
				this.run("hold");
				return;
			}
			this.tap();
		};
		this.key = (event) => {
			if (event.key !== "Enter" && event.key !== " ") return;
			event.preventDefault();
			this.run("tap");
		};
		this.menu = (event) => {
			if (active(this.actions.hold_action)) event.preventDefault();
		};
	}
	/** Points the handler at this render's actions and what to call with a gesture. */
	update(actions, run) {
		this.actions = actions;
		this.run = run;
		return this;
	}
	get interactive() {
		return active(this.actions.tap_action) || active(this.actions.hold_action) || active(this.actions.double_tap_action);
	}
	dispose() {
		clearTimeout(this.holdTimer);
		clearTimeout(this.doubleTimer);
	}
	tap() {
		if (!active(this.actions.double_tap_action)) {
			this.run("tap");
			return;
		}
		if (this.doubleTimer !== void 0) {
			clearTimeout(this.doubleTimer);
			this.doubleTimer = void 0;
			this.run("double_tap");
			return;
		}
		this.doubleTimer = setTimeout(() => {
			this.doubleTimer = void 0;
			this.run("tap");
		}, 250);
	}
};
/** The editor fields for one set of actions, folded away as Mushroom's "Interactions". */
function actionsSchema(title, prefix) {
	return {
		type: "expandable",
		name: "",
		flatten: true,
		title,
		icon: "mdi:gesture-tap",
		schema: [
			{
				name: `${prefix}tap_action`,
				selector: { ui_action: {} }
			},
			{
				name: `${prefix}hold_action`,
				selector: { ui_action: {} }
			},
			{
				name: `${prefix}double_tap_action`,
				selector: { ui_action: {} }
			}
		]
	};
}
/** Labels for the action fields of `actionsSchema`. */
function actionLabel(name) {
	switch (name?.replace(/^room_/, "")) {
		case "tap_action": return "Tap";
		case "hold_action": return "Hold";
		case "double_tap_action": return "Double tap";
		default: return;
	}
}
// src/discovery.ts
var PLATFORM = "heating_controller";
var CONTROLLER_ENTITIES = {
	"sensor:boiler": "boiler",
	"sensor:load": "load",
	"sensor:modulation": "output",
	"sensor:base": "base",
	"sensor:proportional": "proportional",
	"sensor:integral": "integral",
	"sensor:starts_last_hour": "starts",
	"sensor:run_time": "runTime",
	"sensor:lockout_until": "lockoutUntil",
	"switch:pause": "pause",
	"button:clear_lockout": "clearLockout"
};
var ROOM_ENTITIES = {
	"sensor:room_status": "status",
	"sensor:room_load": "load",
	"sensor:room_error": "error",
	"binary_sensor:valve_open": "valveOpen",
	"binary_sensor:overheating": "overheating"
};
var BOILER_KEY = "sensor:boiler";
var STATUS_KEY = "sensor:room_status";
/** Registry key for an entity: its domain and its translation key, e.g. `sensor:boiler`. */
function registryKey(entityId, translationKey) {
	return `${entityId.split(".")[0]}:${translationKey}`;
}
/**
* The last results, by registry. Every state update asks again, but the frontend passes the same
* registry object until an entity is added, removed or renamed, and reading thousands of entries
* each time is slow on a wall tablet.
*/
var grouped = /* @__PURE__ */ new WeakMap();
/** Device id → registry key → entity id, for every entity of the integration. */
function groupByDevice(hass) {
	const registry = hass.entities ?? {};
	const known = grouped.get(registry);
	if (known !== void 0) return known;
	const devices = /* @__PURE__ */ new Map();
	for (const entry of Object.values(registry)) {
		if (entry.platform !== "heating_controller" || !entry.device_id || !entry.translation_key) continue;
		const key = registryKey(entry.entity_id, entry.translation_key);
		const entities = devices.get(entry.device_id) ?? /* @__PURE__ */ new Map();
		entities.set(key, entry.entity_id);
		devices.set(entry.device_id, entities);
	}
	grouped.set(registry, devices);
	return devices;
}
function deviceName(hass, deviceId, fallback) {
	const device = hass.devices?.[deviceId];
	const own = device?.name_by_user ?? device?.name;
	if (own) return own;
	const areaId = device?.area_id;
	return (areaId ? hass.areas?.[areaId]?.name : void 0) ?? fallback;
}
function pick(entities, map) {
	const picked = {};
	for (const [key, field] of Object.entries(map)) {
		const entityId = entities.get(key);
		if (entityId !== void 0) picked[field] = entityId;
	}
	return picked;
}
/**
* The controller the card shows, or `undefined` when the integration is not set up.
*
* With `config.controller` set, that device is used; otherwise the first controller device in
* registry order. A configured id that is not a controller falls back to the first one.
*/
function discover(hass, config = {}) {
	const devices = groupByDevice(hass);
	const controllerIds = [...devices.keys()].filter((id) => devices.get(id)?.has(BOILER_KEY)).sort((a, b) => a.localeCompare(b));
	const configured = config.controller;
	const controllerId = configured !== void 0 && controllerIds.includes(configured) ? configured : controllerIds[0];
	if (controllerId === void 0) return;
	const rooms = [...devices.entries()].filter(([id, entities]) => id !== controllerId && entities.has(STATUS_KEY)).map(([id, entities]) => {
		return {
			id,
			name: deviceName(hass, id, "Room"),
			entities: pick(entities, ROOM_ENTITIES)
		};
	}).sort((a, b) => a.name.localeCompare(b.name, void 0, { sensitivity: "base" }));
	return {
		id: controllerId,
		name: deviceName(hass, controllerId, "Heating"),
		entities: pick(devices.get(controllerId) ?? /* @__PURE__ */ new Map(), CONTROLLER_ENTITIES),
		rooms
	};
}
// src/format.ts
var MISSING = /* @__PURE__ */ new Set([
	"",
	"unavailable",
	"unknown"
]);
/** The state object of an entity, if it exists. */
function stateOf(hass, entityId) {
	return entityId === void 0 ? void 0 : hass.states[entityId];
}
/** A numeric state, or `undefined` when the entity is missing, unavailable or not a number. */
function numberOf(hass, entityId) {
	const state = stateOf(hass, entityId)?.state;
	if (state === void 0 || MISSING.has(state)) return;
	const value = Number(state);
	return Number.isFinite(value) ? value : void 0;
}
/** A numeric attribute, with the same guard against missing values. */
function attributeNumber(hass, entityId, attribute) {
	const value = stateOf(hass, entityId)?.attributes[attribute];
	return typeof value === "number" && Number.isFinite(value) ? value : void 0;
}
/**
* What Home Assistant shows for a state: the integration's translated label for an enum, or the
* raw state when the frontend has no formatter (an older frontend, or a test).
*/
function labelOf(hass, stateObj) {
	if (stateObj === void 0) return "";
	try {
		return hass.formatEntityState?.(stateObj) ?? stateObj.state;
	} catch {
		return stateObj.state;
	}
}
/** A number with a fixed number of decimals; empty when the value is missing. */
function formatNumber(value, digits = 1) {
	return value === void 0 ? "" : value.toFixed(digits);
}
/** Minutes as a short duration, for the run time. */
function formatMinutes(value) {
	return value === void 0 ? "" : `${Math.round(value)} min`;
}
// src/view.ts
/** Statuses that need a human; a window left open or a thermostat turned off are not. */
var PROBLEM_STATUSES = /* @__PURE__ */ new Set([
	"blocked",
	"valve_data_missing",
	"wall_invalid",
	"thermostat_invalid"
]);
function reasonOf(hass, controller) {
	const stateObj = stateOf(hass, controller.entities.boiler);
	const code = stateObj?.attributes["reason"];
	const message = stateObj?.attributes["message"];
	if (typeof code !== "string" || typeof message !== "string") return;
	return {
		code,
		message
	};
}
function boilerOf(hass, controller) {
	const entities = controller.entities;
	const stateObj = stateOf(hass, entities.boiler);
	const state = stateObj?.state ?? "unavailable";
	const reason = reasonOf(hass, controller);
	const lockoutUntil = stateOf(hass, entities.lockoutUntil)?.state;
	return {
		state,
		label: labelOf(hass, stateObj),
		heating: state === "on",
		paused: state === "paused",
		...reason === void 0 ? {} : { reason },
		load: numberOf(hass, entities.load),
		startLoad: attributeNumber(hass, entities.load, "start_load_m2k"),
		stopLoad: attributeNumber(hass, entities.load, "stop_load_m2k"),
		output: numberOf(hass, entities.output),
		base: numberOf(hass, entities.base),
		proportional: numberOf(hass, entities.proportional),
		integral: numberOf(hass, entities.integral),
		starts: numberOf(hass, entities.starts),
		runMinutes: numberOf(hass, entities.runTime),
		...lockoutUntil === void 0 || lockoutUntil === "unknown" ? {} : { lockoutUntil }
	};
}
function roomOf(hass, room) {
	const statusId = room.entities.status;
	const statusObj = stateOf(hass, statusId);
	const share = numberOf(hass, room.entities.load);
	const errorK = numberOf(hass, room.entities.error);
	const current = attributeNumber(hass, statusId, "current_temperature");
	const target = attributeNumber(hass, statusId, "target_temperature");
	const valvePosition = attributeNumber(hass, statusId, "valve_position");
	const humidity = attributeNumber(hass, statusId, "current_humidity");
	const thermostat = statusObj?.attributes["thermostat"];
	const status = statusObj?.state;
	const valveObj = stateOf(hass, room.entities.valveOpen);
	const overheating = stateOf(hass, room.entities.overheating)?.state === "on";
	return {
		id: room.id,
		name: room.name,
		...status === void 0 ? {} : { status },
		label: labelOf(hass, statusObj),
		share,
		errorK,
		current,
		target,
		...typeof thermostat === "string" && thermostat !== "" ? { thermostat } : {},
		humidity,
		valvePosition,
		valveOpen: valveObj?.state === "on",
		valveKnown: valveObj !== void 0,
		overheating,
		problem: status !== void 0 && PROBLEM_STATUSES.has(status)
	};
}
/** The controller as the card shows it, or `undefined` when the integration is not set up. */
/**
* The problems the integration has reported: those that lasted its problem delay, the same set
* as its repair issues. A restart or a sensor dropping out for a moment never shows up here.
* `undefined` when the integration does not publish them.
*/
function reportedProblems(hass, controller) {
	const list = stateOf(hass, controller.entities.boiler)?.attributes["problems"];
	if (!Array.isArray(list)) return;
	return list.flatMap((item) => {
		if (typeof item !== "object" || item === null) return [];
		const { kind, room, message } = item;
		if (typeof message !== "string") return [];
		const id = [kind, room].filter((part) => typeof part === "string").join(":");
		return [{
			id: id === "" ? message : id,
			title: message,
			...typeof room === "string" && room !== "" ? { room } : {}
		}];
	});
}
function buildView(hass, config) {
	const controller = discover(hass, config);
	if (controller === void 0) return;
	const boiler = boilerOf(hass, controller);
	const rooms = controller.rooms.map((room) => roomOf(hass, room));
	const reported = reportedProblems(hass, controller);
	if (reported !== void 0) return {
		title: controller.name,
		boiler,
		rooms,
		problems: reported,
		entities: controller.entities
	};
	const problems = [];
	if (boiler.state === "unavailable") problems.push({
		id: `${controller.id}:boiler`,
		title: "Boiler unavailable"
	});
	for (const room of rooms) {
		if (room.problem) problems.push({
			id: room.id,
			title: `${room.name}: ${room.label}`,
			room: room.name
		});
		if (room.overheating) problems.push({
			id: `${room.id}:overheating`,
			title: `${room.name}: Overheating`,
			room: room.name
		});
	}
	return {
		title: controller.name,
		boiler,
		rooms,
		problems,
		entities: controller.entities
	};
}
// src/base-card.ts
/**
* What every heating card shares: it receives `hass`, it validates its configuration, and it
* builds the view the concrete card draws.
*/
/** Rows a card of `height` px needs in the sections grid (56 px rows, 8 px gaps). */
function rowsFor(height) {
	return Math.max(1, Math.ceil((height + 8) / 64));
}
var ACTION_KEYS = [
	"tap_action",
	"hold_action",
	"double_tap_action",
	"room_tap_action",
	"room_hold_action",
	"room_double_tap_action"
];
var LABELS = {
	controller: "Controller",
	room_controls: "Room controls"
};
var HELPERS = {
	controller: "Only needed when you run more than one heating controller.",
	room_controls: "A − / + stepper on every room that sets its thermostat's target."
};
/** The editor form: the controller picker first, then whatever the card adds. */
function configForm(extra) {
	return {
		schema: [{
			name: "controller",
			selector: { device: { integration: PLATFORM } }
		}, ...extra],
		computeLabel: (schema) => (schema.name === void 0 ? void 0 : LABELS[schema.name]) ?? actionLabel(schema.name),
		computeHelper: (schema) => schema.name === void 0 ? void 0 : HELPERS[schema.name]
	};
}
var HeatingCard = class extends i {
	constructor(..._args) {
		super(..._args);
		this._gestures = /* @__PURE__ */ new Map();
	}
	static {
		this.properties = {
			hass: { attribute: false },
			config: { attribute: false },
			layout: {
				type: String,
				reflect: true
			}
		};
	}
	/**
	* The gesture handler of one element (`key` stays the same across renders, so its timers
	* survive them), pointed at this render's actions and entity.
	*/
	gesture(key, entity, actions) {
		let handler = this._gestures.get(key);
		if (handler === void 0) {
			handler = new GestureHandler();
			this._gestures.set(key, handler);
		}
		return handler.update(actions, (gesture) => {
			fireAction(this, entity, actions, gesture);
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback();
		for (const handler of this._gestures.values()) handler.dispose();
		this._gestures.clear();
	}
	setConfig(config) {
		if (typeof config !== "object" || config === null) throw new Error("Invalid configuration");
		if (config.controller !== void 0 && typeof config.controller !== "string") throw new Error("\"controller\" must be a device id");
		if (config.room_controls !== void 0 && typeof config.room_controls !== "boolean") throw new Error("\"room_controls\" must be true or false");
		for (const key of ACTION_KEYS) {
			const action = config[key];
			if (action !== void 0 && (typeof action !== "object" || action === null || typeof action.action !== "string")) throw new Error(`"${key}" must be an action, e.g. { action: more-info }`);
		}
		this.config = config;
	}
	/** Every card finds the controller itself, so none needs configuration. */
	static getStubConfig() {
		return {};
	}
	/** Which controller, when the house has more than one, and what a tap on the card does. */
	static getConfigForm() {
		return configForm([actionsSchema("Interactions", "")]);
	}
	willUpdate(changed) {
		if (changed.has("hass") || changed.has("config")) this._view = this.hass === void 0 ? void 0 : buildView(this.hass, this.config ?? {});
	}
};
// src/base-styles.ts
/**
* The surface and the pieces every heating card draws: a state shape, a big value, a chip and a
* status dot. A card adds its own layout and padding on top.
*/
var baseStyles = i$3`
  :host {
    display: block;
    /* The card owns its text colour: a shadow root does not inherit the page's ha-card styles. */
    color: var(--primary-text-color);
  }

  /*
   * In the sections view (Home Assistant sets layout="grid" on the card) the card fills the rows
   * it was given, content centred, as the tile and Mushroom cards do. Elsewhere its height
   * follows its content.
   */
  :host([layout='grid']) {
    height: 100%;
  }

  :host([layout='grid']) ha-card {
    height: 100%;
  }

  ha-card {
    display: flex;
    flex-direction: column;
    justify-content: center;
    box-sizing: border-box;
    font-size: 14px;
    line-height: 1.4;
    -webkit-font-smoothing: antialiased;
  }

  /* Anything that runs a tap, hold or double tap action. */
  .actionable {
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    -webkit-user-select: none;
    user-select: none;
  }

  .actionable:focus-visible {
    outline: 2px solid rgb(var(--rgb-primary-color, 3, 169, 244));
    outline-offset: 2px;
    border-radius: 6px;
  }

  .shape {
    flex: none;
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    /* Mushroom's icon variable, so a Mushroom theme shapes these too. */
    border-radius: var(--mush-icon-border-radius, 50%);
    background: rgba(var(--c), 0.16);
    color: rgb(var(--c));
  }

  .shape svg {
    width: 22px;
    height: 22px;
    fill: currentColor;
  }

  .shape.small {
    width: 34px;
    height: 34px;
  }

  .shape.small svg {
    width: 18px;
    height: 18px;
  }

  .hero {
    display: flex;
    align-items: baseline;
    gap: 2px;
    font-variant-numeric: tabular-nums;
  }

  .hero b {
    font-size: 1.5rem;
    font-weight: 500;
    line-height: 1;
  }

  .hero small {
    font-size: 0.8rem;
    color: var(--secondary-text-color);
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    border-radius: 8px;
    font-size: 0.8rem;
    font-weight: 500;
    background: rgba(var(--c), 0.14);
    color: rgb(var(--c));
  }

  .chip svg {
    width: 15px;
    height: 15px;
    fill: currentColor;
  }

  .empty {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border-radius: 10px;
    background: var(--secondary-background-color);
  }

  .empty-title {
    font-size: 0.86rem;
    font-weight: 500;
  }

  .empty-sub {
    margin-top: 2px;
    font-size: 0.75rem;
    color: var(--secondary-text-color);
  }

  .dot {
    display: inline-block;
    width: 7px;
    height: 7px;
    margin-right: 6px;
    border-radius: 50%;
    background: rgb(var(--c));
    vertical-align: 1px;
  }
`;
// src/summary.ts
/**
* What the rooms are doing, in a few words, and how urgent that reads.
*
* A fraction rather than "2 of 4": the small cards are narrow, and "2/4 heating" says the same.
*/
function roomsSummary(view) {
	const total = view.rooms.length;
	if (total === 0) return {
		text: "No rooms configured",
		tone: "grey"
	};
	const heating = view.rooms.filter((room) => room.status === "served").length;
	if (heating > 0) return {
		text: `${heating}/${total} heating`,
		tone: "orange"
	};
	const waiting = view.rooms.filter((room) => room.status === "waiting_for_valve").length;
	if (waiting > 0) return {
		text: `${waiting}/${total} waiting`,
		tone: "amber"
	};
	const satisfied = view.rooms.filter((room) => room.status === "satisfied").length;
	return {
		text: `${satisfied}/${total} satisfied`,
		tone: satisfied === total ? "green" : "grey"
	};
}
/**
* The load as one line, with the threshold that matters next: the stop threshold while the boiler
* runs, the start threshold while it is off and could start. Paused, locked out or unavailable,
* no threshold applies.
*/
function loadLine(view) {
	const { load, startLoad, stopLoad, heating, state } = view.boiler;
	if (load === void 0) return;
	const text = `Load ${formatNumber(load)} m²·K`;
	if (heating && stopLoad !== void 0) return `${text} · stops below ${formatNumber(stopLoad)}`;
	if (!heating && state === "off" && startLoad !== void 0) return `${text} · starts at ${formatNumber(startLoad)}`;
	return text;
}
// src/icons.ts
/**
* The icons the card draws, as path data.
*
* Home Assistant does not load `ha-icon` for custom cards reliably, and pulling the icon font
* would add a request, so the few paths the card needs are kept here. They are Material Design
* Icons (Apache 2.0), the set Home Assistant uses.
*/
var ICONS = {
	minus: "M19,13H5V11H19V13Z",
	plus: "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",
	water: "M12,20A6,6 0 0,1 6,14C6,10 12,3.25 12,3.25C12,3.25 18,10 18,14A6,6 0 0,1 12,20Z",
	radiator: "M7.95,3L6.53,5.19L7.95,7.4H7.94L5.95,10.5L4.22,9.6L5.64,7.39L4.22,5.19L6.22,2.09L7.95,3M13.95,2.89L12.53,5.1L13.95,7.3L13.94,7.31L11.95,10.4L10.22,9.5L11.64,7.3L10.22,5.1L12.22,2L13.95,2.89M20,2.89L18.56,5.1L20,7.3V7.31L18,10.4L16.25,9.5L17.67,7.3L16.25,5.1L18.25,2L20,2.89M2,22V14A2,2 0 0,1 4,12H20A2,2 0 0,1 22,14V22H20V20H4V22H2M6,14A1,1 0 0,0 5,15V17A1,1 0 0,0 6,18A1,1 0 0,0 7,17V15A1,1 0 0,0 6,14M10,14A1,1 0 0,0 9,15V17A1,1 0 0,0 10,18A1,1 0 0,0 11,17V15A1,1 0 0,0 10,14M14,14A1,1 0 0,0 13,15V17A1,1 0 0,0 14,18A1,1 0 0,0 15,17V15A1,1 0 0,0 14,14M18,14A1,1 0 0,0 17,15V17A1,1 0 0,0 18,18A1,1 0 0,0 19,17V15A1,1 0 0,0 18,14Z",
	"radiator-off": "M3.28,2L2,3.27L4.77,6.04L5.64,7.39L4.22,9.6L5.95,10.5L7.23,8.5L10.73,12H4A2,2 0 0,0 2,14V22H4V20H18.73L20,21.27V22H22V20.73L22,20.72V20.72L3.28,2M7,17A1,1 0 0,1 6,18A1,1 0 0,1 5,17V15A1,1 0 0,1 6,14A1,1 0 0,1 7,15V17M11,17A1,1 0 0,1 10,18A1,1 0 0,1 9,17V15A1,1 0 0,1 10,14A1,1 0 0,1 11,15V17M15,17A1,1 0 0,1 14,18A1,1 0 0,1 13,17V15C13,14.79 13.08,14.61 13.18,14.45L15,16.27V17M16.25,9.5L17.67,7.3L16.25,5.1L18.25,2L20,2.89L18.56,5.1L20,7.3V7.31L18,10.4L16.25,9.5M22,14V18.18L19,15.18V15A1,1 0 0,0 18,14C17.95,14 17.9,14 17.85,14.03L15.82,12H20C21.11,12 22,12.9 22,14Z",
	"valve-closed": "M22,2V22H20V13H14.82A3,3 0 0,1 9.18,13H4V22H2V2H4V11H9.18A3,3 0 0,1 14.82,11H20V2Z",
	"window-open": "M6,8H10V6H14V8H18V4H6V8M18,10H6V15H18V10M6,20H18V17H6V20M6,2H18A2,2 0 0,1 20,4V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V4A2,2 0 0,1 6,2Z",
	"check-circle": "M12,2C6.5,2 2,6.5 2,12S6.5,22 12,22S22,17.5 22,12S17.5,2 12,2M10,17L5,12L6.41,10.59L10,14.17L17.59,6.58L19,8L10,17Z",
	"alert-circle": "M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",
	"help-circle": "M15.07,11.25L14.17,12.17C13.45,12.89 13,13.5 13,15H11V14.5C11,13.39 11.45,12.39 12.17,11.67L13.41,10.41C13.78,10.05 14,9.55 14,9C14,7.89 13.1,7 12,7A2,2 0 0,0 10,9H8A4,4 0 0,1 12,5A4,4 0 0,1 16,9C16,9.88 15.64,10.67 15.07,11.25M13,19H11V17H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12C22,6.47 17.5,2 12,2Z",
	power: "M16.56,5.44L15.11,6.89C16.84,7.94 18,9.83 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12C6,9.83 7.16,7.94 8.88,6.88L7.44,5.44C5.36,6.88 4,9.28 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,9.28 18.64,6.88 16.56,5.44M13,3H11V13H13",
	"timer-sand": "M6,2H18V8H18V8L14,12L18,16V16H18V22H6V16H6V16L10,12L6,8V8H6V2M16,16.5L12,12.5L8,16.5V20H16V16.5M12,11.5L16,7.5V4H8V7.5L12,11.5M10,6H14V6.75L12,8.75L10,6.75V6Z",
	lock: "M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z",
	"lock-open": "M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6C4.89,22 4,21.1 4,20V10A2,2 0 0,1 6,8H15V6A3,3 0 0,0 12,3A3,3 0 0,0 9,6H7A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,17A2,2 0 0,0 14,15A2,2 0 0,0 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17Z",
	pause: "M14,19H18V5H14M6,19H10V5H6V19Z",
	"play-circle": "M10,16.5V7.5L16,12M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",
	"wifi-off": "M2.28,3L1,4.27L2.47,5.74C2.04,6 1.61,6.29 1.2,6.6L3,9C3.53,8.6 4.08,8.25 4.66,7.93L6.89,10.16C6.15,10.5 5.44,10.91 4.8,11.4L6.6,13.8C7.38,13.22 8.26,12.77 9.2,12.47L11.75,15C10.5,15.07 9.34,15.5 8.4,16.2L12,21L14.46,17.73L17.74,21L19,19.72M12,3C9.85,3 7.8,3.38 5.9,4.07L8.29,6.47C9.5,6.16 10.72,6 12,6C15.38,6 18.5,7.11 21,9L22.8,6.6C19.79,4.34 16.06,3 12,3M12,9C11.62,9 11.25,9 10.88,9.05L14.07,12.25C15.29,12.53 16.43,13.07 17.4,13.8L19.2,11.4C17.2,9.89 14.7,9 12,9Z",
	wrench: "M22.7,19L13.6,9.9C14.5,7.6 14,4.9 12.1,3C10.1,1 7.1,0.6 4.7,1.7L9,6L6,9L1.6,4.7C0.4,7.1 0.9,10.1 2.9,12.1C4.8,14 7.5,14.5 9.8,13.6L18.9,22.7C19.3,23.1 19.9,23.1 20.3,22.7L22.6,20.4C23.1,20 23.1,19.3 22.7,19Z",
	sync: "M12,18A6,6 0 0,1 6,12C6,11 6.25,10.03 6.7,9.2L5.24,7.74C4.46,8.97 4,10.43 4,12A8,8 0 0,0 12,20V23L16,19L12,15M12,4V1L8,5L12,9V6A6,6 0 0,1 18,12C18,13 17.75,13.97 17.3,14.8L18.76,16.26C19.54,15.03 20,13.57 20,12A8,8 0 0,0 12,4Z",
	"chevron-right": "M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",
	alert: "M13,14H11V9H13M13,18H11V16H13M1,21H23L12,2L1,21Z",
	"clock-outline": "M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z"
};
/** The path data for an icon name; an unknown name draws the alert icon. */
function iconPath(name) {
	return ICONS[name] ?? ICONS["alert"] ?? "";
}
// src/ui.ts
/**
* What the cards share: the palette, the shapes and the maps from an integration state to an
* icon and a colour.
*/
/**
* The palette, with the Material value as a fallback.
*
* Home Assistant does not define every `--rgb-*` variable in every theme (grey is missing from
* the default one), and an undefined variable in `rgba()` invalidates the whole declaration,
* which would paint nothing at all. The fallback keeps the card drawn.
*/
var COLORS = {
	grey: ["--rgb-grey-color", "158, 158, 158"],
	orange: ["--rgb-orange-color", "255, 152, 0"],
	amber: ["--rgb-amber-color", "255, 193, 7"],
	green: ["--rgb-green-color", "76, 175, 80"],
	red: ["--rgb-red-color", "244, 67, 54"],
	blue: ["--rgb-blue-color", "33, 150, 243"],
	purple: ["--rgb-purple-color", "156, 39, 176"],
	teal: ["--rgb-teal-color", "0, 150, 136"],
	primary: ["--rgb-primary-color", "3, 169, 244"]
};
/** A theme colour as a CSS value, with its fallback. */
var color = (name) => `var(${COLORS[name][0]}, ${COLORS[name][1]})`;
var icon = (name) => b`<svg viewBox="0 0 24 24" aria-hidden="true"><path d=${iconPath(name)}></path></svg>`;
var shape = (name, tone, small = false) => b`<div class="shape ${small ? "small" : ""}" style="--c: ${color(tone)}">${icon(name)}</div>`;
/** A small box for a card that has nothing to show. */
var emptyBlock = (iconName, tone, title, text) => b`<div class="empty">
    ${shape(iconName, tone)}
    <div>
      <div class="empty-title">${title}</div>
      <div class="empty-sub">${text}</div>
    </div>
  </div>`;
var ROOM_STATUS = {
	served: {
		icon: "radiator",
		color: "orange"
	},
	waiting_for_valve: {
		icon: "timer-sand",
		color: "amber"
	},
	satisfied: {
		icon: "check-circle",
		color: "green"
	},
	blocked: {
		icon: "valve-closed",
		color: "red"
	},
	window_open: {
		icon: "window-open",
		color: "blue"
	},
	thermostat_off: {
		icon: "power",
		color: "grey"
	},
	wall_invalid: {
		icon: "alert-circle",
		color: "red"
	},
	thermostat_invalid: {
		icon: "alert-circle",
		color: "red"
	},
	valve_data_missing: {
		icon: "help-circle",
		color: "red"
	},
	valve_settled: {
		icon: "valve-closed",
		color: "grey"
	}
};
var BOILER_STATE = {
	on: {
		icon: "radiator",
		color: "orange"
	},
	off: {
		icon: "radiator-off",
		color: "grey"
	},
	locked_out: {
		icon: "lock",
		color: "red"
	},
	paused: {
		icon: "pause",
		color: "blue"
	},
	unavailable: {
		icon: "wifi-off",
		color: "grey"
	}
};
/** How urgent a reason reads: starts green, running orange, waiting grey, trouble red. */
var REASON_COLORS = {
	start_load: "green",
	start_starvation: "green",
	running_load: "orange",
	running_min_on: "orange",
	running_excluded_hold: "amber",
	waiting_load: "grey",
	idle: "grey",
	stop_load: "grey",
	external_stop: "grey",
	all_rooms_excluded: "grey",
	min_off: "amber",
	start_limit: "amber",
	snapshot_incomplete: "amber",
	snapshot_old: "amber",
	no_open_valve: "amber",
	paused: "blue",
	lockout: "red",
	max_run: "red",
	no_progress: "red",
	boiler_unavailable: "red"
};
// src/boiler.ts
/**
* The boiler card: what the boiler is doing and why, how hard it runs, the load against the
* threshold that matters next, and how many rooms are behind it — the question the full card answers with rooms and problems as well.
*
* It carries no name: the icon says what it is, and at half a section's width "Heating Controller"
* would be cut off anyway. The headline is what the rooms are doing, or the first problem.
*/
var HeatingControllerBoiler = class extends HeatingCard {
	static {
		this.styles = [baseStyles, i$3`
      ha-card {
        padding: 10px 12px;
      }

      /* Mushroom's icon size, as on the tile and the Mushroom cards beside it. */
      .shape {
        width: var(--mush-icon-size, 36px);
        height: var(--mush-icon-size, 36px);
      }

      .head {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .headline {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        font-size: 0.88rem;
        font-weight: 500;
        color: rgb(var(--c));
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .reason {
        display: flex;
        align-items: baseline;
        gap: 6px;
        margin-top: 6px;
        font-size: 0.78rem;
      }

      .reason .dot {
        margin-right: 0;
      }

      /* One line, so the card fits its two rows; the full card shows the whole sentence. */
      .text {
        min-width: 0;
        overflow: hidden;
        color: var(--primary-text-color);
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .end {
        flex: none;
        text-align: right;
        white-space: nowrap;
      }

      /* The output on the boiler's 0–100 % scale, empty while it is off. */
      .bar {
        display: flex;
        height: 8px;
        margin: 10px 0 0;
        overflow: hidden;
        border-radius: 4px;
        background: rgba(var(--rgb-grey-color, 158, 158, 158), 0.18);
      }

      .bar i {
        height: 100%;
      }

      .foot {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 8px;
        margin-top: 5px;
        font-size: 0.68rem;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }
    `];
	}
	getCardSize() {
		return 2;
	}
	getGridOptions() {
		return {
			columns: 6,
			rows: 2,
			min_columns: 3,
			min_rows: 2
		};
	}
	render() {
		if (this.hass === void 0) return A;
		const view = this._view;
		if (view === void 0) return b`<ha-card>
        ${emptyBlock("alert", "amber", "Heating Controller not found", "Set the integration up, or point this card at a controller in its settings.")}
      </ha-card>`;
		const boiler = view.boiler;
		const state = BOILER_STATE[boiler.state] ?? BOILER_STATE["unavailable"];
		const problem = view.problems[0];
		const summary = problem === void 0 ? roomsSummary(view) : {
			text: `${problem.title}${view.problems.length > 1 ? ` +${view.problems.length - 1}` : ""}`,
			tone: "red"
		};
		const reasonTone = boiler.reason === void 0 ? "grey" : REASON_COLORS[boiler.reason.code] ?? "grey";
		const g = this.gesture("boiler", view.entities.boiler, boilerActions(this.config ?? {}));
		const a = view.entities.boiler !== void 0 && g.interactive;
		return b`<ha-card
      class="${a ? "actionable" : ""}"
      role=${a ? "button" : A}
      tabindex=${a ? 0 : A}
      @pointerdown=${a ? g.down : A}
      @pointermove=${a ? g.move : A}
      @pointercancel=${a ? g.cancel : A}
      @pointerleave=${a ? g.cancel : A}
      @click=${a ? g.click : A}
      @keydown=${a ? g.key : A}
      @contextmenu=${a ? g.menu : A}
    >
      <div class="head">
        ${shape(state?.icon ?? "radiator-off", state?.color ?? "grey", true)}
        <div class="headline" style="--c: ${color(summary.tone)}">${summary.text}</div>
        <div class="end">
          ${boiler.heating && boiler.output !== void 0 ? b`<span class="hero"
                  ><b>${formatNumber(boiler.output, 0)}</b><small>%</small></span
                >` : b`<span class="chip" style="--c: ${color(state?.color ?? "grey")}"
                  >${icon(state?.icon ?? "radiator-off")}${boiler.label}</span
                >`}
        </div>
      </div>
      <div class="reason" style="--c: ${color(reasonTone)}">
        <span class="dot"></span
        ><span class="text" title=${boiler.reason?.message ?? boiler.label}
          >${boiler.reason?.message ?? boiler.label}</span
        >
      </div>
      ${this._output(view)}</ha-card
    >`;
	}
	_output(view) {
		const { output, base, proportional, integral, heating } = view.boiler;
		const value = heating && output !== void 0 ? output : 0;
		const terms = heating && base !== void 0 && proportional !== void 0 && integral !== void 0;
		const line = loadLine(view);
		return b`<div class="bar">
        ${terms ? b`<i
                  style="flex: 0 0 ${Math.max(0, base)}%; background: rgb(${color("primary")})"
                ></i>
                <i
                  style="flex: 0 0 ${Math.max(0, proportional)}%; background: rgb(${color("teal")})"
                ></i>
                <i
                  style="flex: 0 0 ${Math.max(0, integral)}%; background: rgb(${color("purple")})"
                ></i>` : b`<i style="flex: 0 0 ${value}%; background: rgb(${color("primary")})"></i>`}
      </div>
      <div class="foot"><span>${line ?? ""}</span></div>`;
	}
};
// src/bento.ts
/**
* The bento look: the tile language of a dashboard built from rounded, borderless tiles with a big
* value top left, a round icon top right, a name and a grey detail line under it. An active tile
* is tinted in its accent and its icon sits on a filled accent circle; a tile that needs a human is
* tinted in the alert colour instead.
*
* What a tile says is worked out here, from the view, as pure functions the tests check; the
* elements only draw it.
*/
var capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);
/**
* The integration's sentence without its machine prefix: `off: no served room needs heat`
* becomes `No served room needs heat`.
*/
function plainReason(message) {
	if (message === void 0) return "";
	return capitalise(message.replace(/^[a-z_]+:\s*/, "").trim());
}
var BOILER_VALUE = {
	off: "Idle",
	paused: "Paused",
	locked_out: "Locked out",
	unavailable: "Unavailable"
};
/** The room furthest below its target among those the boiler serves. */
function coldestServed(rooms) {
	return rooms.filter((room) => room.status === "served" && room.errorK !== void 0 && room.errorK > 0).sort((a, b) => (b.errorK ?? 0) - (a.errorK ?? 0))[0];
}
function boilerTile(view, config = {}) {
	const boiler = view.boiler;
	const problem = view.problems[0];
	const more = view.problems.length > 1 ? ` +${view.problems.length - 1}` : "";
	let value;
	let detail;
	if (boiler.heating) {
		value = boiler.output === void 0 ? "On" : `${Math.round(boiler.output)} %`;
		const cold = coldestServed(view.rooms);
		detail = cold === void 0 ? plainReason(boiler.reason?.message) : `${cold.name} ${formatNumber(cold.errorK)}° below target`;
	} else {
		value = BOILER_VALUE[boiler.state] ?? capitalise(boiler.label || boiler.state);
		detail = plainReason(boiler.reason?.message);
	}
	return {
		value,
		name: config.name ?? (boiler.heating ? "Heating" : "Boiler"),
		detail: problem === void 0 ? detail : `${problem.title}${more}`,
		active: boiler.heating,
		alert: problem !== void 0 || boiler.state === "locked_out"
	};
}
/** Statuses of a room that want a human. */
var ROOM_ALERTS = {
	blocked: "Blocked",
	wall_invalid: "Sensor problem",
	thermostat_invalid: "Thermostat problem",
	valve_data_missing: "No valve data"
};
var ROOM_DETAIL = {
	served: "Heating",
	waiting_for_valve: "Waiting for valve",
	satisfied: "Warm enough",
	valve_settled: "Warm enough",
	thermostat_off: "Off"
};
function roomTile(room, options = {}) {
	const status = room.status ?? "";
	const value = room.current === void 0 ? "–" : `${formatNumber(room.current)}°`;
	const name = options.name ?? room.name;
	if (room.overheating) return {
		value,
		name,
		detail: "Overheating",
		active: false,
		alert: true
	};
	const alert = ROOM_ALERTS[status];
	if (alert !== void 0) return {
		value,
		name,
		detail: alert,
		active: false,
		alert: true
	};
	if (status === "window_open") return {
		value,
		name,
		detail: "Window open",
		active: false,
		alert: false,
		note: true
	};
	const heating = status === "served";
	let detail = ROOM_DETAIL[status] ?? room.label;
	if (heating && room.valvePosition !== void 0) detail = `${detail} · valve ${Math.round(room.valvePosition)} %`;
	return {
		value,
		name,
		detail,
		active: heating,
		alert: false
	};
}
/** The options for a room, matched on its name without regard to case. */
function roomOptions(config, room) {
	const wanted = room.name.toLocaleLowerCase();
	for (const [key, options] of Object.entries(config.rooms ?? {})) if (key.toLocaleLowerCase() === wanted) return options;
	return {};
}
/**
* The rooms in the order of the `rooms` option; rooms it does not name follow in their own order.
*/
function orderRooms(config, rooms) {
	const keys = Object.keys(config.rooms ?? {}).map((key) => key.toLocaleLowerCase());
	const rank = (room) => {
		const index = keys.indexOf(room.name.toLocaleLowerCase());
		return index === -1 ? keys.length : index;
	};
	return rooms.map((room, index) => ({
		room,
		index
	})).sort((a, b) => rank(a.room) - rank(b.room) || a.index - b.index).map(({ room }) => room);
}
/** Checks the bento options; Home Assistant shows the error. */
function checkBentoConfig(config) {
	for (const key of [
		"name",
		"icon",
		"accent",
		"alert_color"
	]) if (config[key] !== void 0 && typeof config[key] !== "string") throw new Error(`"${key}" must be text`);
	if (config.columns !== void 0 && (!Number.isInteger(config.columns) || config.columns < 1 || config.columns > 4)) throw new Error("\"columns\" must be a whole number from 1 to 4");
	if (config.rooms !== void 0) {
		if (typeof config.rooms !== "object" || config.rooms === null || Array.isArray(config.rooms)) throw new Error("\"rooms\" must map a room name to its options");
		for (const [room, options] of Object.entries(config.rooms)) if (typeof options !== "object" || options === null) throw new Error(`"rooms.${room}" must be options, e.g. { icon: mdi:sofa }`);
	}
}
/**
* The tile. Colours are mixed from `--accent` and `--alert`, which the element sets from its
* config, so the theme's card background stays the base of every tint.
*/
var bentoStyles = i$3`
  :host {
    display: block;
    /* fill the grid slot, so a tile is as tall as its neighbours in the row */
    height: 100%;
    color: var(--primary-text-color);
    --bento-base: var(--ha-card-background, var(--card-background-color));
    --bento-on-accent: var(--card-background-color, #1c1c1c);
  }

  .tile {
    position: relative;
    box-sizing: border-box;
    height: 100%;
    min-height: 99px;
    padding: 12px 14px;
    border-radius: var(--ha-card-border-radius, 18px);
    background: var(--bento-base);
    display: flex;
    flex-direction: column;
    -webkit-font-smoothing: antialiased;
    overflow: hidden;
  }

  .tile.active {
    background: color-mix(in srgb, var(--accent) 16%, var(--bento-base));
  }

  .tile.alert {
    background: color-mix(in srgb, var(--alert) 20%, var(--bento-base));
  }

  .main {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-rows: 1fr min-content min-content;
    grid-template-areas: 'v i' 'n n' 'd d';
    column-gap: 8px;
  }

  .actionable {
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    -webkit-user-select: none;
    user-select: none;
  }

  .actionable:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
    border-radius: 12px;
  }

  .value {
    grid-area: v;
    font-size: 30px;
    font-weight: 500;
    line-height: 1.1;
    letter-spacing: -1px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .detail.note {
    color: var(--alert);
  }

  .alert .value {
    color: color-mix(in srgb, var(--alert) 80%, var(--primary-text-color));
  }

  .icon {
    grid-area: i;
    align-self: start;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    --mdc-icon-size: 22px;
  }

  .active .icon {
    background: var(--accent);
    color: var(--bento-on-accent);
  }

  .alert .icon {
    background: var(--alert);
    color: var(--bento-on-accent);
  }

  .name {
    grid-area: n;
    margin-top: 4px;
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .detail {
    grid-area: d;
    font-size: 12px;
    color: var(--secondary-text-color);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  @media (prefers-reduced-motion: reduce) {
    * {
      animation: none !important;
    }
  }
`;
// src/bento-boiler.ts
/**
* The boiler as one bento tile: the output as the big value, why it runs (or does not) under it,
* and the tile filled in its accent up to the output, as a dimmer tile fills to its brightness.
*/
var BOILER_ICONS = {
	on: "mdi:fire",
	off: "mdi:fire-off",
	paused: "mdi:pause",
	locked_out: "mdi:lock",
	unavailable: "mdi:wifi-off"
};
var HeatingControllerBentoBoiler = class extends HeatingCard {
	static {
		this.styles = [bentoStyles, i$3`
      .tile.fill {
        background: linear-gradient(
          90deg,
          color-mix(in srgb, var(--accent) 26%, var(--bento-base)) 0 var(--fill),
          color-mix(in srgb, var(--accent) 7%, var(--bento-base)) var(--fill) 100%
        );
      }

      .active .icon ha-icon {
        transform-origin: 50% 85%;
        /* a few flickers, then still: an endless one keeps a wall tablet busy */
        animation: flicker 1.6s ease-in-out 8;
      }

      @keyframes flicker {
        0%,
        100% {
          transform: scale(1);
        }
        50% {
          transform: scale(1.1, 1.16);
        }
      }
    `];
	}
	setConfig(config) {
		super.setConfig(config);
		checkBentoConfig(config);
	}
	getCardSize() {
		return 2;
	}
	getGridOptions() {
		return {
			columns: 12,
			rows: "auto",
			min_columns: 6,
			min_rows: 2
		};
	}
	render() {
		if (this.hass === void 0) return A;
		const view = this._view;
		if (view === void 0) return b`<div class="tile alert" style="--alert: ${this._alertColor()}">
        <div class="main">
          <div class="value">Not found</div>
          <div class="name">Heating Controller</div>
          <div class="detail">Set the integration up first.</div>
        </div>
      </div>`;
		const text = boilerTile(view, this.config);
		const output = view.boiler.output;
		const fill = text.active && !text.alert && output !== void 0;
		const g = this.gesture("boiler", view.entities.boiler, boilerActions(this.config ?? {}));
		const a = g.interactive;
		const iconName = this.config?.icon ?? BOILER_ICONS[view.boiler.state] ?? "mdi:radiator";
		return b`<div
      class=${[
			"tile",
			text.alert ? "alert" : text.active ? "active" : "",
			fill ? "fill" : "",
			a ? "actionable" : ""
		].join(" ")}
      style="--accent: ${this._accent()}; --alert: ${this._alertColor()}; --fill: ${fill ? `${Math.max(0, Math.min(100, output)).toFixed(1)}%` : "0%"}"
      role=${a ? "button" : A}
      tabindex=${a ? 0 : A}
      @pointerdown=${a ? g.down : A}
      @pointermove=${a ? g.move : A}
      @pointercancel=${a ? g.cancel : A}
      @pointerleave=${a ? g.cancel : A}
      @click=${a ? g.click : A}
      @keydown=${a ? g.key : A}
      @contextmenu=${a ? g.menu : A}
    >
      <div class="main">
        <div class="value">${text.value}</div>
        <div class="icon"><ha-icon .icon=${iconName}></ha-icon></div>
        <div class="name">${text.name}</div>
        <div class="detail">${text.detail || "\xA0"}</div>
      </div>
    </div>`;
	}
	_accent() {
		return this.config?.accent ?? "rgb(var(--rgb-deep-orange-color, 255, 112, 67))";
	}
	_alertColor() {
		return this.config?.alert_color ?? "var(--error-color, #db4437)";
	}
};
// src/bento-rooms.ts
/**
* Every room as a bento tile, in a grid: its temperature, its status, and − target + along the
* bottom. A room is tinted in its own accent while the boiler serves it, and in the alert colour
* while it wants a human.
*
* As on the full card's stepper, a press changes the number at once and one
* `climate.set_temperature` goes to the thermostat once the presses stop.
*/
/** The target is sent this long after the last press. */
var STEPPER_DELAY_MS$1 = 2e3;
var HeatingControllerBentoRooms = class extends HeatingCard {
	constructor(..._args) {
		super(..._args);
		this._pending = /* @__PURE__ */ new Map();
	}
	static {
		this.styles = [bentoStyles, i$3`
      .grid {
        display: grid;
        grid-template-columns: repeat(var(--columns, 2), minmax(0, 1fr));
        gap: var(--bento-gap, 8px);
      }

      .stepper {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: 8px;
      }

      .stepper button {
        display: grid;
        place-items: center;
        width: 34px;
        height: 34px;
        padding: 0;
        border: none;
        border-radius: 50%;
        background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
        color: var(--primary-text-color);
        cursor: pointer;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
        --mdc-icon-size: 18px;
      }

      .active .stepper button {
        background: color-mix(in srgb, var(--accent) 22%, var(--bento-base));
      }

      .stepper button:disabled {
        opacity: 0.4;
        cursor: default;
      }

      .stepper button:not(:disabled):active {
        transform: scale(0.92);
      }

      .target {
        font-size: 14px;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        transition: color 0.2s;
      }

      .pending .target {
        color: var(--accent);
      }

      .empty {
        padding: 16px;
        color: var(--secondary-text-color);
      }
    `];
	}
	setConfig(config) {
		super.setConfig(config);
		checkBentoConfig(config);
	}
	disconnectedCallback() {
		super.disconnectedCallback();
		for (const [entityId, { value, timer }] of this._pending) {
			clearTimeout(timer);
			this.hass?.callService("climate", "set_temperature", { temperature: value }, { entity_id: entityId });
		}
		this._pending.clear();
	}
	getCardSize() {
		const rooms = this._view?.rooms.length ?? 0;
		return Math.max(1, Math.ceil(rooms / (this.config?.columns ?? 2)) * 3);
	}
	getGridOptions() {
		return {
			columns: 12,
			rows: "auto",
			min_columns: 6,
			min_rows: 2
		};
	}
	render() {
		if (this.hass === void 0) return A;
		const view = this._view;
		if (view === void 0 || view.rooms.length === 0) return b`<div class="tile empty">
        ${view === void 0 ? "Heating Controller not found." : "No rooms configured."}
      </div>`;
		return b`<div class="grid" style="--columns: ${this.config?.columns ?? 2}">
      ${orderRooms(this.config ?? {}, view.rooms).map((room) => this._tile(room))}
    </div>`;
	}
	_tile(room) {
		const options = roomOptions(this.config ?? {}, room);
		const text = roomTile(room, options);
		const accent = options.color ?? "var(--primary-color)";
		const alert = this.config?.alert_color ?? "var(--error-color, #db4437)";
		const g = room.thermostat === void 0 ? void 0 : this.gesture(`room:${room.id}`, room.thermostat, roomActions(this.config ?? {}));
		const a = g?.interactive === true;
		const pending = room.thermostat === void 0 ? void 0 : this._pending.get(room.thermostat);
		return b`<div
      class="tile ${text.alert ? "alert" : text.active ? "active" : ""} ${pending === void 0 ? "" : "pending"}"
      style="--accent: ${accent}; --alert: ${alert}"
    >
      <div
        class="main ${a ? "actionable" : ""}"
        role=${a ? "button" : A}
        tabindex=${a ? 0 : A}
        @pointerdown=${a ? g?.down : A}
        @pointermove=${a ? g?.move : A}
        @pointercancel=${a ? g?.cancel : A}
        @pointerleave=${a ? g?.cancel : A}
        @click=${a ? g?.click : A}
        @keydown=${a ? g?.key : A}
        @contextmenu=${a ? g?.menu : A}
      >
        <div class="value">${text.value}</div>
        <div class="icon"><ha-icon .icon=${options.icon ?? "mdi:radiator"}></ha-icon></div>
        <div class="name">${text.name}</div>
        <div class="detail ${text.note === true ? "note" : ""}">${text.detail || "\xA0"}</div>
      </div>
      ${this._stepper(room, text.name)}
    </div>`;
	}
	_stepper(room, name) {
		const entityId = room.thermostat;
		if (entityId === void 0) return A;
		const climate = this.hass.states[entityId];
		const current = climate?.attributes["temperature"];
		const numberOr = (value, fallback) => typeof value === "number" && Number.isFinite(value) ? value : fallback;
		const step = numberOr(climate?.attributes["target_temp_step"], .5);
		const min = numberOr(climate?.attributes["min_temp"], 5);
		const max = numberOr(climate?.attributes["max_temp"], 30);
		const known = typeof current === "number";
		const value = this._pending.get(entityId)?.value ?? (known ? current : void 0);
		const disabled = !known || climate?.state === "unavailable" || climate?.state === "off";
		const change = (direction) => {
			if (typeof current !== "number") return;
			const from = this._pending.get(entityId)?.value ?? current;
			const next = Math.min(max, Math.max(min, Math.round((from + direction * step) / step) * step));
			this.dispatchEvent(new CustomEvent("haptic", {
				detail: "light",
				bubbles: true,
				composed: true
			}));
			this._setPending(entityId, next);
		};
		return b`<div class="stepper">
      <button
        type="button"
        aria-label="Lower ${name}"
        ?disabled=${disabled || value !== void 0 && value <= min}
        @click=${() => change(-1)}
      >
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <span class="target">${value === void 0 ? "–" : `${formatNumber(value)}°`}</span>
      <button
        type="button"
        aria-label="Raise ${name}"
        ?disabled=${disabled || value !== void 0 && value >= max}
        @click=${() => change(1)}
      >
        <ha-icon icon="mdi:plus"></ha-icon>
      </button>
    </div>`;
	}
	_setPending(entityId, value) {
		const previous = this._pending.get(entityId);
		if (previous !== void 0) clearTimeout(previous.timer);
		const timer = setTimeout(() => {
			this._pending.delete(entityId);
			this.hass.callService("climate", "set_temperature", { temperature: value }, { entity_id: entityId }).finally(() => this.requestUpdate());
		}, STEPPER_DELAY_MS$1);
		this._pending.set(entityId, {
			value,
			timer
		});
		this.requestUpdate();
	}
};
// src/card.ts
/**
* The card: one controller, its reason, its load and output, its rooms, its problems, and the two
* controls the integration offers.
*
* It renders from the entity states only. Anything the entities do not carry is left out; the card
* never guesses and never throws because something is missing.
*/
/** At most this much extra padding above and below each room, in px. */
var MAX_ROOM_EXTRA = 8;
/** A tap on a plant problem opens Home Assistant's repairs, where the integration's issues are. */
var REPAIRS = {
	tap_action: {
		action: "navigate",
		navigation_path: "/config/repairs"
	},
	hold_action: { action: "none" },
	double_tap_action: { action: "none" }
};
/** A stepper sends its target this long after the last press, as Mushroom's climate card does. */
var STEPPER_DELAY_MS = 2e3;
var HeatingControllerCard = class extends HeatingCard {
	constructor(..._args) {
		super(..._args);
		this._roomExtra = 0;
		this._pending = /* @__PURE__ */ new Map();
		this._togglePause = () => {
			const view = this._view;
			if (view?.entities.pause === void 0) return;
			this.hass.callService("switch", view.boiler.paused ? "turn_off" : "turn_on", {}, { entity_id: view.entities.pause });
		};
		this._clearLockout = () => {
			const view = this._view;
			if (view?.entities.clearLockout === void 0) return;
			this.hass.callService("button", "press", {}, { entity_id: view.entities.clearLockout });
		};
	}
	static {
		this.styles = [baseStyles, i$3`
      ha-card {
        padding: 12px;
      }

      /*
       * Its rows are "auto": the content sets the height (rounded up to whole rows in updated()).
       * Filling 100% of the cell, as the fixed-size cards do, would keep the cell at its old
       * height and let a longer card run over the cards below it.
       */
      :host([layout='grid']),
      :host([layout='grid']) ha-card {
        height: auto;
      }

      .content {
        container-type: inline-size;
      }

      .head {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .head-main {
        flex: 1 1 auto;
        min-width: 0;
      }

      .title {
        font-size: 1rem;
        font-weight: 500;
        letter-spacing: 0.1px;
      }

      .subtitle {
        margin-top: 2px;
        font-size: 0.82rem;
        color: var(--secondary-text-color);
      }

      .head-end {
        flex: none;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
      }

      /* The decision sentence, right under the title: the first thing to read. */
      .reason-line {
        margin-top: 3px;
        font-size: 0.84rem;
        line-height: 1.3;
      }

      .section {
        margin-top: 10px;
      }

      .section-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
      }

      .section-title {
        font-size: 0.66rem;
        font-weight: 500;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--secondary-text-color);
      }

      .section-note {
        font-size: 0.72rem;
        color: var(--secondary-text-color);
      }

      .metric {
        display: flow-root;
      }

      .metric + .metric {
        margin-top: 10px;
      }

      .metric-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        margin-bottom: 7px;
      }

      .metric-label {
        font-size: 0.8rem;
        color: var(--secondary-text-color);
      }

      .metric-value {
        font-size: 0.95rem;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
      }

      .metric-value small {
        margin-left: 3px;
        font-size: 0.72rem;
        font-weight: 400;
        color: var(--secondary-text-color);
      }

      .output-stack {
        display: flex;
        height: 8px;
        overflow: hidden;
        border-radius: 4px;
        background: rgba(var(--rgb-grey-color, 158, 158, 158), 0.16);
      }

      .output-stack i {
        height: 100%;
      }

      /* The load shares the legend's line, pushed to its end. */
      /* Shrinks rather than wraps, so the line keeps its height whatever it says. */
      .output-legend .load {
        flex: 0 1 auto;
        min-width: 0;
        margin-left: auto;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font-variant-numeric: tabular-nums;
      }

      .output-legend .problem {
        display: inline-block;
        color: rgb(var(--rgb-red-color, 244, 67, 54));
        font-weight: 500;
      }

      .output-legend .problem svg {
        width: 12px;
        height: 12px;
        margin-right: 4px;
        vertical-align: -2px;
        fill: currentColor;
      }

      .output-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 12px;
        margin-top: 8px;
        font-size: 0.7rem;
        color: var(--secondary-text-color);
      }

      .output-legend span {
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }

      .output-legend b {
        font-weight: 500;
        color: var(--primary-text-color);
      }

      .swatch {
        width: 8px;
        height: 8px;
        border-radius: 2px;
        background: var(--d);
      }

      .rooms {
        display: flex;
        flex-direction: column;
      }

      .room {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
        /* --room-extra: the rest of the last grid row, spread over the rooms (see updated()). */
        padding: calc(3px + var(--room-extra, 0px)) 0;
      }

      .room + .room {
        border-top: 1px solid var(--divider-color);
      }

      .room-body {
        flex: 1 1 auto;
        min-width: 0;
      }

      .room-line {
        display: flex;
        align-items: baseline;
        gap: 8px;
        min-width: 0;
      }

      .room-name {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        font-size: 0.88rem;
        font-weight: 500;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .room-valve {
        flex: none;
        font-size: 0.8rem;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        color: var(--secondary-text-color);
      }

      .room-valve.open {
        color: rgb(var(--rgb-orange-color, 255, 152, 0));
      }

      /* The name stays truncated inside its actionable wrapper. */
      .room-line > .actionable {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
      }

      /* Mushroom's climate stepper, at 30 instead of 42 px, so it fits a room line. */
      .stepper {
        flex: none;
        display: flex;
        align-items: center;
        height: 30px;
        border-radius: var(--mush-control-border-radius, 12px);
        background: var(--secondary-background-color);
      }

      .stepper button {
        display: grid;
        place-items: center;
        width: 30px;
        height: 30px;
        padding: 0;
        border: 0;
        border-radius: var(--mush-control-border-radius, 12px);
        background: none;
        color: var(--primary-text-color);
        cursor: pointer;
      }

      .stepper button:disabled {
        opacity: 0.38;
        cursor: default;
      }

      .stepper button:not(:disabled):hover {
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
      }

      .stepper svg {
        width: 16px;
        height: 16px;
        fill: currentColor;
      }

      .stepper-value {
        min-width: 34px;
        text-align: center;
        font-size: 0.84rem;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
      }

      .stepper.pending .stepper-value {
        color: rgb(var(--rgb-primary-color, 3, 169, 244));
      }

      .room-sub {
        display: flex;
        align-items: baseline;
        gap: 8px;
        min-width: 0;
        font-size: 0.76rem;
        color: var(--secondary-text-color);
      }

      .room-status {
        flex: none;
        color: rgb(var(--c));
      }

      .room-temps {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font-variant-numeric: tabular-nums;
      }

      /* Always at the right edge, under the valve, whatever the line holds before it. */
      .room-humidity {
        flex: none;
        margin-left: auto;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        font-variant-numeric: tabular-nums;
      }

      .room-humidity svg {
        width: 11px;
        height: 11px;
        fill: currentColor;
        opacity: 0.7;
      }

      .room-tag {
        flex: none;
        padding: 1px 5px;
        border-radius: 4px;
        background: rgba(var(--rgb-purple-color, 156, 39, 176), 0.14);
        color: rgb(var(--rgb-purple-color, 156, 39, 176));
        font-size: 0.62rem;
        font-weight: 500;
      }

      /* On a wide card the room rows become two columns of quiet tiles. */
      @container (min-width: 560px) {
        .rooms {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px 12px;
        }

        .room {
          padding: 8px;
          border-radius: var(--mush-control-border-radius, 12px);
          background: var(--secondary-background-color);
        }

        .room + .room {
          border-top: 0;
        }
      }

      .controls {
        display: flex;
        gap: 8px;
        margin-top: 8px;
      }

      .btn {
        flex: 1 1 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        height: 32px;
        padding: 0 12px;
        border: 0;
        border-radius: var(--mush-control-border-radius, 12px);
        background: var(--secondary-background-color);
        color: var(--primary-text-color);
        font: 500 0.84rem/1 inherit;
        cursor: pointer;
        transition: background 0.15s ease;
      }

      .btn svg {
        width: 18px;
        height: 18px;
        fill: currentColor;
      }

      .btn:hover {
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
      }

      .btn.is-on {
        background: rgba(var(--rgb-orange-color, 255, 152, 0), 0.18);
        color: rgb(var(--rgb-orange-color, 255, 152, 0));
      }

      .btn:disabled {
        opacity: 0.38;
        cursor: default;
        background: var(--secondary-background-color);
      }

      .meta {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 14px;
        margin-top: 8px;
        padding-top: 7px;
        border-top: 1px solid var(--divider-color);
        font-size: 0.7rem;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }

      .meta span {
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }

      .meta svg {
        width: 13px;
        height: 13px;
        fill: currentColor;
        opacity: 0.85;
      }
    `];
	}
	getCardSize() {
		return 4 + (this._view?.rooms.length ?? 0);
	}
	/** The controller, the room controls, and what a tap on the boiler and on a room does. */
	static getConfigForm() {
		return configForm([
			{
				name: "room_controls",
				selector: { boolean: {} }
			},
			actionsSchema("Interactions", ""),
			actionsSchema("Room interactions", "room_")
		]);
	}
	getGridOptions() {
		return {
			columns: 6,
			rows: "auto",
			min_columns: 3,
			min_rows: 2
		};
	}
	/**
	* Round the card's height up to whole rows of the sections grid (56 px rows, 8 px gaps), so its
	* edge lines up with the cards next to it however many rooms and problems it shows.
	*/
	updated(changed) {
		if (changed.has("layout")) this._observed = void 0;
		const card = this.shadowRoot?.querySelector("ha-card");
		const content = card?.querySelector(".content");
		if (card === null || card === void 0 || content === null || content === void 0) return;
		if (typeof ResizeObserver === "undefined" || content === this._observed) return;
		this._observed = content;
		this._resize?.disconnect();
		this._resize = new ResizeObserver(() => {
			if (this.layout !== "grid") {
				card.style.removeProperty("min-height");
				card.style.removeProperty("--room-extra");
				this._roomExtra = 0;
				return;
			}
			const style = getComputedStyle(card);
			const frame = [
				style.paddingTop,
				style.paddingBottom,
				style.borderTopWidth,
				style.borderBottomWidth
			].reduce((sum, value) => sum + (Number.parseFloat(value) || 0), 0);
			const rooms = content.querySelectorAll(".room").length;
			const natural = content.getBoundingClientRect().height - 2 * rooms * this._roomExtra;
			const height = rowsFor(natural + frame) * 64 - 8;
			const slack = height - natural - frame;
			const extra = rooms === 0 ? 0 : Math.min(MAX_ROOM_EXTRA, Math.floor(slack / rooms) / 2);
			if (extra !== this._roomExtra) {
				this._roomExtra = extra;
				card.style.setProperty("--room-extra", `${extra}px`);
			}
			card.style.minHeight = `${height}px`;
		});
		this._resize.observe(content);
	}
	disconnectedCallback() {
		super.disconnectedCallback();
		this._resize?.disconnect();
		this._resize = void 0;
		this._observed = void 0;
		for (const [entityId, { value, timer }] of this._pending) {
			clearTimeout(timer);
			this.hass.callService("climate", "set_temperature", { temperature: value }, { entity_id: entityId });
		}
		this._pending.clear();
	}
	render() {
		if (this.hass === void 0) return A;
		const view = this._view;
		if (view === void 0) return b`<ha-card>
        ${emptyBlock("alert", "amber", "Heating Controller not found", "Set the integration up, or point this card at a controller in its settings.")}
      </ha-card>`;
		return b`<ha-card>
      <div class="content">
        ${this._head(view)} ${this._boiler(view)} ${this._rooms(view)} ${this._controls(view)}
        ${this._meta(view)}
      </div>
    </ha-card>`;
	}
	_head(view) {
		const boiler = view.boiler;
		const state = BOILER_STATE[boiler.state] ?? BOILER_STATE["unavailable"];
		const showOutput = boiler.heating && boiler.output !== void 0;
		const reason = boiler.reason;
		const tone = reason === void 0 ? "grey" : REASON_COLORS[reason.code] ?? "grey";
		const gesture = this.gesture("boiler", view.entities.boiler, boilerActions(this.config ?? {}));
		const actionable = view.entities.boiler !== void 0 && gesture.interactive;
		return b`<div
      class="head ${actionable ? "actionable" : ""}"
      role=${actionable ? "button" : A}
      tabindex=${actionable ? 0 : A}
      @pointerdown=${actionable ? gesture.down : A}
      @pointermove=${actionable ? gesture.move : A}
      @pointercancel=${actionable ? gesture.cancel : A}
      @pointerleave=${actionable ? gesture.cancel : A}
      @click=${actionable ? gesture.click : A}
      @keydown=${actionable ? gesture.key : A}
      @contextmenu=${actionable ? gesture.menu : A}
    >
      ${shape(state?.icon ?? "radiator-off", state?.color ?? "grey")}
      <div class="head-main">
        <div class="title">${view.title}</div>
        ${reason === void 0 ? b`<div class="subtitle">${boiler.label}</div>` : b`<div class="reason-line">
                <span class="dot" style="--c: ${color(tone)}"></span>${reason.message}
              </div>`}
      </div>
      <div class="head-end">
        ${showOutput ? b`<span class="hero"
                ><b>${formatNumber(boiler.output, 0)}</b><small>%</small></span
              >` : b`<span class="chip" style="--c: ${color(state?.color ?? "grey")}"
                >${icon(state?.icon ?? "radiator-off")}${boiler.label}</span
              >`}
      </div>
    </div>`;
	}
	/**
	* The output on the boiler's 0–100 % scale, empty while it is off, and the load as a line of
	* text with the threshold that matters next. The load has no natural maximum, so a bar of it
	* would read like a percentage it is not.
	*/
	_boiler(view) {
		return b`<div class="section">${this._output(view)}</div>`;
	}
	/**
	* The end of the legend line: the load with its next threshold, or, while the plant has a
	* problem (boiler, outdoor sensor, lockout), that problem in red. Room problems show in their
	* room. Either way it is one line, so a problem never changes the card's height.
	*/
	_status(view) {
		const plant = view.problems.filter((problem) => problem.room === void 0);
		const first = plant[0];
		if (first === void 0) {
			const line = loadLine(view);
			return line === void 0 ? A : b`<span class="load">${line}</span>`;
		}
		const more = plant.length > 1 ? ` +${plant.length - 1}` : "";
		const gesture = this.gesture("problems", void 0, REPAIRS);
		return b`<span
      class="load problem actionable"
      role="button"
      tabindex="0"
      title=${plant.map((problem) => problem.title).join("\n")}
      @pointerdown=${gesture.down}
      @pointermove=${gesture.move}
      @pointercancel=${gesture.cancel}
      @pointerleave=${gesture.cancel}
      @click=${gesture.click}
      @keydown=${gesture.key}
      @contextmenu=${gesture.menu}
      >${icon("alert-circle")}${first.title}${more}</span
    >`;
	}
	/** The value itself stands large in the head; here only the bar and what it is made of. */
	_output(view) {
		const { output, base, proportional, integral, heating } = view.boiler;
		const line = this._status(view);
		if (output === void 0) return b`<div class="metric">
        <div class="output-stack"></div>
        ${line === A ? A : b`<div class="output-legend">${line}</div>`}
      </div>`;
		const value = heating ? output : 0;
		const terms = heating && base !== void 0 && proportional !== void 0 && integral !== void 0;
		/**
		* A term can be negative: a room above its target pulls the proportional term down, and the
		* integral decays through zero. The bar stacks what adds to the output, and the legend
		* carries the sign. Its track is the 0–100 % scale the boiler is driven on, so the coloured
		* part ends where the terms add up and the rest shows what stays unused.
		*/
		return b`<div class="metric">
      <div class="output-stack" title="Output ${formatNumber(value, 0)} %">
        ${terms ? b`<i
                  style="flex: 0 0 ${Math.max(0, base)}%; background: rgb(${color("primary")})"
                ></i>
                <i
                  style="flex: 0 0 ${Math.max(0, proportional)}%; background: rgb(${color("teal")})"
                ></i>
                <i
                  style="flex: 0 0 ${Math.max(0, integral)}%; background: rgb(${color("purple")})"
                ></i>` : b`<i style="flex: 0 0 ${value}%; background: rgb(${color("primary")})"></i>`}
      </div>
      <div class="output-legend">
        ${terms ? b`<span
                  ><i class="swatch" style="--d: rgb(${color("primary")})"></i>Base
                  <b>${formatNumber(base)}</b></span
                >
                <span
                  ><i class="swatch" style="--d: rgb(${color("teal")})"></i>P
                  <b>${proportional > 0 ? "+" : ""}${formatNumber(proportional)}</b></span
                >
                <span
                  ><i class="swatch" style="--d: rgb(${color("purple")})"></i>I
                  <b>${integral > 0 ? "+" : ""}${formatNumber(integral)}</b></span
                >` : A}
        ${line}
      </div>
    </div>`;
	}
	_rooms(view) {
		return b`<div class="section">
      ${view.rooms.length === 0 ? this._noRooms() : b`<div class="rooms">${view.rooms.map((room) => this._room(room))}</div>`}
    </div>`;
	}
	_noRooms() {
		return emptyBlock("radiator-off", "grey", "No rooms configured", "Add rooms in the integration.");
	}
	_room(room) {
		const status = ROOM_STATUS[room.status ?? ""] ?? {
			icon: "help-circle",
			color: "grey"
		};
		const simple = room.status === "window_open" || room.status === "thermostat_off";
		const stepper = this.config?.room_controls === true ? this._stepper(room) : A;
		const temps = this._temperatures(room, simple || stepper !== A);
		const errorK = !simple && room.errorK !== void 0 && room.errorK > 0 && (room.status === "served" || room.status === "waiting_for_valve" || room.status === "blocked") ? `${formatNumber(room.errorK)} K` : "";
		const valve = this._valve(room);
		const details = [
			temps,
			errorK,
			room.share === void 0 || room.share === 0 ? "" : `${formatNumber(room.share)} m²·K`
		].filter((part) => part !== "").join(" · ");
		const gesture = room.thermostat === void 0 ? void 0 : this.gesture(`room:${room.id}`, room.thermostat, roomActions(this.config ?? {}));
		const actionable = gesture?.interactive === true ? gesture : void 0;
		const bind = (content, focusable) => actionable === void 0 ? b`${content}` : b`<span
            class="actionable"
            role="button"
            tabindex=${focusable ? 0 : -1}
            title=${room.name}
            @pointerdown=${actionable.down}
            @pointermove=${actionable.move}
            @pointercancel=${actionable.cancel}
            @pointerleave=${actionable.cancel}
            @click=${actionable.click}
            @keydown=${actionable.key}
            @contextmenu=${actionable.menu}
            >${content}</span
          >`;
		return b`<div class="room">
      ${bind(shape(status.icon, status.color, true), false)}
      <div class="room-body">
        <div class="room-line">
          ${bind(b`<span class="room-name">${room.name}</span>`, true)}
          ${valve === "" ? A : b`<span class="room-valve ${this._valveOpen(room) ? "open" : ""}">${valve}</span>`}
        </div>
        <div class="room-sub">
          <span class="room-status" style="--c: ${color(status.color)}">${room.label}</span>
          ${details === "" ? A : b`<span class="room-temps">${details}</span>`}
          ${room.overheating ? b`<span class="room-tag">Overheating</span>` : A}
          ${room.humidity === void 0 ? A : b`<span class="room-humidity" title="Humidity"
                  >${icon("water")}${formatNumber(room.humidity, 0)} %</span
                >`}
        </div>
      </div>
      ${stepper}
    </div>`;
	}
	_stepper(room) {
		const entityId = room.thermostat;
		const climate = entityId === void 0 ? void 0 : this.hass.states[entityId];
		const current = climate?.attributes["temperature"];
		if (entityId === void 0) return A;
		if (climate === void 0 || typeof current !== "number") return b`<div class="stepper" aria-disabled="true">
        <button type="button" aria-label="Lower ${room.name}" disabled>${icon("minus")}</button>
        <span class="stepper-value">–</span>
        <button type="button" aria-label="Raise ${room.name}" disabled>${icon("plus")}</button>
      </div>`;
		const numberOr = (value, fallback) => typeof value === "number" && Number.isFinite(value) ? value : fallback;
		const step = numberOr(climate.attributes["target_temp_step"], .5);
		const min = numberOr(climate.attributes["min_temp"], 5);
		const max = numberOr(climate.attributes["max_temp"], 30);
		const pending = this._pending.get(entityId);
		const value = pending?.value ?? current;
		const disabled = climate.state === "unavailable" || climate.state === "off";
		const change = (direction) => {
			const from = this._pending.get(entityId)?.value ?? current;
			const next = Math.min(max, Math.max(min, Math.round((from + direction * step) / step) * step));
			this._setPending(entityId, next);
		};
		return b`<div class="stepper ${pending === void 0 ? "" : "pending"}">
      <button
        type="button"
        aria-label="Lower ${room.name}"
        ?disabled=${disabled || value <= min}
        @click=${() => change(-1)}
      >
        ${icon("minus")}
      </button>
      <span class="stepper-value">${formatNumber(value, step < 1 ? 1 : 0)}</span>
      <button
        type="button"
        aria-label="Raise ${room.name}"
        ?disabled=${disabled || value >= max}
        @click=${() => change(1)}
      >
        ${icon("plus")}
      </button>
    </div>`;
	}
	_setPending(entityId, value) {
		const previous = this._pending.get(entityId);
		if (previous !== void 0) clearTimeout(previous.timer);
		const timer = setTimeout(() => {
			this._pending.delete(entityId);
			this.hass.callService("climate", "set_temperature", { temperature: value }, { entity_id: entityId }).finally(() => this.requestUpdate());
		}, STEPPER_DELAY_MS);
		this._pending.set(entityId, {
			value,
			timer
		});
		this.requestUpdate();
	}
	_temperatures(room, simple) {
		if (room.current === void 0) return "";
		const current = `${formatNumber(room.current)} °C`;
		if (simple || room.target === void 0) return current;
		return `${formatNumber(room.current)} → ${formatNumber(room.target)} °C`;
	}
	_valveOpen(room) {
		return room.valvePosition !== void 0 ? room.valvePosition > 0 : room.valveOpen;
	}
	_valve(room) {
		if (room.valvePosition !== void 0) return `${Math.round(room.valvePosition)} %`;
		if (!room.valveKnown) return "";
		return room.valveOpen ? "Open" : "Closed";
	}
	_controls(view) {
		const entities = view.entities;
		const paused = view.boiler.paused;
		const canClear = view.boiler.state === "locked_out" && entities.clearLockout !== void 0;
		return b`<div class="controls">
      <button
        type="button"
        class="btn ${paused ? "is-on" : ""}"
        ?disabled=${entities.pause === void 0}
        @click=${this._togglePause}
      >
        ${icon(paused ? "play-circle" : "pause")}${paused ? "Resume" : "Pause"}
      </button>
      <button type="button" class="btn" ?disabled=${!canClear} @click=${this._clearLockout}>
        ${icon("lock-open")}Clear lockout
      </button>
    </div>`;
	}
	_meta(view) {
		const { runMinutes, starts } = view.boiler;
		if (runMinutes === void 0 && starts === void 0) return A;
		return b`<div class="meta">
      ${runMinutes === void 0 ? A : b`<span>${icon("clock-outline")}Run time ${formatMinutes(runMinutes)}</span>`}
      ${starts === void 0 ? A : b`<span>${icon("sync")}${starts} starts/h</span>`}
    </div>`;
	}
};
// src/rooms.ts
/**
* A compact per-room list: which room is doing what, one line each.
*
* The dot carries the room's status colour, the right side the number that matters — how far the
* room is below its target while it needs heat — or the status itself when no number applies.
*/
var NEEDS_HEAT = /* @__PURE__ */ new Set([
	"served",
	"waiting_for_valve",
	"blocked"
]);
var HeatingControllerRooms = class extends HeatingCard {
	static {
		this.styles = [baseStyles, i$3`
      ha-card {
        padding: 10px 12px;
      }

      .rows {
        display: flex;
        flex-direction: column;
      }

      .row {
        display: flex;
        align-items: baseline;
        gap: 6px;
        min-width: 0;
        padding: 3px 0;
        font-size: 0.8rem;
      }

      .row .dot {
        margin-right: 0;
      }

      .name {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .value {
        flex: none;
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }
    `];
	}
	/** The controller and what a tap on a room does. */
	static getConfigForm() {
		return configForm([actionsSchema("Room interactions", "room_")]);
	}
	getCardSize() {
		return Math.max(1, Math.ceil((this._view?.rooms.length ?? 0) / 2));
	}
	getGridOptions() {
		const rooms = this._view?.rooms.length ?? 0;
		const rows = rooms === 0 ? 2 : rowsFor(24 + rooms * 24);
		return {
			columns: 6,
			rows,
			min_columns: 3,
			min_rows: rows
		};
	}
	render() {
		if (this.hass === void 0) return A;
		const view = this._view;
		if (view === void 0) return b`<ha-card>
        ${emptyBlock("alert", "amber", "Heating Controller not found", "Set the integration up, or point this card at a controller in its settings.")}
      </ha-card>`;
		return b`<ha-card>
      ${view.rooms.length === 0 ? emptyBlock("radiator-off", "grey", "No rooms configured", "Add rooms in the integration.") : b`<div class="rows">${view.rooms.map((room) => this._row(room))}</div>`}
    </ha-card>`;
	}
	_row(room) {
		const status = ROOM_STATUS[room.status ?? ""] ?? {
			icon: "help-circle",
			color: "grey"
		};
		const value = valueOf(room);
		const g = room.thermostat === void 0 ? void 0 : this.gesture(`room:${room.id}`, room.thermostat, roomActions(this.config ?? {}));
		const a = g?.interactive === true;
		return b`<div
      class="row ${a ? "actionable" : ""}"
      role=${a ? "button" : A}
      tabindex=${a ? 0 : A}
      @pointerdown=${a ? g?.down : A}
      @pointermove=${a ? g?.move : A}
      @pointercancel=${a ? g?.cancel : A}
      @pointerleave=${a ? g?.cancel : A}
      @click=${a ? g?.click : A}
      @keydown=${a ? g?.key : A}
      @contextmenu=${a ? g?.menu : A}
    >
      <span class="dot" style="--c: ${color(status.color)}"></span>
      <span class="name">${room.name}</span>
      ${value === "" ? A : b`<span class="value">${value}</span>`}
    </div>`;
	}
};
/** The number that matters for a room, or its status when no number applies. */
function valueOf(room) {
	if (room.overheating) return "Overheating";
	if (NEEDS_HEAT.has(room.status ?? "") && room.errorK !== void 0 && room.errorK > 0) return `${formatNumber(room.errorK)} K`;
	return room.label;
}
// src/tile.ts
/**
* The one-line tile: for a dashboard overview next to the light and switch cards.
*
* It carries the boiler's state, how hard it runs, and a single line that says what is going on.
* The full reason does not fit at this width and belongs on the big card.
*/
var HeatingControllerTile = class extends HeatingCard {
	static {
		this.styles = [baseStyles, i$3`
      /* Mushroom's 36 px icon, 9 px above and below and the 1 px border fill one 56 px row. */
      ha-card {
        padding: 9px 12px;
      }

      .shape {
        width: var(--mush-icon-size, 36px);
        height: var(--mush-icon-size, 36px);
      }

      .head {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .main {
        flex: 1 1 auto;
        min-width: 0;
        /* Two lines of text no taller than the icon. */
        line-height: 1.25;
      }

      .title {
        overflow: hidden;
        font-size: 0.88rem;
        font-weight: 500;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      .line {
        display: flex;
        align-items: baseline;
        gap: 6px;
        min-width: 0;
        margin-top: 2px;
        font-size: 0.76rem;
        color: var(--secondary-text-color);
        white-space: nowrap;
      }

      .line .dot {
        margin-right: 0;
      }

      .text {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .end {
        flex: none;
        white-space: nowrap;
      }

      .state {
        font-size: 0.76rem;
        font-weight: 500;
        color: rgb(var(--c));
      }
    `];
	}
	getCardSize() {
		return 1;
	}
	getGridOptions() {
		return {
			columns: 6,
			rows: 1,
			min_columns: 3,
			min_rows: 1
		};
	}
	render() {
		if (this.hass === void 0) return A;
		const view = this._view;
		if (view === void 0) return b`<ha-card>
        ${emptyBlock("alert", "amber", "Heating Controller not found", "Set the integration up, or point this card at a controller in its settings.")}
      </ha-card>`;
		const boiler = view.boiler;
		const state = BOILER_STATE[boiler.state] ?? BOILER_STATE["unavailable"];
		const problem = view.problems[0];
		const summary = problem === void 0 ? roomsSummary(view) : {
			text: `${problem.title}${view.problems.length > 1 ? ` +${view.problems.length - 1}` : ""}`,
			tone: "red"
		};
		const g = this.gesture("boiler", view.entities.boiler, boilerActions(this.config ?? {}));
		const a = view.entities.boiler !== void 0 && g.interactive;
		return b`<ha-card
      class="${a ? "actionable" : ""}"
      role=${a ? "button" : A}
      tabindex=${a ? 0 : A}
      @pointerdown=${a ? g.down : A}
      @pointermove=${a ? g.move : A}
      @pointercancel=${a ? g.cancel : A}
      @pointerleave=${a ? g.cancel : A}
      @click=${a ? g.click : A}
      @keydown=${a ? g.key : A}
      @contextmenu=${a ? g.menu : A}
    >
      <div class="head">
        ${shape(state?.icon ?? "radiator-off", state?.color ?? "grey", true)}
        <div class="main">
          <div class="title">${view.title}</div>
          <div class="line" style="--c: ${color(summary.tone)}">
            <span class="dot"></span><span class="text">${summary.text}</span>
          </div>
        </div>
        <div class="end">
          ${boiler.heating && boiler.output !== void 0 ? b`<span class="hero"
                  ><b>${formatNumber(boiler.output, 0)}</b><small>%</small></span
                >` : b`<span class="state" style="--c: ${color(state?.color ?? "grey")}"
                  >${boiler.label}</span
                >`}
        </div>
      </div>
    </ha-card>`;
	}
};
// src/index.ts
var CARDS = [
	{
		tag: "heating-controller-card",
		element: HeatingControllerCard,
		name: "Heating Controller",
		description: "What the heating is doing and why: boiler state with its reason, load, output, rooms and problems."
	},
	{
		tag: "heating-controller-tile",
		element: HeatingControllerTile,
		name: "Heating Controller Tile",
		description: "One line: the state, the output and what is going on. For a dashboard overview."
	},
	{
		tag: "heating-controller-rooms",
		element: HeatingControllerRooms,
		name: "Heating Controller Rooms",
		description: "One line per room, with the gap it is missing or its status."
	},
	{
		tag: "heating-controller-boiler",
		element: HeatingControllerBoiler,
		name: "Heating Controller Boiler",
		description: "The boiler alone: why it runs, the load against its thresholds and the output."
	},
	{
		tag: "heating-controller-bento-boiler",
		element: HeatingControllerBentoBoiler,
		name: "Heating Controller Bento Boiler",
		description: "The boiler as one bento tile: the output, why it runs, filled to the output."
	},
	{
		tag: "heating-controller-bento-rooms",
		element: HeatingControllerBentoRooms,
		name: "Heating Controller Bento Rooms",
		description: "Every room as a bento tile with its temperature, status and a target stepper."
	}
];
for (const card of CARDS) if (customElements.get(card.tag) === void 0) customElements.define(card.tag, card.element);
window.customCards = window.customCards ?? [];
for (const card of CARDS) if (!window.customCards.some((entry) => entry.type === card.tag)) window.customCards.push({
	type: card.tag,
	name: card.name,
	description: card.description,
	preview: true
});
