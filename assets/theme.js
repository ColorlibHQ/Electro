/* Electro theme scripts — one ES module, custom elements, no dependencies. */

const theme = window.Electro ?? {};
const routes = theme.routes ?? {};
const strings = theme.strings ?? {};

/* Utilities ------------------------------------------------------------- */

const parseHTML = (html) => new DOMParser().parseFromString(html, 'text/html');

const fetchHTML = async (url, options) => parseHTML(await (await fetch(url, options)).text());

const fetchConfig = (body) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  body: JSON.stringify(body),
});

const publish = (name, detail) => document.dispatchEvent(new CustomEvent(name, { detail }));

const define = (name, element) => {
  if (!customElements.get(name)) customElements.define(name, element);
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* Shopify standard events ----------------------------------------------- */

// Tells apps and shopping agents what happens in the store, in the format Shopify
// publishes. Loaded separately so the theme works the same if it is unavailable.
let events = null;

import('https://cdn.shopify.com/storefront/standard-events.js')
  .then((library) => {
    events = library;
    define('s-view-event', library.createViewEventElement());
    document.dispatchEvent(
      new library.PageViewEvent({
        page: { template: theme.template ?? '', title: document.title, url: window.location.href },
      })
    );
  })
  .catch(() => {});

// Announces a cart change, runs it, then reports how it ended. `operation` resolves
// with { problem } when Shopify refuses the change and throws when the request fails.
async function withCartEvent(target, detail, operation) {
  if (!events) return operation();

  const { CartLinesUpdateEvent, CartErrorEvent } = events;
  const deferred = CartLinesUpdateEvent.createPromise();
  deferred.promise.catch(() => {});
  target.dispatchEvent(new CartLinesUpdateEvent({ ...detail, promise: deferred.promise }));

  try {
    const result = await operation();
    const cart = await (await fetch(`${routes.cart}.js`)).json();
    deferred.resolve({
      cart: CartLinesUpdateEvent.createCartFromAjaxResponse(cart),
      ...(result?.problem ? { userErrors: [{ message: result.problem, code: 'INVALID' }] } : {}),
    });
    return result;
  } catch (error) {
    target.dispatchEvent(new CartErrorEvent({ error: error.message, code: 'SERVICE_UNAVAILABLE' }));
    deferred.reject(error);
    throw error;
  }
}

/* Dialogs --------------------------------------------------------------- */

const openDialog = (id) => {
  const dialog = document.getElementById(id);
  if (dialog && !dialog.open) dialog.showModal();
};

document.addEventListener('click', (event) => {
  const opener = event.target.closest('[data-drawer-open]');
  if (opener) {
    const id = opener.getAttribute('data-drawer-open');
    if (document.getElementById(id)) {
      event.preventDefault();
      openDialog(id);
    }
    return;
  }

  const closer = event.target.closest('[data-drawer-close]');
  if (closer) {
    event.preventDefault();
    closer.closest('dialog')?.close();
  }
});

// The button that opened a dialog may have been replaced while it was open (filters do this),
// and then the browser has nothing to give focus back to.
document.addEventListener(
  'close',
  (event) => {
    const active = document.activeElement;
    if (!event.target.id || (active !== document.body && !event.target.contains(active))) return;
    const openers = document.querySelectorAll(`[data-drawer-open="${CSS.escape(event.target.id)}"]`);
    Array.from(openers).find((opener) => opener.checkVisibility())?.focus();
  },
  true
);

// Click on the backdrop closes the dialog.
document.addEventListener('click', (event) => {
  if (event.target.tagName !== 'DIALOG' || !event.target.open) return;
  const box = event.target.getBoundingClientRect();
  const inside =
    event.clientX >= box.left &&
    event.clientX <= box.right &&
    event.clientY >= box.top &&
    event.clientY <= box.bottom;
  if (!inside) event.target.close();
});

/* Quantity input -------------------------------------------------------- */

class QuantityInput extends HTMLElement {
  connectedCallback() {
    this.addEventListener('click', this.onClick);
  }

  onClick = (event) => {
    const button = event.target.closest('button');
    const input = this.querySelector('input');
    if (!button || !input) return;
    event.preventDefault();

    const before = input.value;
    if (button.name === 'plus') input.stepUp();
    else input.stepDown();
    if (input.value !== before) input.dispatchEvent(new Event('change', { bubbles: true }));
  };
}
define('quantity-input', QuantityInput);

/* Cart ------------------------------------------------------------------ */

const CART_SECTIONS = ['cart-drawer', 'cart-icon-bubble'];

const swap = (html, selector, target) => {
  const fresh = parseHTML(html).querySelector(selector);
  if (fresh && target) target.innerHTML = fresh.innerHTML;
};

async function renderCart(sections) {
  const markup =
    sections ?? (await (await fetch(`${routes.root}?sections=${CART_SECTIONS.join(',')}`)).json());

  if (markup['cart-icon-bubble']) {
    swap(markup['cart-icon-bubble'], '.header__cart-icon', document.querySelector('#CartIconBubble .header__cart-icon'));
  }
  if (markup['cart-drawer']) {
    swap(markup['cart-drawer'], '.drawer__inner', document.querySelector('#CartDrawer .drawer__inner'));
  }

  // The cart page is a full template, so take its markup from the cart URL.
  const cartPage = document.querySelector('cart-page');
  if (cartPage) {
    const fresh = (await fetchHTML(routes.cart)).querySelector('cart-page');
    if (fresh) cartPage.innerHTML = fresh.innerHTML;
    else window.location.reload();
  }
}

// Used by the Shopify.actions configuration in layout/theme.liquid.
theme.refreshCart = () => renderCart();

async function changeCartLine({ line, key, quantity }, host) {
  host.setAttribute('aria-busy', 'true');
  try {
    await withCartEvent(
      host,
      {
        action: Number(quantity) === 0 ? 'remove' : 'update',
        context: host.tagName === 'CART-DRAWER' ? 'dialog' : 'cart',
        lines: [{ id: key, quantity: Number(quantity) }],
      },
      async () => {
        const response = await fetch(
          routes.cartChange,
          fetchConfig({ line, quantity, sections: CART_SECTIONS.join(',') })
        );
        const data = await response.json();

        // Shopify answers 422, or 200 with `errors`, when a quantity cannot be met.
        const problem = data.errors || (!response.ok && (data.description || data.message || strings.error));
        await renderCart(response.ok ? data.sections : undefined);

        const message = problem && host.querySelector('[data-cart-error]');
        if (message) {
          message.textContent = problem;
          message.hidden = false;
        }
        if (!problem) publish('cart:updated', data);
        return { problem };
      }
    );
  } catch {
    window.location.href = routes.cart;
  } finally {
    host.removeAttribute('aria-busy');
  }
}

class CartLines extends HTMLElement {
  connectedCallback() {
    this.addEventListener('change', this.onChange);
    this.addEventListener('click', this.onClick);
  }

  onChange = (event) => {
    const input = event.target.closest('.quantity__input');
    if (!input) return;
    changeCartLine({ line: input.dataset.index, key: input.dataset.key, quantity: input.value }, this);
  };

  onClick = (event) => {
    const remove = event.target.closest('[data-remove-line]');
    if (!remove) return;
    event.preventDefault();
    changeCartLine({ line: remove.dataset.removeLine, key: remove.dataset.key, quantity: 0 }, this);
  };
}

class CartDrawer extends CartLines {
  open() {
    openDialog('CartDrawer');
  }
}

define('cart-drawer', CartDrawer);
define('cart-page', class extends CartLines {});

/* Add to cart ----------------------------------------------------------- */

class ProductForm extends HTMLElement {
  connectedCallback() {
    this.addEventListener('submit', this.onSubmit);
    this.addEventListener('click', this.onClick);
  }

  // On a card with several variants the button opens them.
  onClick = (event) => {
    const toggle = event.target.closest('[data-quick-add-toggle]');
    if (!toggle) return;
    this.toggleChoices(!this.classList.contains('is-open'));
  };

  toggleChoices(open) {
    const toggle = this.querySelector('[data-quick-add-toggle]');
    if (!toggle) return;
    this.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  onSubmit = async (event) => {
    if (theme.cartType !== 'drawer') return;
    event.preventDefault();

    const button = event.submitter;
    if (this.busy) return;
    this.setLoading(button, true);
    this.showError('');

    const data = new FormData(event.target, button);
    const quantity = Number(data.get('quantity') || 1);
    const variant = data.get('id');
    data.append('sections', CART_SECTIONS.join(','));

    try {
      const { problem } = await withCartEvent(
        this,
        { action: 'add', context: 'product', lines: [{ merchandiseId: variant, quantity }] },
        async () => {
          const response = await fetch(routes.cartAdd, {
            method: 'POST',
            headers: { Accept: 'application/javascript' },
            body: data,
          });
          const result = await response.json();
          if (result.status) return { problem: this.describe(result) };
          await renderCart(result.sections);
          publish('cart:updated', result);
          return {};
        }
      );

      if (problem) this.showError(problem);
      else document.querySelector('cart-drawer')?.open();
    } catch {
      this.showError(strings.error);
    } finally {
      this.setLoading(button, false);
    }
  };

  // Gift card recipient errors arrive as an object, everything else as text.
  describe(result) {
    if (result.errors && typeof result.errors === 'object') return Object.values(result.errors).flat().join(' ');
    return typeof result.description === 'string' ? result.description : result.message;
  }

  setLoading(button, loading) {
    this.busy = loading;
    button?.classList.toggle('is-loading', loading);
    button?.toggleAttribute('aria-busy', loading);
  }

  showError(message) {
    const target = this.querySelector('[data-form-error]');
    if (!target) return;
    target.textContent = message;
    target.hidden = !message;
  }
}
define('product-form', ProductForm);

const closeChoices = (except) =>
  document.querySelectorAll('product-form.is-open').forEach((form) => form !== except && form.toggleChoices(false));

document.addEventListener('click', (event) => closeChoices(event.target.closest('product-form')));
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const open = document.querySelector('product-form.is-open');
  if (!open) return;
  open.toggleChoices(false);
  open.querySelector('[data-quick-add-toggle]').focus();
});

