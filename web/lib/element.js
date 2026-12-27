// On the server (Astro, SvelteKit, Nuxt), HTMLElement does not exist: the module still has to import.
const Base = globalThis.HTMLElement ?? class {};

/** An element whose attributes are also properties, and which redraws when one of them changes. */
export class DiodeElement extends Base {
  static props = {};

  static get observedAttributes() {
    return Object.keys(this.props);
  }

  static define(tag) {
    for (const [name, type] of Object.entries(this.props)) {
      Object.defineProperty(this.prototype, name, {
        configurable: true,
        enumerable: true,
        get() {
          if (type === Boolean) return this.hasAttribute(name);
          const raw = this.getAttribute(name);
          return type === Number ? Number(raw ?? 0) : (raw ?? "");
        },
        set(value) {
          if (type === Boolean) this.toggleAttribute(name, Boolean(value));
          else if (value == null) this.removeAttribute(name);
          else this.setAttribute(name, value);
        },
      });
    }
    if (globalThis.customElements && !customElements.get(tag)) customElements.define(tag, this);
  }

  connectedCallback() {
    // A framework may have set a property before the element was defined: it would hide the accessor.
    for (const name of Object.keys(this.constructor.props)) {
      if (Object.hasOwn(this, name)) {
        const value = this[name];
        delete this[name];
        this[name] = value;
      }
    }
    this.draw();
  }

  attributeChangedCallback(_name, before, after) {
    if (this.isConnected && before !== after) this.draw();
  }

  describe(label) {
    this.setAttribute("role", "img");
    this.setAttribute("aria-label", label);
  }

  draw() {}
}
