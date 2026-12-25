const assert = require('node:assert/strict');
const { pages } = require('../lib/storefront/defaults.json');
const origin = process.argv[2] || 'https://axis.axivers.com';
const routes = Object.values(pages)
  .filter(({ path }) => path.startsWith('/'))
  .map(({ path }) => path.replace('[slug]', 'flagship-tee-black'));

async function verify(path) {
  const response = await fetch(new URL(path, origin), {
    redirect: 'error',
    credentials: 'omit',
    signal: AbortSignal.timeout(30000),
  });
  assert.equal(response.status, 200, path);
  const html = await response.text();
  const source = html.match(/<main [^>]*data-content-source="([^"]+)"/)?.[1];
  assert.equal(source, 'admin', `${path} received ${source || 'no content marker'}`);
  assert.match(response.headers.get('cache-control') || '', /no-store|no-cache|private/);
  assert.doesNotMatch(html, /id="__next_error__"/);
  console.log('OK', path, response.headers.get('x-vercel-cache') || '');
}

(async () => {
  let failures = 0;
  for (let i = 0; i < routes.length; i += 4) {
    const batch = routes.slice(i, i + 4);
    const results = await Promise.allSettled(batch.map(verify));
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        console.error(batch[index], result.reason.message);
        failures++;
      }
    });
  }
  console.log(`${routes.length - failures}/${routes.length} routes used admin content`);
  if (failures) process.exitCode = 1;
})();