/* Product page ---------------------------------------------------------- */

// When an option changes, Shopify renders the section again for that variant and the
// parts marked data-fragment are replaced. Price, unit price, stock, instalments and
// option availability all come from Liquid, so there is no second copy of that logic
// here, and products with thousands of variants cost no more than small ones.
class ProductInfo extends HTMLElement {
  connectedCallback() {
    this.addEventListener('change', this.onChange);
  }

  get selected() {
    return Array.from(this.querySelectorAll('[data-option-value-id]:checked, option[data-option-value-id]:checked'));
  }

  onChange = async (event) => {
    if (!event.target.closest('[data-variant-picker]')) return;

    const selected = this.selected;
    const otherProduct = selected.find((value) => value.dataset.productUrl)?.dataset.productUrl;
    if (otherProduct && !otherProduct.startsWith(this.dataset.url)) {
      window.location.href = otherProduct;
      return;
    }

    this.controller?.abort();
    this.controller = new AbortController();
    this.setAttribute('aria-busy', 'true');
    const report = this.reportSelection(selected);

    try {
      const params = new URLSearchParams({
        section_id: this.dataset.section,
        option_values: selected.map((value) => value.dataset.optionValueId).join(','),
      });
      const fresh = await fetchHTML(`${this.dataset.url}?${params}`, { signal: this.controller.signal });
      const variant = this.readVariant(fresh, selected);
      this.replaceFragments(fresh);
      this.applyVariant(variant);
      report?.resolve({ variant: this.toStandardVariant(variant) });
      this.removeAttribute('aria-busy');
    } catch (error) {
      report?.reject(error);
      if (error.name !== 'AbortError') this.removeAttribute('aria-busy');
    }
  };

