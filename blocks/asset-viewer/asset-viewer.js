import { isAssetViewerUrl } from '../../scripts/asset-viewer.js';

export default function decorate(block) {
  const source = [...block.querySelectorAll('a[href]')]
    .find((link) => isAssetViewerUrl(link.href));

  if (!source) {
    const message = document.createElement('p');
    message.textContent = 'Add an HTTPS AEM Assets viewer link ending in /view to this block.';
    message.setAttribute('role', 'status');
    block.append(message);
    // eslint-disable-next-line no-console
    console.warn('Asset Viewer block requires a valid AEM Assets viewer link.', block);
    return;
  }

  const label = source.textContent.trim();
  const frame = document.createElement('iframe');
  frame.src = source.href;
  frame.title = label && label !== source.href ? label : 'Interactive asset viewer';
  frame.loading = 'lazy';
  frame.allow = 'fullscreen; xr-spatial-tracking';
  frame.allowFullscreen = true;

  const viewport = document.createElement('div');
  viewport.className = 'asset-viewer-viewport';
  viewport.append(frame);

  const fallback = document.createElement('p');
  fallback.className = 'asset-viewer-fallback';
  source.textContent = 'Open viewer in a new tab';
  source.target = '_blank';
  source.rel = 'noopener noreferrer';
  source.classList.remove('button', 'primary', 'secondary', 'accent');
  fallback.append(source);
  block.replaceChildren(viewport, fallback);
}
