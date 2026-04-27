class SpinnerController {
  constructor() {
    this.instances = new Map();
  }

  register(target, options = {}) {
    const element = this.resolveElement(target);
    if (!element) throw new Error("Spinner: alvo não encontrado.");

    if (this.instances.has(element)) {
      return this.instances.get(element);
    }

    if (!element.classList.contains("loading-slot")) {
      element.classList.add("loading-slot");
    }

    const overlay = document.createElement("div");
    overlay.className = "spinner-overlay";
    overlay.hidden = true;

    const spinner = document.createElement("div");
    spinner.className = "spinner";
    spinner.setAttribute("aria-hidden", "true");

    const label = document.createElement("p");
    label.className = "spinner-label";
    label.textContent = options.text || "Carregando...";

    overlay.append(spinner, label);
    element.appendChild(overlay);

    const instance = { element, overlay, label, pendingCount: 0 };
    this.instances.set(element, instance);
    return instance;
  }

  show(target, text) {
    const instance = this.ensure(target);
    instance.pendingCount += 1;
    if (text) instance.label.textContent = text;
    instance.element.classList.add("is-loading");
    instance.overlay.hidden = false;
  }

  hide(target) {
    const instance = this.ensure(target);
    instance.pendingCount = Math.max(0, instance.pendingCount - 1);
    if (instance.pendingCount > 0) return;
    instance.element.classList.remove("is-loading");
    instance.overlay.hidden = true;
  }

  async wrap(target, fn, text) {
    this.show(target, text);
    try {
      return await fn();
    } finally {
      this.hide(target);
    }
  }

  ensure(target) {
    const element = this.resolveElement(target);
    return this.instances.get(element) || this.register(element);
  }

  resolveElement(target) {
    if (target instanceof Element) return target;
    if (typeof target === "string") return document.querySelector(target);
    return null;
  }
}

export const spinnerController = new SpinnerController();