  // Shopify can fall back to another variant when a combination does not exist, so
  // compare what came back with what was picked.
  readVariant(source, selected) {
    let variant = null;
    try {
      variant = JSON.parse(source.querySelector('[data-selected-variant]')?.textContent || 'null');
    } catch {
      return null;
    }
    const picked = selected.map((value) => value.value);
    return variant?.options?.every((option, index) => option === picked[index]) ? variant : null;
  }

  replaceFragments(source) {
    const focused = document.activeElement?.id;
    this.querySelectorAll('[data-fragment]').forEach((target) => {
      const fresh = source.querySelector(`[data-fragment="${CSS.escape(target.dataset.fragment)}"]`);
      if (fresh) target.innerHTML = fresh.innerHTML;
    });
    if (focused) document.getElementById(focused)?.focus({ preventScroll: true });

    // Quantity keeps what the customer typed; only its limits follow the variant.
    const input = this.querySelector('.product__quantity .quantity__input');
    const freshInput = source.querySelector('.product__quantity .quantity__input');
    if (input && freshInput) {
      ['min', 'max', 'step'].forEach((name) => {
        const value = freshInput.getAttribute(name);
        if (value === null) input.removeAttribute(name);
        else input.setAttribute(name, value);
      });
      if (Number(input.value) < Number(input.min)) input.value = input.min;
    }
  }

