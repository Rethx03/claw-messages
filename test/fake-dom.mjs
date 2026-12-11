/**
 * 最小 DOM 替身：只实现渲染器真正用到的那几个 API。
 * 目的是在没有 jsdom 的情况下验证「每种 kind 都能渲染、动作能抛出来」，
 * 样式和像素级效果仍然由原型页和浏览器截图负责。
 */

/** @param {string} tag @param {any} doc */
function makeNode(tag, doc) {
  const node = {
    tagName: String(tag).toUpperCase(),
    ownerDocument: doc,
    style: {},
    hidden: false,
    type: "",
    src: "",
    alt: "",
    href: "",
    /** @type {any} */
    parentNode: null,
    /** @type {Record<string, string>} */
    attributes: {},
    /** @type {any[]} */
    children: [],
    /** @type {Record<string, Function[]>} */
    handlers: {},
    _text: "",
    _html: "",
    _cls: "",

    get className() {
      return this._cls;
    },
    set className(v) {
      this._cls = String(v);
    },

    get textContent() {
      if (this.children.length) return this.children.map((c) => c.textContent).join("");
      return this._text;
    },
    set textContent(v) {
      for (const c of this.children) if (c.parentNode === this) c.parentNode = null;
      this.children = [];
      this._text = String(v);
      this._html = "";
    },

    get innerHTML() {
      return this._html;
    },
    set innerHTML(v) {
      for (const c of this.children) if (c.parentNode === this) c.parentNode = null;
      this.children = [];
      this._text = "";
      this._html = String(v);
    },

    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    },
    replaceChild(next, old) {
      const i = this.children.indexOf(old);
      if (i === -1) return null;
      if (old.parentNode === this) old.parentNode = null;
      next.parentNode = this;
      this.children[i] = next;
      return old;
    },
    removeChild(child) {
      const i = this.children.indexOf(child);
      if (i === -1) return null;
      this.children.splice(i, 1);
      if (child.parentNode === this) child.parentNode = null;
      return child;
    },
    setAttribute(k, v) {
      this.attributes[k] = String(v);
    },
    getAttribute(k) {
      return k in this.attributes ? this.attributes[k] : null;
    },
    hasAttribute(k) {
      return k in this.attributes;
    },
    removeAttribute(k) {
      delete this.attributes[k];
    },
    addEventListener(type, fn) {
      (this.handlers[type] = this.handlers[type] || []).push(fn);
    },
  };

  node.classList = {
    add(...names) {
      const set = new Set(node._cls.split(/\s+/).filter(Boolean));
      for (const n of names) set.add(n);
      node._cls = [...set].join(" ");
    },
    remove(...names) {
      const set = new Set(node._cls.split(/\s+/).filter(Boolean));
      for (const n of names) set.delete(n);
      node._cls = [...set].join(" ");
    },
    contains(n) {
      return node._cls.split(/\s+/).filter(Boolean).includes(n);
    },
  };

  return node;
}

export function createDocument() {
  const doc = {
    /** @param {string} tag */
    createElement(tag) {
      return makeNode(tag, doc);
    },
    /** @param {string} text */
    createTextNode(text) {
      return { nodeType: 3, textContent: String(text), children: [] };
    },
  };
  return doc;
}

/** 造一个挂好 document 的容器节点。 */
export function createContainer() {
  const doc = createDocument();
  return doc.createElement("div");
}

/** 深度遍历，按类名收集节点。 */
export function findAll(node, cls, out = []) {
  if (node && node.className && String(node.className).split(/\s+/).includes(cls)) out.push(node);
  for (const child of (node && node.children) || []) findAll(child, cls, out);
  return out;
}

/** 触发某个节点上注册的事件。 */
export function fire(node, type, event = { preventDefault() {} }) {
  for (const fn of node.handlers[type] || []) fn(event);
}
