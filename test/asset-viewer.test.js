import buildAssetViewerAutoBlocks, { isAssetViewerUrl } from '../scripts/asset-viewer.js';
import decorate from '../blocks/asset-viewer/asset-viewer.js';
import { buildBlock, decorateBlocks, decorateSections } from '../scripts/aem.js';

const viewerUrl = 'https://delivery-example.adobeaemcloud.com/adobe/assets/urn:aaid:aem:00000000-0000-0000-0000-000000000001/view';
let failures = 0;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function test(name, callback) {
  const result = document.createElement('li');
  try {
    callback();
    result.textContent = `PASS: ${name}`;
  } catch (error) {
    failures += 1;
    result.textContent = `FAIL: ${name}: ${error.message}`;
  }
  document.querySelector('#results').append(result);
}

function link(href = viewerUrl, label = 'Product viewer') {
  const source = document.createElement('a');
  source.href = href;
  source.textContent = label;
  return source;
}

test('Recognizes delivery viewer URLs and preserves optional parameters', () => {
  assert(isAssetViewerUrl(viewerUrl), 'Expected a delivery viewer URL');
  assert(isAssetViewerUrl(`${viewerUrl}/?preset=custom#view`), 'Expected optional URL parts');
  [
    viewerUrl.replace('https:', 'http:'),
    viewerUrl.replace('.com/', '.com.example.org/'),
    viewerUrl.replace('/view', '/original'),
    viewerUrl.replace('00000000-', 'invalid-'),
    // eslint-disable-next-line no-script-url
    'javascript:alert(1)',
    'not a URL',
  ].forEach((url) => assert(!isAssetViewerUrl(url), `Unexpected viewer URL: ${url}`));
});

test('Auto-blocks standalone links without modifying prose or existing blocks', () => {
  const main = document.createElement('main');
  main.innerHTML = `<div>
    <h2>Showcase</h2>
    <p><strong><a href="${viewerUrl}">Spin set</a></strong></p>
    <p>Read about <a href="${viewerUrl}">this asset</a>.</p>
    <p><a href="${viewerUrl}">One</a> <a href="${viewerUrl}">Two</a></p>
    <p><a href="https://example.org/">Other content</a></p>
    <div class="columns"><div><div><p><a href="${viewerUrl}">Column link</a></p></div></div></div>
    <div class="asset-viewer"><div><div><a href="${viewerUrl}">Authored viewer</a></div></div></div>
  </div>`;
  buildAssetViewerAutoBlocks(main);
  buildAssetViewerAutoBlocks(main);
  assert(main.querySelectorAll('.asset-viewer').length === 2, 'Expected one new block, no nesting');
  assert(main.querySelectorAll('p').length === 4, 'Expected other paragraphs to be preserved');
  assert(main.querySelector('.columns a'), 'Expected column link to remain');
  decorateSections(main);
  decorateBlocks(main);
  assert(main.querySelectorAll('.asset-viewer.block').length === 2, 'Expected loadable blocks');
});

test('Renders each authored URL unchanged with accessibility and fullscreen support', () => {
  const source = link(`${viewerUrl}?preset=custom#view`, 'Product spin set');
  source.className = 'button primary';
  const block = buildBlock('asset-viewer', { elems: [source] });
  decorate(block);
  const frame = block.querySelector('iframe');
  assert(frame.src === `${viewerUrl}?preset=custom#view`, 'Expected the authored URL unchanged');
  assert(frame.title === 'Product spin set', 'Expected descriptive frame title');
  assert(frame.loading === 'lazy' && frame.allowFullscreen, 'Expected lazy loading and fullscreen');
  assert(frame.allow.includes('xr-spatial-tracking'), 'Expected immersive viewer permission');
  const fallback = block.querySelector('.asset-viewer-fallback a');
  assert(fallback.href === frame.src && fallback.target === '_blank', 'Expected fallback link');
  assert(fallback.rel === 'noopener noreferrer', 'Expected safe new-tab link');
  assert(!fallback.classList.contains('button'), 'Expected a plain fallback link');
});

test('Provides a useful frame title for an unlabeled URL', () => {
  const block = buildBlock('asset-viewer', { elems: [link(viewerUrl, viewerUrl)] });
  decorate(block);
  assert(block.querySelector('iframe').title === 'Interactive asset viewer', 'Expected default title');
});

test('Finds the viewer after an optional author-supplied label cell', () => {
  const block = buildBlock('asset-viewer', [['URL', { elems: [link()] }]]);
  decorate(block);
  assert(block.querySelector('iframe').src === viewerUrl, 'Expected the viewer from the value cell');
});

test('Reports missing or invalid authored URLs without embedding them', () => {
  [buildBlock('asset-viewer', ''), buildBlock('asset-viewer', { elems: [link('https://example.org/')] })]
    .forEach((block) => {
      decorate(block);
      assert(!block.querySelector('iframe'), 'Expected no invalid frame');
      assert(block.querySelector('[role="status"]'), 'Expected an actionable authoring message');
    });
});

document.body.dataset.testStatus = failures ? 'failed' : 'passed';