  applyVariant(variant) {
    const form = this.querySelector('product-form form');
    const id = form?.querySelector('[data-variant-id]');
    const button = form?.querySelector('[data-add-button]');
    const label = form?.querySelector('[data-add-button-text]');

    if (id) {
      id.value = variant?.id ?? '';
      id.disabled = !variant?.available;
      id.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (button) button.disabled = !variant?.available;
    if (label) label.textContent = !variant ? strings.unavailable : variant.available ? strings.addToCart : strings.soldOut;

    this.querySelector('pickup-availability')?.update(variant);
    if (!variant) return;

    window.history.replaceState({}, '', `${this.dataset.url}?variant=${variant.id}`);
    if (variant.featured_media) document.querySelector('product-gallery')?.show(variant.featured_media.id);
    publish('variant:changed', { variant });
  }

  reportSelection(selected) {
    if (!events?.ProductSelectEvent) return null;
    const deferred = events.ProductSelectEvent.createPromise();
    deferred.promise.catch(() => {});
    this.dispatchEvent(
      new events.ProductSelectEvent({
        product: { id: this.dataset.productId, title: this.dataset.productTitle, handle: this.dataset.productHandle },
        selectedOptions: selected.map((value) => ({ name: value.dataset.optionName, value: value.value })),
        promise: deferred.promise,
      })
    );
    return deferred;
  }

  toStandardVariant(variant) {
    if (!variant) return null;
    const names = this.selected.map((value) => value.dataset.optionName);
    return {
      id: String(variant.id),
      title: variant.title,
      availableForSale: variant.available,
      price: { amount: (variant.price / 100).toFixed(2), currencyCode: theme.currency },
      selectedOptions: variant.options.map((value, index) => ({ name: names[index], value })),
    };
  }
}
define('product-info', ProductInfo);

// One picture at a time in a strip that scrolls sideways, with small pictures to jump around.
// The small pictures are ordinary links, so they also work without JavaScript.
class ProductGallery extends HTMLElement {
  connectedCallback() {
    this.scroller = this.querySelector('.product__media-scroller');
    if (!this.scroller) return;
    this.counter = this.querySelector('[data-gallery-current]');
    this.thumbs = Array.from(this.querySelectorAll('[data-media-target]'));

    this.addEventListener('click', (event) => {
      const thumb = event.target.closest('[data-media-target]');
      if (!thumb) return;
      event.preventDefault();
      this.show(thumb.dataset.mediaTarget);
    });

    this.observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) this.mark(visible.target);
      },
      { root: this.scroller, threshold: 0.6 }
    );
    Array.from(this.scroller.children).forEach((slide) => this.observer.observe(slide));

    // A strip that scrolls has to be reachable with the keyboard.
    if (this.scroller.children.length > 1) this.scroller.tabIndex = 0;
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  mark(slide) {
    if (this.counter) this.counter.textContent = Array.from(this.scroller.children).indexOf(slide) + 1;
    this.thumbs.forEach((thumb) => {
      if (thumb.dataset.mediaTarget === slide.dataset.mediaId) thumb.setAttribute('aria-current', 'true');
      else thumb.removeAttribute('aria-current');
    });
  }

  show(mediaId) {
    const slide = this.querySelector(`[data-media-id="${mediaId}"]`);
    if (!slide) return;
    this.scroller.scrollTo({ left: slide.offsetLeft - this.scroller.offsetLeft, behavior: 'smooth' });
    if (this.getBoundingClientRect().top < 0) this.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
define('product-gallery', ProductGallery);

/* Local pickup ---------------------------------------------------------- */

class PickupAvailability extends HTMLElement {
  connectedCallback() {
    if (this.dataset.available === 'true') this.load(this.dataset.variantId);
  }

  update(variant) {
    if (variant?.available) this.load(variant.id);
    else this.replaceChildren();
  }

  async load(variantId) {
    this.request = variantId;
    try {
      const root = routes.root.replace(/\/$/, '');
      const fresh = await fetchHTML(`${root}/variants/${variantId}/?section_id=pickup-availability`);
      if (this.request !== variantId) return;
      const content = fresh.querySelector('[data-pickup]');
      this.replaceChildren(...(content ? content.childNodes : []));
      // The section cannot read the product, so its title comes from this element.
      const title = this.querySelector('[data-pickup-title]');
      if (title) title.textContent = this.dataset.productTitle;
    } catch {
      this.replaceChildren();
    }
  }
}
define('pickup-availability', PickupAvailability);

/* Gift card recipient --------------------------------------------------- */

class RecipientForm extends HTMLElement {
  connectedCallback() {
    this.toggle = this.querySelector('[data-recipient-toggle]');
    this.fields = this.querySelector('[data-recipient-fields]');
    if (!this.toggle || !this.fields) return;

    const offset = this.querySelector('[data-recipient-offset]');
    if (offset) offset.value = new Date().getTimezoneOffset();
    this.toggle.addEventListener('change', () => this.sync());
    this.sync();
  }

  // Disabled inputs are not submitted, so an ordinary purchase sends none of them.
  sync() {
    this.fields.hidden = !this.toggle.checked;
    this.querySelectorAll('[name^="properties"]').forEach((input) => {
      input.disabled = !this.toggle.checked;
    });
  }
}
define('recipient-form', RecipientForm);

/* Product recommendations ----------------------------------------------- */

class ProductRecommendations extends HTMLElement {
  connectedCallback() {
    if (!this.dataset.url) return;
    this.observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        this.observer.disconnect();
        this.load();
      },
      { rootMargin: '0px 0px 400px 0px' }
    );
    this.observer.observe(this);
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  async load() {
    try {
      const fresh = (await fetchHTML(this.dataset.url)).querySelector('product-recommendations');
      if (!fresh || fresh.innerHTML.trim() === '') return;
      this.innerHTML = fresh.innerHTML;
      publish('section:loaded', { target: this });
    } catch {
      // Recommendations are an extra; the page is complete without them.
    }
  }
}
define('product-recommendations', ProductRecommendations);

