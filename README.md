# instagram-extension

Small Chrome/Brave/Edge extension for opening Instagram image URLs in a new tab.

![Instagram Image Opener popup](docs/screenshot-popup.png)

## Why I built this

Instagram makes it awkward to open the actual image asset behind a post. This
extension adds a small open button on top of visible Instagram images and a
right-click fallback so the browser can open the best image URL it already sees.

It is intentionally image-only. It does not download media, inspect private
content, or try to bypass Instagram access controls.

## Screenshots

![Hover button on an Instagram-style image](docs/screenshot-hover.png)

## Requirements

- Chrome, Brave, Edge, or another Chromium browser with Manifest V3 support.
- Developer mode enabled for loading unpacked extensions.

## Installation

Clone the repo and load it as an unpacked extension:

```sh
git clone https://github.com/buhusa/instagram-extension.git
cd instagram-extension
```

Then:

1. Open `chrome://extensions`.
2. Enable `Developer mode`.
3. Click `Load unpacked`.
4. Select the `instagram-extension` folder.

## Usage

Open Instagram in the same browser profile where the extension is loaded.

- Hover an Instagram image and click the round `↗` button.
- Or right-click on the page/image and choose
  `Instagram-Bild in neuem Tab öffnen`.

The extension opens the best image URL it can find from the current image,
`srcset`, or surrounding `picture` sources.

## Privacy note

- No tracking.
- No analytics.
- No external servers.
- No media downloads.
- No private-post bypassing.

The extension only reads image URLs already present in the active Instagram tab
and asks the browser to open one of those URLs in a new tab.

Instagram CDN URLs can expire, so opened image tabs should be treated as
temporary.

## Development

There is no build step. The extension is plain Manifest V3 JavaScript, CSS, and
HTML.

Quick syntax checks:

```sh
node --check background.js
node --check content.js
node -e "JSON.parse(require('fs').readFileSync('manifest.json', 'utf8'))"
```

## Author

Created by [buhusa](https://x.com/buhusa).

Credits: <https://buhussy.xyz>

## License

MIT
