import { buildBlock } from './aem.js';

export function isAssetViewerUrl(href) {
  try {
    const url = new URL(href);
    return url.protocol === 'https:'
      && /^delivery-[a-z0-9-]+\.adobeaemcloud\.com$/i.test(url.hostname)
      && /^\/adobe\/assets\/urn:aaid:aem:[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\/view\/?$/i.test(url.pathname);
  } catch {
    return false;
  }
}

export default function buildAssetViewerAutoBlocks(main) {
  main.querySelectorAll(':scope > div > p').forEach((paragraph) => {
    const links = paragraph.querySelectorAll('a[href]');
    if (links.length !== 1 || paragraph.querySelector('picture, img, video, iframe, br')) return;
    const [link] = links;
    if (!isAssetViewerUrl(link.href)
      || paragraph.textContent.trim() !== link.textContent.trim()) return;

    paragraph.replaceWith(buildBlock('asset-viewer', { elems: [link] }));
  });
}