/* Predictive search ----------------------------------------------------- */

class PredictiveSearch extends HTMLElement {
  connectedCallback() {
    this.input = this.querySelector('input[type="search"]');
    this.results = this.querySelector('.predictive-search');
    const category = this.querySelector('select');
    if (category) {
      // Show the department that limits these results, and leave an empty one out of the address.
      const page = (path) => path.replace(/\/$/, '');
      if (page(window.location.pathname) === page(new URL(category.form.action).pathname)) {
        const chosen = new URLSearchParams(window.location.search).getAll(category.name);
        if (chosen.length === 1) category.value = chosen[0];
      }
      category.form.addEventListener('formdata', (event) => {
        if (!event.formData.get(category.name)) event.formData.delete(category.name);
      });
    }
    if (!this.input || !this.results || this.dataset.enabled !== 'true') return;

    this.input.addEventListener('input', this.onInput);
    this.addEventListener('keydown', this.onKeydown);
    document.addEventListener('click', this.onDocumentClick);
  }

  disconnectedCallback() {
    document.removeEventListener('click', this.onDocumentClick);
  }

  onDocumentClick = (event) => {
    if (!this.contains(event.target)) this.close();
  };

  // Up and down move through the suggestions; Escape closes them first and only then
  // leaves the field.
  onKeydown = (event) => {
    if (this.results.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.input.focus();
      this.close();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const stops = [this.input, ...this.results.querySelectorAll('a')];
    const step = event.key === 'ArrowDown' ? 1 : -1;
    stops[(stops.indexOf(document.activeElement) + step + stops.length) % stops.length].focus();
  };

  onInput = () => {
    clearTimeout(this.timer);
    const term = this.input.value.trim();
    if (term.length < 2) this.close();
    else this.timer = setTimeout(() => this.search(term), 200);
  };

  async search(term) {
    this.controller?.abort();
    this.controller = new AbortController();
    const params = new URLSearchParams({
      q: term,
      section_id: 'predictive-search',
      'resources[type]': 'query,product,collection,article,page',
      'resources[limit]': '6',
      'resources[options][unavailable_products]': 'last',
    });

    try {
      const page = await fetchHTML(`${routes.predictiveSearch}?${params}`, { signal: this.controller.signal });
      const markup = page.querySelector('#PredictiveSearchResults')?.innerHTML;
      if (markup == null) return this.close();
      this.results.innerHTML = markup;
      this.results.hidden = false;
    } catch (error) {
      if (error.name !== 'AbortError') this.close();
    }
  }

  close() {
    this.results.hidden = true;
  }
}
define('predictive-search', PredictiveSearch);

/* Announcement rotator -------------------------------------------------- */

class AnnouncementRotator extends HTMLElement {
  connectedCallback() {
    this.items = Array.from(this.children);
    if (this.items.length < 2 || reducedMotion.matches) return;
    this.index = 0;
    this.timer = setInterval(() => this.next(), (Number(this.dataset.interval) || 5) * 1000);
  }

