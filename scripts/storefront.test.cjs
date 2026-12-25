const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const el = React.createElement;
const product = {
  id: 'test',
  slug: 'test',
  price: 123400,
  stock: 3,
  name: 'Sample item',
  category: 'men',
  categoryLabel: 'Men',
  colors: ['Onyx', 'White'],
  sizes: ['S', 'M'],
  images: ['/images/sample one.jpg'],
  featured: true,
  tagline: 'Tag',
  description: 'Details',
  material: 'Cotton',
  careInstructions: 'Cool wash',
};
let cart = [];
const mocks = {
  'server-only': {},
  'next/link': ({ href, children, ...props }) => el('a', { href, ...props }, children),
  'next/image': ({ src, alt }) => el('img', { src, alt }),
  'next/navigation': {
    useRouter: () => ({}),
    usePathname: () => '/test',
    useSearchParams: () => new URLSearchParams(),
  },
  '@/services/productService': {},
  '@/services/categoryService': { BASELINE_CATEGORIES: [] },
  '@/services/settingsService': {
    DEFAULT_STORE_SETTINGS: { ordersEnabled: true },
    calculateDeliveryFee: () => 0,
  },
  '@/app/actions/orders': {},
  '../context/CartContext': {
    useCart: () => ({ isCartOpen: true, cartItems: cart, totalCartCount: cart.length }),
  },
};
const cache = new Map();
// Load the TS sources in memory. No Firebase, external network or browser credentials.
function source(name, dir = process.cwd()) {
  if (Object.hasOwn(mocks, name)) return mocks[name];
  if (!name.startsWith('.') && !name.startsWith('@/')) return require(name);
  const file = path.resolve(dir, name.replace(/^@\//, process.cwd() + '/'));
  if (file.endsWith('.json')) return require(file);
  if (cache.has(file)) return cache.get(file);
  const out = {};
  cache.set(file, out);
  const input = fs.readFileSync(file + (fs.existsSync(file + '.ts') ? '.ts' : '.tsx'), 'utf8');
  const { outputText } = ts.transpileModule(input, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  });
  const mod = new (require('node:module').Module)(file);
  mod.require = (id) => source(id, path.dirname(file));
  mod.exports = out;
  mod._compile(outputText, file);
  return out;
}
const { pages, publicContent, defaultContent } = source('./lib/storefront/content');
const { validate, requestPage } = source('./lib/storefront/public');
const { tokens } = source('./lib/storefront/tokens');
const defaults = (id) => publicContent(id, defaultContent(id));
const docs = Object.fromEntries(Object.keys(pages).map((id) => [id, defaults(id)]));
const component = (file, name = file) => source('./app/components/' + file)[name];
const { Content } = source('./app/components/Content');
function render(id, child, doc = docs[id], failed = new Set()) {
  return renderToStaticMarkup(
    el(Content.Provider, { value: { docs: { ...docs, [id]: doc }, id, failed, reject: () => {} } }, child),
  );
}
test('every registry document round-trips, every visible and disabled field has a registered binding', () => {
  const bindings = require('./storefront-bindings.json');
  const ids = new Set();
  for (const [id, page] of Object.entries(pages)) {
    const before = defaults(id);
    assert.deepEqual(validate(id, before), before);
    const family = id.startsWith('article-')
      ? 'article'
      : page.template || (id === 'products' ? 'shop' : id);
    const spec = bindings[family];
    assert.ok(spec, id);
    ids.add(family);
    const actual = Object.fromEntries(
      Object.entries(page.sections).map(([key, s]) => [
        key,
        [Object.keys(s.fields).join(' '), Object.keys(s.items?.[0] || {}).join(' ')]
          .filter(Boolean)
          .join(' | '),
      ]),
    );
    assert.deepEqual(actual, spec.sections, id);
    const files = spec.files.map((file) => fs.readFileSync(file, 'utf8')).join('\n');
    for (const [key, fields] of Object.entries(actual)) {
      assert.ok(files.includes(key), id + '.' + key);
      for (const field of fields.split(/\s+/).filter((w) => w && w !== '|')) {
        const base = field.replace(/(Placeholder|Description)$/, '');
        assert.ok(
          files.includes(field) ||
            (base !== field && files.includes(base) && files.includes(field.slice(base.length))),
          id + '.' + key + '.' + field,
        );
      }
    }
    if (page.path.startsWith('/')) {
      const file =
        'app' +
        (page.path === '/' ? '' : page.path.replace(/^\/journal\/.+/, '/journal/[slug]')) +
        '/page.tsx';
      const route = fs.readFileSync(file, 'utf8');
      assert.ok(
        route.includes('Frame') &&
          route.includes('generateMetadata') &&
          route.includes(family === 'article' ? 'article-' : id),
        id,
      );
    }
  }
  assert.equal(ids.size, Object.keys(bindings).length);
});
test('authoritative partial responses, ordered IDs, invalid fields and URLs', () => {
  const v = defaults('home');
  delete v.sections.statement;
  v.sections.categories.items = [];
  v.sections.hero.items.reverse();
  delete v.sections.hero.fields.note;
  assert.deepEqual(validate('home', v), v);
  assert.deepEqual(
    validate('global', { schema: 1, id: 'global', sections: { footer: { fields: {}, items: [] } } })
      .sections.footer.fields,
    {},
  );
  for (const patch of [{ id: 'shop' }, { schema: 2 }, { sections: [] }, { sections: { x: {} } }])
    assert.throws(() => validate('home', { ...v, ...patch }));
  for (const value of [
    42,
    null,
    'javascript:alert(1)',
    '//x',
    'http://example.org',
    'https://a:b@x.org',
    '/a\\b',
  ]) {
    const copy = structuredClone(v);
    copy.sections.hero.items[0].fields.image = value;
    assert.throws(() => validate('home', copy));
  }
  for (const items of [null, 'bad', [...v.sections.hero.items, ...v.sections.hero.items]])
    assert.throws(() => validate('home', { ...v, sections: { hero: { fields: {}, items } } }));
  assert.equal(
    tokens('{name} {amount} {count} {year}', { name: '<b>', amount: 'LKR', count: 3, year: 2026 }),
    '<b> LKR 3 2026',
  );
});
test('allowlist, GET only, no-store, timeout and fallbacks', async () => {
  const orig = global.fetch;
  try {
    let calls = 0;
    global.fetch = async (url, opts) => {
      calls++;
      assert.equal(url.href, 'https://admin.example/api/content?page=home');
      assert.equal(opts.cache, 'no-store');
      assert.equal(opts.credentials, 'omit');
      assert.ok(opts.signal);
      return Response.json({ schema: 1, id: 'home', sections: {} });
    };
    await assert.rejects(requestPage('__proto__', 'https://admin.example'));
    assert.deepEqual((await requestPage('home')).page, defaults('home'));
    assert.equal(calls, 0);
    assert.deepEqual((await requestPage('home', 'https://admin.example')).page.sections, {});
    assert.equal(calls, 1);
    for (const response of [new Response('', { status: 500 }), Response.json({ schema: 5 }), null]) {
      global.fetch = async () => {
        if (!response) throw Error('offline');
        return response;
      };
      assert.deepEqual((await requestPage('home', 'https://admin.example')).page, defaults('home'));
    }
  } finally {
    global.fetch = orig;
  }
});
test('render every screen with defaults, each section off, each section alone, and no sections', () => {
  const screens = {
    home: 'Home',
    product: 'PDP',
    shop: 'ProductsPage',
    products: 'ProductsPage',
    global: 'Header',
    shopping: 'ProductCard',
    drawer: 'CartDrawer',
    journal: 'Journal',
    search: 'SearchModal',
  };
  for (const [id, page] of Object.entries(pages)) {
    const name = screens[id];
    const screen = name
      ? component(name)
      : page.template
        ? component('CollectionPage')
        : id.startsWith('article-')
          ? component('Journal', 'Article')
          : fs.existsSync('app/' + id + '/Screen.tsx')
            ? source('./app/' + id + '/Screen').default
            : component('Information');
    const child = el(screen, {
      collectionKey: page.template ? id.slice('collection-'.length) : undefined,
      initialProducts: [product],
      product,
      isOpen: true,
      onClose: () => {},
    });
    const doc = defaults(id);
    const html = render(id, child);
    assert.ok(html.length, id);
    for (const [key, section] of Object.entries(doc.sections)) {
      const copy = structuredClone(doc);
      delete copy.sections[key];
      render(id, child, copy);
      render(id, child, { ...doc, sections: { [key]: section } });
      if (section.items.length) {
        for (const items of [[], section.items.slice(-1), section.items.toReversed()]) {
          const edited = structuredClone(doc);
          edited.sections[key].items = items;
          render(id, child, validate(id, edited));
        }
      }
    }
    assert.doesNotMatch(
      render(id, child, { ...doc, sections: {} }),
      /<(button|img|a |input|h1|h2|p>|form|table)/,
      id,
    );
    assert.equal(render(id, child), html);
  }
});
if (process.env.CHECK_PUBLIC_CONTENT === '1') {
  test('published pages conform to the storefront contract', async () => {
    const ids = Object.keys(pages);
    const changed = [];
    for (let offset = 0; offset < ids.length; offset += 5) {
      await Promise.all(
        ids.slice(offset, offset + 5).map(async (id) => {
          const origin = 'https://admin.axivers.com';
          const response = await fetch(origin + '/api/content?' + new URLSearchParams({ page: id }), {
            credentials: 'omit',
            redirect: 'error',
            cache: 'no-store',
            signal: AbortSignal.timeout(15000),
          });
          assert.equal(response.status, 200, id);
          const page = validate(id, await response.json());
          const baseline = defaults(id);
          const keys = Object.keys(pages[id].sections);
          const diff = keys.filter(
            (k) => !require('node:util').isDeepStrictEqual(page.sections[k], baseline.sections[k]),
          );
          if (diff.length) changed.push([id, diff]);
        }),
      );
    }
    console.log('Validated documents', ids.length, 'Published differences', JSON.stringify(changed));
  });
}
test('cleared overrides remain empty and disabled overrides retain product metadata', async () => {
  const { metadata } = source('./lib/storefront/server');
  const original = global.fetch;
  const origin = process.env.AXIVERS_ADMIN_ORIGIN;
  const home = defaults('home');
  home.sections.metadata = { fields: {}, items: [] };
  process.env.AXIVERS_ADMIN_ORIGIN = 'https://admin.example';
  global.fetch = async (url) => {
    const id = url.searchParams.get('page');
    return Response.json(id === 'home' ? home : defaults(id));
  };
  try {
    const cleared = await metadata('home');
    assert.equal(cleared.title, null);
    assert.equal(cleared.description, null);
    assert.deepEqual(cleared.openGraph.images, []);
    const detail = await metadata('product', product);
    assert.match(detail.title, /Sample item/);
    assert.equal(detail.description, product.description);
  } finally {
    global.fetch = original;
    if (origin === undefined) delete process.env.AXIVERS_ADMIN_ORIGIN;
    else process.env.AXIVERS_ADMIN_ORIGIN = origin;
  }
});
test('all collection banners support image-only, copy-only and empty layouts', () => {
  for (const [id, page] of Object.entries(pages)) {
    if (!page.template) continue;
    const child = el(component('CollectionPage'), { collectionKey: id.slice('collection-'.length) });
    const banner = { fields: { image: '/images/banner.jpg' }, items: [] };
    const doc = { schema: 1, id, sections: { banner } };
    const check = () => render(id, child, validate(id, doc));
    assert.match(check(), /<img/);
    assert.doesNotMatch(check(), /space-y-3/);
    banner.fields = { title: 'Collection name' };
    assert.match(check(), /Collection name/);
    assert.doesNotMatch(check(), /<img/);
    banner.fields = {};
    assert.doesNotMatch(check(), /cms-columns/);
  }
});
test('contact details and form collapse independently without leftover icons or fields', () => {
  const child = el(source('./app/contact/Screen').default);
  const doc = defaults('contact');
  const section = doc.sections;
  const check = () => render('contact', child, validate('contact', doc));
  assert.equal((check().match(/class="contact-detail"/g) || []).length, 5);
  section.social = { fields: {}, items: [] };
  assert.equal((check().match(/class="contact-detail"/g) || []).length, 4);
  delete section.form.fields.phone;
  delete section.form.fields.phonePlaceholder;
  assert.doesNotMatch(check(), /type="tel"/);
  assert.match(check(), /<select/);
  section.subjects.items = [];
  assert.doesNotMatch(check(), /contact-options|<select/);
  const form = section.form;
  delete section.form;
  assert.doesNotMatch(check(), /<form|contact-panel/);
  doc.sections = { form };
  assert.match(check(), /<form/);
  assert.doesNotMatch(check(), /contact-details/);
  doc.sections = {};
  assert.equal(check(), '');
});
test('hero removal, zero, single, failure, no links, long labels, restored defaults', () => {
  const child = el(component('Hero'));
  const doc = defaults('home'),
    hero = doc.sections.hero;
  assert.match(render('home', child), /Previous campaign/);
  hero.items = hero.items.slice(0, 1);
  const slide = hero.items[0].fields;
  assert.doesNotMatch(render('home', child, doc), /hero-dots|hero-arrow/);
  for (const [target, key] of [
    [slide, 'title'],
    [slide, 'description'],
    [slide, 'image'],
    [slide, 'button'],
    [slide, 'href'],
    [hero.fields, 'secondaryButton'],
    [hero.fields, 'secondaryHref'],
  ]) {
    const val = target[key];
    delete target[key];
    const html = render('home', child, doc);
    assert.ok(!html.includes(val), key);
    target[key] = val;
  }
  assert.doesNotMatch(
    render('home', child, doc, new Set([slide.image])),
    /campaign-shade|campaign-backdrop/,
  );
  slide.title = '<em>unsafe</em>' + 'x'.repeat(600);
  assert.match(render('home', child, doc), /&lt;em&gt;/);
  hero.items = [];
  assert.equal(render('home', child, doc), '');
  assert.match(render('home', child), /hero-arrow/);
});
test('footer, functional sections, variants, quantity limits and guarded checkout', () => {
  const footer = el(component('Footer')),
    global = defaults('global');
  assert.match(render('global', footer), /footer-brand/);
  delete global.sections.footer;
  assert.equal(render('global', footer, global), '');
  const { canCheckout } = source('./app/components/OrderForm');
  for (const id of ['checkout', 'drawer']) {
    const f = Object.fromEntries(Object.entries(docs[id].sections).map(([k, v]) => [k, v.fields]));
    assert.ok(canCheckout(f));
    for (const key of ['shipping', 'payment', 'submit'])
      assert.ok(!canCheckout({ ...f, [key]: undefined }));
    assert.ok(!canCheckout({ ...f, payment: { title: 'Cash' } }));
  }
  const card = el(component('ProductCard'), { product });
  assert.match(render('shopping', card), /1,234/);
  const shopping = defaults('shopping');
  delete shopping.sections.price;
  assert.doesNotMatch(render('shopping', card, shopping), /1,234/);
  const home = defaults('home');
  delete home.sections.arrivals;
  const result = render('home', el(component('Home'), { initialProducts: [product] }), home);
  assert.doesNotMatch(result, /collection-arrivals/);
  assert.match(result, /collection-compact/);
  for (const quantity of [1, 2, 3]) {
    cart = [{ ...product, quantity, size: 'M', image: product.images[0] }];
    const html = render('drawer', el(component('CartDrawer')));
    const buttons = html.match(/<button[^>]+quantity-button[^>]*>/g);
    assert.deepEqual(
      buttons.map((b) => b.includes('disabled')),
      [quantity === 1, quantity === 3],
    );
  }
  cart = [];
});

test('zero or one slide and chart rows recompute controls and columns', () => {
  const slider = component('ProductSlider');
  assert.equal(render('home', el(slider, { label: 'Test' })), '');
  assert.doesNotMatch(render('home', el(slider, { label: 'Test' }, el('span', {}, 'one'))), /<button/);
  const chart = defaults('size-guide');
  delete chart.sections.chart.fields.fit;
  chart.sections.chart.items = chart.sections.chart.items.slice(0, 1);
  const html = render('size-guide', el(component('Information')), chart);
  assert.equal((html.match(/<th /g) || []).length, 3);
  assert.equal((html.match(/<td /g) || []).length, 3);
  chart.sections.chart.items = [];
  assert.doesNotMatch(render('size-guide', el(component('Information')), chart), /<table/);
});
test('checkout columns and bank confirmation respect visibility, method IDs and totals', () => {
  const form = component('OrderForm'),
    success = component('OrderForm', 'Success');
  cart = [{ ...product, quantity: 1, size: 'S' }];
  const props = {
    totals: { subtotal: 123400, delivery: 0, total: 123400, count: 1, settings: { ordersEnabled: true } },
    done: () => {},
  };
  const child = el(form, props);
  const full = render('checkout', child);
  assert.match(full, /Place Order/);
  assert.equal((full.match(/type="radio"/g) || []).length, 3);
  for (const keys of [
    ['shipping', 'payment', 'notes'],
    ['items', 'summary', 'submit'],
    ['payment'],
    ['shipping'],
  ]) {
    const copy = defaults('checkout');
    for (const key of keys) delete copy.sections[key];
    const html = render('checkout', child, copy);
    assert.doesNotMatch(html, /Place Order/);
    if (keys.includes('shipping')) assert.doesNotMatch(html, /autocomplete="name"/i);
    if (keys.includes('items')) assert.doesNotMatch(html, /Sample item/);
  }
  const edited = defaults('checkout');
  delete edited.sections.payment.fields.cash;
  edited.sections.payment.fields.bank = 'Cash on delivery';
  const html = render('checkout', child, edited);
  assert.doesNotMatch(html, / checked=/);
  assert.match(html, /type="submit" disabled/);
  const receipt = {
    number: 'AXV-TEST',
    method: 'bank_transfer',
    total: 123400,
    phone: '',
    name: 'Fixture',
  };
  const confirmed = render('checkout', el(success, { receipt }));
  assert.match(confirmed, /AXV-TEST/);
  assert.match(confirmed, /1,234.00/);
  assert.match(confirmed, /Commercial Bank of Ceylon/);
  cart = [];
});
test('empty shell, header/footer gates, edited article and independent card actions', () => {
  const global = defaults('global');
  delete global.sections.header;
  assert.equal(render('global', el(component('Header')), global), '');
  const home = defaults('home');
  const category = home.sections.categories.items[0];
  category.fields.title = 'Edited label';
  delete category.fields.href;
  home.sections.categories.items = [category];
  const cards = render('home', el(component('HomeSections', 'ShopCategories')), home);
  assert.match(cards, /Edited label/);
  assert.doesNotMatch(cards, /href="\/collections\/men"/);
  const id = 'article-' + home.sections.discovery.items[0].fields.article;
  const article = docs[id].sections.header.fields;
  const saved = article.title;
  article.title = 'Current article name';
  assert.match(render('home', el(component('EditorialDiscovery'))), /Current article name/);
  article.title = saved;
});
