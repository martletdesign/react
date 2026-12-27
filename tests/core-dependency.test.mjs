import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = file => readFile(new URL('../' + file, import.meta.url), 'utf8').then(JSON.parse);

test('the package, lockfile, installed Core and gallery use the same published dependency', async () => {
  const [manifest, lock, docs, gallery] = await Promise.all([
    read('package.json'),
    read('package-lock.json'),
    read('docs-release-lock.json'),
    read('examples/react-catalog/public/assets/css/core-styles.json'),
  ]);
  const name = manifest.name.replace(/\/react$/, '/core');
  const declared = manifest.dependencies[name];
  const installed = await read('node_modules/' + name + '/package.json');
  const entry = lock.packages['node_modules/' + name];
  assert.match(declared, /^\d+\.\d+\.\d+$/);
  assert.equal(lock.packages[''].dependencies[name], declared);
  assert.equal(entry.version, declared);
  assert.equal(installed.version, declared);
  assert.equal(installed.name, name);
  assert.equal(gallery.package, name);
  assert.equal(gallery.version, declared);
  assert.equal(gallery.source, declared);
  assert.deepEqual(docs.core, { name, version: declared, integrity: entry.integrity });
  assert.equal(new URL(entry.resolved).origin, 'https://registry.npmjs.org');
  assert.match(entry.integrity, /^sha512-/);
});