  disconnectedCallback() {
    clearInterval(this.timer);
  }

  next() {
    if (this.matches(':hover, :focus-within')) return;
    this.items[this.index].hidden = true;
    this.index = (this.index + 1) % this.items.length;
    this.items[this.index].hidden = false;
  }
}
define('announcement-rotator', AnnouncementRotator);

/* Carousels ------------------------------------------------------------- */

// Native scrolling does the work; this adds the arrows and hides them when
// everything already fits.
class CarouselNav extends HTMLElement {
  connectedCallback() {
    this.track = this.querySelector('.carousel');
    this.controls = this.querySelector('[data-carousel-controls]');
    if (!this.track || !this.controls) return;

    this.controls.addEventListener('click', (event) => {
      const button = event.target.closest('[data-direction]');
      if (!button) return;
      const item = this.track.firstElementChild;
      const step = item.getBoundingClientRect().width + parseFloat(getComputedStyle(this.track).columnGap || 0);
      this.track.scrollBy({ left: step * Number(button.dataset.direction), behavior: 'smooth' });
    });
    this.track.addEventListener('scroll', this.sync, { passive: true });
    this.observer = new ResizeObserver(this.sync);
    this.observer.observe(this.track);
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  sync = () => {
    const room = this.track.scrollWidth - this.track.clientWidth;
    this.controls.hidden = room < 2;
    const [previous, next] = this.controls.querySelectorAll('[data-direction]');
    previous.disabled = this.track.scrollLeft < 2;
    next.disabled = this.track.scrollLeft > room - 2;
  };
}
define('carousel-nav', CarouselNav);

/* Video ----------------------------------------------------------------- */

// The player, and anything YouTube or Vimeo load with it, waits for a click.
class VideoPlayer extends HTMLElement {
  connectedCallback() {
    this.querySelector('[data-video-play]')?.addEventListener('click', () => {
      const template = this.querySelector('template');
      if (!template) return;
      this.replaceChildren(template.content.cloneNode(true));
      const media = this.querySelector('video, iframe');
      media?.focus();
      if (media?.tagName === 'VIDEO') media.play();
    });
  }
}
define('video-player', VideoPlayer);

/* Filters --------------------------------------------------------------- */

// Works as a plain form without JavaScript. With it, the results update in place, the form
// moves into a drawer on small screens, and the grid or list choice is remembered.
class FacetFilters extends HTMLElement {
  connectedCallback() {
    this.home = this.querySelector('[data-facets-home]');
    this.drawer = this.querySelector('#FacetDrawer');
    if (this.home && this.drawer) {
      this.wide = window.matchMedia('(min-width: 990px)');
      this.wide.addEventListener('change', this.place);
      this.place();
    }

    let view = null;
    try {
      view = localStorage.getItem('product-view');
    } catch {
      // Private windows may refuse storage; the choice then lasts for this page.
    }
    this.setView(view || this.dataset.view);

    this.addEventListener('change', this.apply);
    this.addEventListener('submit', (event) => {
      event.preventDefault();
      this.apply();
    });
    this.addEventListener('click', (event) => {
      const option = event.target.closest('[data-view-option]');
      if (option) {
        this.setView(option.dataset.viewOption);
        try {
          localStorage.setItem('product-view', this.dataset.view);
        } catch {
          // See above.
        }
        return;
      }
      const link = event.target.closest('a[data-facet-link]');
      if (!link) return;
      event.preventDefault();
      this.load(link.href);
    });
    window.addEventListener('popstate', this.onPopState);
  }

