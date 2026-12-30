<h1 align="center">Electro — free Shopify theme for electronics</h1>

<p align="center">
  An open-source Shopify theme for computing, audio and accessories stores, where people compare
  numbers before they buy. Redesigned in 2026 on Online Store 2.0 theme blocks.<br>
  No jQuery, no CSS framework, no third-party assets — one stylesheet and one ES module.
</p>

<p align="center">
  <a href="https://preview.colorlib.com/theme/electro-shopify/"><strong>Live preview</strong></a> ·
  <a href="https://downloads.colorlib.com/theme/electro-shopify-theme.zip"><strong>Download the theme</strong></a> ·
  <a href="https://colorlib.com/wp/themes/electro-free-shopify-electronics-theme/"><strong>Theme page</strong></a>
</p>

<p align="center">
  <img alt="Shopify theme check: 0 offenses" src="https://img.shields.io/badge/theme%20check-0%20offenses-success">
  <img alt="Online Store 2.0" src="https://img.shields.io/badge/Online%20Store-2.0%20theme%20blocks-5A31F4">
  <img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-success">
  <img alt="Theme size 125 KB" src="https://img.shields.io/badge/size-125%20KB-informational">
</p>

<p align="center">
  <img src=".github/screenshots/hero.jpg" alt="Electro free Shopify theme: header with a large search field, above a grid of products that each show one big figure">
</p>

## Preview

