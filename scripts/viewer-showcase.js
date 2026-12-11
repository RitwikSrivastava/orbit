import { readBlockConfig } from './aem.js';

/**
 * Gives viewer-only pages a gallery layout without changing mixed-content pages.
 * Run after section and block decoration.
 */
export default function decorateViewerShowcase(main) {
  const sections = main.querySelectorAll(':scope > .section');
  if (main.children.length !== 1 || sections.length !== 1) return;
  const [section] = sections;
  const viewers = [...section.querySelectorAll(':scope > .asset-viewer-wrapper > .asset-viewer')];
  if (viewers.length < 2) return;

  const isGalleryContent = [...section.children].every((wrapper) => {
    if (wrapper.classList.contains('asset-viewer-wrapper')) return true;
    if (wrapper.classList.contains('section-metadata-wrapper')) return true;
    return wrapper.classList.contains('default-content-wrapper')
      && wrapper.children.length === 1
      && wrapper.firstElementChild.matches('p, h2, h3')
      && !wrapper.querySelector('a, img, picture, button')
      && wrapper.nextElementSibling?.classList.contains('asset-viewer-wrapper');
  });
  if (!isGalleryContent) return;

  main.classList.add('viewer-showcase');
  section.classList.add('viewer-gallery');
  const metadata = section.querySelector(':scope > .section-metadata-wrapper > .section-metadata');
  if (metadata) {
    const { style } = readBlockConfig(metadata);
    if (typeof style === 'string' && style.split(',').some((value) => value.trim() === 'viewer-grid')) {
      section.classList.add('viewer-grid');
    }
    metadata.parentElement.remove();
  }
  section.id = section.id || 'viewer-gallery';
  section.setAttribute('role', 'region');
  section.setAttribute('aria-label', 'Interactive asset collection');

  const intro = document.createElement('section');
  intro.className = 'viewer-showcase-intro';
  intro.setAttribute('aria-labelledby', 'viewer-showcase-title');
  intro.innerHTML = `
    <div class="viewer-showcase-eyebrow"><span></span> A new perspective on every asset</div>
    <div class="viewer-showcase-story">
      <h1 id="viewer-showcase-title">Every angle.<br>Every <em>detail.</em></h1>
      <div class="viewer-showcase-summary">
        <p>Get closer. Turn it around.<br>See it come to life.</p>
        <p>Explore a collection of immersive media experiences. Go beyond the image and discover the details that make a difference.</p>
        <a class="viewer-showcase-cta">Explore the viewers <span aria-hidden="true">&darr;</span></a>
      </div>
    </div>
    <div class="viewer-showcase-collection">
      <p>The collection <span class="viewer-showcase-count"></span></p>
      <p>Less watching. More exploring.</p>
    </div>
    <nav class="viewer-showcase-index" aria-label="Jump to a viewer"></nav>`;
  intro.querySelector('.viewer-showcase-cta').href = `#${section.id}`;
  intro.querySelector('.viewer-showcase-count').textContent = String(viewers.length).padStart(2, '0');

  const index = intro.querySelector('.viewer-showcase-index');
  viewers.forEach((viewer, i) => {
    const wrapper = viewer.parentElement;
    const labelWrapper = wrapper.previousElementSibling;
    const label = labelWrapper?.classList.contains('default-content-wrapper')
      ? labelWrapper.textContent.trim() : '';
    const source = viewer.querySelector('a[href]');
    const sourceLabel = source?.textContent.trim();
    viewer.dataset.viewerTitle = label || (sourceLabel && sourceLabel !== source.href
      ? sourceLabel : `Asset viewer ${i + 1}`);
    viewer.dataset.viewerNumber = String(i + 1).padStart(2, '0');
    viewer.id = viewer.id || `asset-viewer-${i + 1}`;
    if (labelWrapper?.classList.contains('default-content-wrapper')) labelWrapper.remove();

    const link = document.createElement('a');
    link.href = `#${viewer.id}`;
    const number = document.createElement('span');
    number.textContent = viewer.dataset.viewerNumber;
    const title = document.createElement('span');
    title.textContent = viewer.dataset.viewerTitle;
    link.append(number, title);
    index.append(link);
  });

  main.prepend(intro);
}