  disconnectedCallback() {
    window.removeEventListener('popstate', this.onPopState);
    this.wide?.removeEventListener('change', this.place);
  }

  place = () => {
    const form = this.querySelector('#FacetForm');
    if (this.wide.matches) {
      if (this.drawer.open) this.drawer.close();
      this.home.append(form);
    } else {
      this.drawer.append(form);
    }
  };

  setView(view) {
    this.dataset.view = view;
    document.getElementById('ProductGrid')?.setAttribute('data-view', view);
    this.querySelectorAll('[data-view-option]').forEach((option) => {
      option.setAttribute('aria-pressed', String(option.dataset.viewOption === view));
    });
  }

  onPopState = () => this.load(window.location.href, false);

  apply = () => {
    const params = new URLSearchParams(new FormData(this.querySelector('form')));
    // Drop empty values so the address stays readable.
    Array.from(params.entries()).forEach(([key, value]) => {
      if (value === '') params.delete(key);
    });
    this.load(`${window.location.pathname}?${params}`);
  };

  async load(url, remember = true) {
    this.controller?.abort();
    this.controller = new AbortController();
    const grid = document.getElementById('ProductGrid');
    grid?.setAttribute('aria-busy', 'true');

    try {
      const page = await fetchHTML(url, { signal: this.controller.signal });
      const focused = document.activeElement?.id;
      const open = new Set(Array.from(this.querySelectorAll('details[open]'), (group) => group.dataset.facet));

      const freshGrid = page.getElementById('ProductGrid');
      if (grid && freshGrid) grid.innerHTML = freshGrid.innerHTML;

      this.querySelectorAll('[data-facets-part]').forEach((part) => {
        const fresh = page.querySelector(`[data-facets-part="${part.dataset.facetsPart}"]`);
        if (fresh) part.innerHTML = fresh.innerHTML;
      });

      this.setView(this.dataset.view);
      this.querySelectorAll('details').forEach((group) => {
        group.open = open.has(group.dataset.facet);
      });
      const status = this.querySelector('[data-facets-status]');
      if (status) status.textContent = this.querySelector('.facets__total')?.textContent.trim() ?? '';
      if (focused) document.getElementById(focused)?.focus();

      if (remember) window.history.pushState({}, '', url);
      grid?.removeAttribute('aria-busy');
      publish('section:loaded', { target: grid });
    } catch (error) {
      if (error.name !== 'AbortError') window.location.href = url;
    }
  }
}
define('facet-filters', FacetFilters);

/* Country and language -------------------------------------------------- */

document.addEventListener('change', (event) => {
  if (event.target.matches('select[data-auto-submit]')) event.target.form?.submit();
});

/* Scroll reveal --------------------------------------------------------- */

if (document.body.classList.contains('animate-reveal') && 'IntersectionObserver' in window) {
  const reveal = (el) => {
    el.classList.add('is-visible');
    revealObserver.unobserve(el);
  };

  const revealObserver = new IntersectionObserver(
    (entries) => entries.forEach((entry) => entry.isIntersecting && reveal(entry.target)),
    { rootMargin: '0px 0px -8% 0px' }
  );

  const observeAll = (root = document) =>
    root.querySelectorAll('[data-animate]:not(.is-visible)').forEach((el) => revealObserver.observe(el));

  // IntersectionObserver drops entries during fast or programmatic scrolling, which
  // would otherwise leave whole sections invisible.
  let sweeping = false;
  const sweep = () => {
    if (sweeping) return;
    sweeping = true;
    requestAnimationFrame(() => {
      sweeping = false;
      document.querySelectorAll('[data-animate]:not(.is-visible)').forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.95) reveal(el);
      });
    });
  };

  observeAll();
  sweep();
  window.addEventListener('scroll', sweep, { passive: true });
  window.addEventListener('resize', sweep, { passive: true });
  document.addEventListener('shopify:section:load', (event) => observeAll(event.target));
  document.addEventListener('section:loaded', (event) => event.detail.target && observeAll(event.detail.target));
}