**[preview.colorlib.com/theme/electro-shopify](https://preview.colorlib.com/theme/electro-shopify/)**

The demo runs this repository's own Liquid, CSS and JavaScript in your browser, with a sample
shop standing in for Shopify. The cart, filters, sorting, search, gift cards and all three
styles work. Checkout, payments and customer accounts belong to Shopify, so the demo stops there.
The brands and products in it are invented.

| | |
|---|---|
| <img src=".github/screenshots/collection-page.jpg" width="420" alt="Collection page with filters in a permanent left column and joined product cards"> | <img src=".github/screenshots/product-page.jpg" width="420" alt="Product page with four key figures under the title"> |
| **Collection page** — filters always in view | **Product page** — four key figures under the title |
| <img src=".github/screenshots/list-view.jpg" width="420" alt="Collection page as a list, with up to six specs for each product"> | <img src=".github/screenshots/specifications.jpg" width="420" alt="Specification tables in groups on the product page"> |
| **List view** — the same products with more specs | **Specifications** — in groups, from a metafield |
| <img src=".github/screenshots/style-home.jpg" width="420" alt="Homepage in the Electro Home style, pale green with rounded cards"> | <img src=".github/screenshots/style-studio.jpg" width="420" alt="Product page in the Electro Studio style, graphite with amber"> |
| **Electro Home** — pale green, rounded, separate cards | **Electro Studio** — graphite and amber, square corners |

<p align="center">
  <img src=".github/screenshots/mobile-view.jpg" width="270" alt="Electro on a phone, with the search field under the logo">
  <br><b>Mobile</b> — the search field stays under the logo
</p>

<details>
<summary>The whole homepage</summary>
<br>
<img src=".github/screenshots/homepage-full.jpg" width="720" alt="Full-length screenshot of the Electro Shopify theme homepage">
</details>

Photos in the demo and screenshots come from [Unsplash](https://unsplash.com/) and are
[credited here](https://preview.colorlib.com/theme/electro-shopify/pages/credits). They are not part of the theme.

## What you get

- **Search first** — a large search field in the header on every screen size, with suggestions as
  you type and a choice of product category.
- **All departments** — a button that opens your whole catalogue menu in one panel, next to the
  main links and your support phone number.
- **Specs on the card** — brand, name, three short specs, rating, stock and a price that lines up
  across the row.
- **Filters that stay in view** — a permanent column on wide screens and a drawer on phones, with
  the number of results, sorting, and a switch between grid and list.
- **Key figures on the product page** — up to four numbers under the title, then the full
  specification in groups, what is in the box, and manuals to download.
- **Homepage sections for products with numbers** — a promo grid with one big figure per product,
  a closer look at one product with callouts around the photo, and entry points by need.
- **Brands as text** — a list of your brands with product counts, no logo files needed.
- **Three complete styles** — Electro (light grey and red), Electro Home (pale green, rounded) and
  Electro Studio (graphite and amber). Each has four colour schemes you can apply per section.
- **Gift cards** with recipient, message and delivery date, and a QR code on the card itself.
- **Local pickup and Shop Pay Installments**, shown when your store has them switched on.
- **Tabs, video, questions and answers, testimonials** and other sections to add.
- **Multi-currency and multi-language** through Shopify Markets.

Sections and blocks with nothing to show stay hidden, so a store without metafields still looks finished.

## Adding your specifications

The specs come from product metafields, so each product carries its own. Create them once in
**Settings → Metafields and metaobjects → Products**, then fill them in on each product. All of them are optional.

| Namespace and key | Type in Shopify | Shown as | Example |
|---|---|---|---|
| `specs.highlights` | Single line text, list | Spec chips on product cards | `14 in OLED` · `32 GB` · `1.2 kg` |
| `specs.figures` | Single line text, list | Up to four key figures under the product title | `Battery: 14.2 h` |
| `specs.table` | Single line text, list, or JSON | The full specification | see below |
| `specs.in_the_box` | Single line text, list | In the box | `USB-C cable, 2 m` |
| `specs.downloads` | File, list, or JSON | Manuals and downloads | see below |
| `reviews.rating`, `reviews.rating_count` | Rating, integer | Stars and number of reviews | written by most review apps |

**Specification as a list.** Write one `Label: value` per line. A line without a colon starts a new group:

```
Display
Panel: 14 in OLED
Refresh rate: 120 Hz
Battery
Capacity: 72 Wh
```

**Specification as JSON.** Use this when you import products from another system:

```json
[{ "group": "Display", "rows": [{ "label": "Panel", "value": "14 in OLED" }] }]
```

**Downloads.** With a list of files, the alternative text of each file becomes its name. As JSON:

```json
[{ "label": "User manual", "url": "https://…", "note": "PDF, 2.4 MB" }]
```

**Filters and search by category.** Filters come from Shopify's free
[Search & Discovery](https://apps.shopify.com/search-and-discovery) app, and you can filter by
your own metafields too. Add the **Product type** filter there, otherwise the category choice
next to the search field does not narrow the results.

## Installing

Download [`electro-shopify-theme.zip`](https://downloads.colorlib.com/theme/electro-shopify-theme.zip)
and upload it in **Online Store → Themes → Add theme → Upload zip file**. Do not unzip it
first — Shopify expects the archive. Then click **Customize** to set your logo, colours and
menus, and **Publish** when you are happy.

To work on it locally:

```bash
npm install -g @shopify/cli
shopify theme dev --store your-store.myshopify.com   # live preview
shopify theme check                                  # lint (currently: 0 offenses)
shopify theme push                                   # upload
```

## Structure

```
assets/          base.css (design system), theme.js (custom elements)
blocks/          18 theme blocks — reusable and nestable across sections
config/          settings_schema.json, settings_data.json (3 styles, 4 colour schemes each)
layout/          theme.liquid, password.liquid
locales/         en.default.json (168 storefront strings)
                 en.default.schema.json (591 theme-editor strings)
sections/        39 sections + 2 section groups (header, footer)
snippets/        26 shared partials (product card, price, cart, facets, schema…)
templates/       13 JSON templates + gift_card.liquid
```

### Theme blocks

`blocks/` holds blocks merchants can place in any section that accepts `@theme`:

`title` `vendor` `key-figures` `price` `variant-picker` `quantity` `buy-buttons` `inventory`
`description` `specs` `in-the-box` `downloads` `accordion` `heading` `text` `button` `image` `group`

`group` accepts child blocks, so layouts can be nested without code.

### JavaScript

One ES module, about 1,000 lines, all behaviour as custom elements that do nothing when their
element is absent:

`quantity-input` `cart-drawer` `cart-page` `product-form` `product-info` `product-gallery`
`pickup-availability` `recipient-form` `product-recommendations` `predictive-search`
`announcement-rotator` `carousel-nav` `collection-tabs` `video-player` `facet-filters`

Filtering, cart updates and search results use the Section Rendering API, so Liquid
stays the single source of truth for markup.

### Performance notes

- One stylesheet and one module script (about 24 KB compressed together). Nothing is loaded
  from third parties; the only other script is Shopify's own storefront events library.
- All images use `image_tag` with `srcset`, `sizes`, explicit dimensions and lazy
  loading; the first product image is `eager` + `fetchpriority="high"`.
- Carousels and the product gallery are CSS scroll-snap — no carousel library.
- Drawers are native `<dialog>`, so focus trapping, `Esc` and inert backgrounds are free.
- Motion is disabled under `prefers-reduced-motion`.

### SEO and accessibility

Product, BlogPosting and BreadcrumbList JSON-LD, canonical URLs, Open Graph and Twitter card tags,
and one clean heading order per page. Skip link, visible focus rings, labelled form inputs,
`aria-current` navigation, 24px+ touch targets, and text colours that meet WCAG AA in the default
sections of all three styles.

## Upgrading from 1.x

The homepage, product page, header and cards have new layouts. Add 2.0 as a new theme next to the
one your store uses now. Set your logo, menus, colours and content in the editor, check it in the
preview, then publish it. The `specs.table` metafield from 1.x keeps working in both shapes.

The old login, register and order pages are gone because Shopify has deprecated them. Customers
sign in through Shopify's own customer accounts instead.

## Known gaps

- Only English ships. Both locale files are complete and fully keyed, so adding a
  language is a matter of translating `en.default.json` and `en.default.schema.json`.
- Not yet run on a live store. It is tested by rendering the theme's own Liquid files with
  sample products in a local preview, plus `shopify theme check`.

## Contributing

Issues and pull requests are welcome. Please run `shopify theme check` before opening a
PR; the theme is at zero offenses and should stay there.

## Licence

Free to use and modify on any number of Shopify stores, including client stores.
Please do not repackage and resell the theme itself.

Built by [Colorlib](https://colorlib.com). See also
[Fashe](https://github.com/ColorlibHQ/Fashe) for fashion and
[Furn](https://github.com/ColorlibHQ/Furn) for furniture.
