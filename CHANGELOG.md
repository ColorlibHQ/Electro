# Changelog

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
- After one filter was used on a collection or search page, sorting and further filters did
  nothing, and the tags for removing a filter did not appear.
- The search button sat outside its field on the search page.
- The password page showed the full store header, menu and cart.
- Two settings held values Shopify can reject on upload.

All notable changes to the Electro Shopify theme.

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