/* Header ---------------------------------------------------------------- */

const header = document.querySelector('.header-wrapper');
if (header) {
  const setHeaderHeight = () =>
    document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
  setHeaderHeight();
  new ResizeObserver(setHeaderHeight).observe(header);
}

// The departments panel closes like any other menu: outside click, Escape, or moving on with Tab.
document.querySelectorAll('[data-menu-panel]').forEach((panel) => {
  const toggle = panel.querySelector('summary');
  document.addEventListener('click', (event) => {
    if (!panel.contains(event.target)) panel.open = false;
  });
  panel.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !panel.contains(event.relatedTarget)) panel.open = false;
  });
  panel.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !panel.open) return;
    panel.open = false;
    toggle.focus();
  });
});

/* Collection tabs ------------------------------------------------------- */

class CollectionTabs extends HTMLElement {
  connectedCallback() {
    this.tabs = Array.from(this.querySelectorAll('[role="tab"]'));
    if (this.tabs.length < 2) return;
    this.addEventListener('click', this.onClick);
    this.addEventListener('keydown', this.onKeydown);
  }

  onClick = (event) => {
    const tab = event.target.closest('[role="tab"]');
    if (!tab || !this.tabs.includes(tab)) return;
    this.select(tab);
  };

  onKeydown = (event) => {
    const tab = event.target.closest('[role="tab"]');
    if (!tab || !this.tabs.includes(tab)) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    let next;
    if (step) next = this.tabs[(this.tabs.indexOf(tab) + step + this.tabs.length) % this.tabs.length];
    if (event.key === 'Home') next = this.tabs[0];
    if (event.key === 'End') next = this.tabs[this.tabs.length - 1];
    if (!next) return;
    event.preventDefault();
    this.select(next);
    next.focus();
  };

  select(tab) {
    for (const item of this.tabs) {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      const panel = this.querySelector(`#${CSS.escape(item.getAttribute('aria-controls'))}`);
      if (panel) panel.hidden = !selected;
    }
    this.dispatchEvent(new Event('tabs:change', { bubbles: true }));
  }
}
define('collection-tabs', CollectionTabs);
