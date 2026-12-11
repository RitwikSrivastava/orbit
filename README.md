# Your Project's Title...
Your project's description...

## Environments
- Preview: https://main--orbit--RitwikSrivastava.aem.page/
- Live: https://main--orbit--RitwikSrivastava.aem.live/

## Documentation

Before using the aem-boilerplate, we recommend you to go through the documentation on https://www.aem.live/docs/ and more specifically:
1. [Developer Tutorial](https://www.aem.live/developer/tutorial)
2. [The Anatomy of a Project](https://www.aem.live/developer/anatomy-of-a-project)
3. [Web Performance](https://www.aem.live/developer/keeping-it-100)
4. [Markup, Sections, Blocks, and Auto Blocking](https://www.aem.live/developer/markup-sections-blocks)

## Installation

```sh
npm i
```

## Linting

```sh
npm run lint
```

## Asset viewers

Zoom, spin sets, mixed media sets, and 3D assets use the same **Asset Viewer**
block. Author the delivery URL in Experience Workspace; no asset URLs or IDs
are configured in code. The delivery service selects the viewer and supplies
its native controls.

For automatic rendering, place one linked AEM Assets `/view` URL in its own
paragraph at section level. Links within prose or other blocks remain links.
Alternatively, author a one-column block:

| Asset Viewer |
| --- |
| Linked AEM Assets viewer URL |

Use an HTTPS URL on a `delivery-*.adobeaemcloud.com` host with the path
`/adobe/assets/urn:aaid:aem:<asset-id>/view`. Query parameters are preserved.
Give the link descriptive text (for example, "Product spin set") to set the
embedded frame's accessible title. Add a heading before each viewer for a
showcase page, and repeat the paragraph or block for each asset.

Viewers are responsive, lazy-loaded frames with fullscreen support. Each has
an "Open viewer in a new tab" link, available even if embedding or asset
loading fails. Assets must be published and accessible to the page's audience;
the block does not add authentication or bypass delivery permissions.

With the local server running, open `/test/asset-viewer.test.html` to run the
viewer URL, auto-blocking, and rendering regression checks in a browser.

## Local development

1. Create a new repository based on the `aem-boilerplate` template
1. Add the [AEM Code Sync GitHub App](https://github.com/apps/aem-code-sync) to the repository
1. Install the [AEM CLI](https://github.com/adobe/helix-cli): `npm install -g @adobe/aem-cli`
1. Start AEM Proxy: `aem up` (opens your browser at `http://localhost:3000`)
1. Open the `orbit` directory in your favorite IDE and start coding :)
