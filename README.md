# Infrangible Bundle Option Mix Hyvä

Lets customers fill bundles freely in stores with a Hyvä theme, like `infrangible/m2-bundle-option-mix` does with Luma.

## How it works

- The choices of checkbox options get a quantity field with buttons for one piece more or less.
- A message shows how many pieces are missing or too many. The bundle can be ordered as soon as the number is allowed.
- The summary and the price of Hyvä's product page follow the quantities, including tier prices of the choices.
- Hyvä uses the templates of this module instead of the ones of the base module (compatibility module fallback).
- The script is a file without inline code, so the module also works with the CSP version of the theme.
- The styles are plain CSS for Tailwind CSS 3 (Hyvä 1.3) and 4 (Hyvä 1.4 and newer).

## Configuration

The module has no settings of its own, it uses the ones of `infrangible/m2-bundle-option-mix`.

## Requirements

- Magento Open Source or Adobe Commerce 2.4.6 or newer
- PHP 8.1 or newer
- Hyvä Theme 1.3.11 or newer
- `infrangible/m2-bundle-option-mix` 1.0

## Installation

```bash
composer require infrangible/m2-bundle-option-mix-hyva
bin/magento module:enable Infrangible_BundleOptionMixHyva
bin/magento setup:upgrade
```

In production mode, also run `bin/magento setup:di:compile` and `bin/magento setup:static-content:deploy`.

Generate the styles of the Hyvä theme again afterwards (`bin/magento hyva:config:generate`, then `npm run build` in the
folder `web/tailwind` of the theme).

## License

Infrangible Bundle Option Mix Hyvä is licensed under the MIT License - see the LICENSE file for details.
