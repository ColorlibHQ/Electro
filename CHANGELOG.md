# Changelog

All notable changes to the Electro Shopify theme.

## 2.0.1 — 2026-12-31

### Fixed
- Unit prices read "$12.00 per 100 ml". The spaces around the amount were missing.
- Star ratings: the filled part is worked out in an order that cannot round a whole rating down to zero.

## 2.0.0 — 2026-12-30

### Read before updating
- **Customer accounts.** Shopify has deprecated legacy customer accounts, so this version no
  longer contains the old login, register, order and address pages. A store that still uses
  legacy accounts is moved to Shopify's current customer accounts when it publishes a theme
  without those pages. Customers then sign in with a code sent by email instead of a password.
- **New design.** Homepage, product page, header, footer and cards have new layouts. Add 2.0
  next to your live theme, set it up in the editor, then publish it.
- **Specifications.** The `specs.table` metafield from 1.x keeps working. The other metafields
  are new and optional; the README lists them.

### Added
- Header with a large search field on every screen size, a choice of category, an "All
  departments" panel and a support phone number.
- Sections: promo grid, shop by need, spec highlight, brand list, product details, video,
  questions and answers, testimonials, and local pickup availability.
- Blocks: key figures, in the box, and manuals and downloads.
- Groups in the specification table.
- Spec chips and stock on product cards.
- List view on collection and search pages, next to the grid.
- Filters in a permanent column on wide screens.
- Gift cards: send to someone else, with a message and a delivery date. The gift card page now
  has a QR code, a copy button and Apple Wallet.
- Shop Pay Installments on the product page and in the cart, for stores that have it.
- Quick add for products with options: choose one on the card without opening the product.
- Parallax switch for the photo banner and image with text. It is plain CSS, and it stays still for
  visitors who ask their device for less motion.
- Shopify's account menu in the header.
- A choice between a joined product grid and separate cards.
- Three complete styles, each with four colour schemes: Electro, Electro Home and Electro Studio.
- Minimum, maximum and step quantities on product pages and in the cart, where a product has them.
- Shopify's standard storefront events, so apps and assistants can follow and update the cart.
- A page template for questions and answers.

### Changed
- New typography and colours. Text and button colours in the default sections of the three
  styles meet WCAG AA.
- Filters show the number of matching products, and changes are announced to screen readers.
- Changing a variant updates price, stock, instalments and pickup without reloading the page.

### Removed
- Legacy customer account templates and sections (see above).
- Shop texts that nothing used.

## 1.0.1 — 2026-12-30

### Fixed
- The header was squashed to the left of the page with a blank band under it. Its section
  class had the same name as a layout class.
- The sticky header did not stay on screen while scrolling.
- Mega menus opened partly off the left edge of the screen.
- The category grid used its phone column count on desktop.
- Product page controls had no space between them.
- Product pages said "Taxes included" in every store. The note now follows the store's tax
  settings.
- Asking for more than is in stock failed silently in the cart. It now shows Shopify's
  message and restores the real quantity.
- After one filter was used on a collection page, sorting and further filters did
  nothing, and the tags for removing a filter did not appear.
- The search button sat outside its field on the search page.
- The password page showed the full store header, menu and cart.
- Two settings held values Shopify can reject on upload.

## [1.0.0] — 2026-09-18

First release. Electro ported from the Colorlib HTML template onto Shopify's
theme-blocks architecture, sharing its foundation with Furn, Fashe and ABC Book.

### Added

- `specs` theme block — a specification table driven by a product metafield in
  the `specs` namespace, accepting either a JSON list of `{label, value}` or a
  list of single-line `"Label: value"` strings. Renders nothing when unset.
  Added to the default product template.
- `products.product.spec_table_caption` storefront string.
- Electronics defaults: square card images, vendor shown as the brand, rating
  shown, finish swatches on.

### Notes

- `shopify theme check`: 99 files, 0 offenses.
- Palette and type from the original Electro template: crimson #d10024 on
  near-black #15161d, Montserrat, 2px radii, uppercase headings.
- `assets/base.css` is the canonical shared design system; `electro-html` syncs
  from this file and verifies its tokens against `config/settings_data.json`.
