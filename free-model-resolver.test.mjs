import test from 'node:test';
import assert from 'node:assert/strict';
import { FreeAnimalModelResolver, clearFreeAnimalModelCacheForTests } from '../server/FreeAnimalModelResolver.mjs';

function jsonResponse(payload) {
  return { ok: true, status: 200, json: async () => payload };
}

test('free model resolver returns an exact CC0 model from the public animated catalogue', async () => {
  clearFreeAnimalModelCacheForTests();
  const calls = [];
  const fetcher = async url => {
    calls.push(String(url));
    if (String(url).includes('3dassets.dev')) return jsonResponse({ results: [] });
    return jsonResponse({
      license: 'CC0 1.0 (public domain)',
      packs: [{ name: 'Test animals', rigged: true, models: [{
        id: 'dingo', name: 'Dingo', url: 'https://gobkit.com/freebies/animal007/Dingo.glb',
        license: 'CC0 1.0 (public domain)', rigged: true, animations: [{ name: 'walk' }]
      }] }]
    });
  };
  const result = await new FreeAnimalModelResolver(fetcher).resolve('dingo_wild_dog');
  assert.equal(result.found, true);
  assert.equal(result.exactSpecies, true);
  assert.equal(result.license, 'CC0 1.0 Universal');
  assert.equal(result.animated, true);
  assert.match(result.url, /Dingo\.glb$/);
  assert.ok(calls.some(url => url === 'https://gobkit.com/api/free'));
});

test('free model resolver never relabels a related species or accepts a non-CC0 asset', async () => {
  clearFreeAnimalModelCacheForTests();
  const fetcher = async url => {
    if (String(url).includes('3dassets.dev')) return jsonResponse({ results: [{
      title: 'Gazelle', cdnUrl: 'https://cdn.3dassets.dev/assets/123/v1/model.glb', license: 'CC BY 4.0', status: 'published'
    }] });
    return jsonResponse({ packs: [{ rigged: true, models: [{
      id: 'gazelle', name: 'Gazelle', url: 'https://gobkit.com/freebies/animal/Gazelle.glb',
      license: 'CC0 1.0 (public domain)', rigged: true
    }] }] });
  };
  const result = await new FreeAnimalModelResolver(fetcher).resolve('pronghorn');
  assert.equal(result.found, false);
  assert.equal(result.exactSpecies, false);
});

test('free model resolver follows an exact 3DAssets slug and verifies its detailed CC0 license', async () => {
  clearFreeAnimalModelCacheForTests();
  const calls = [];
  const fetcher = async url => {
    const value = String(url); calls.push(value);
    if (value.includes('3dassets.dev/api/v1/assets?')) {
      return jsonResponse({ results: [{ title: 'Red fox', slug: 'red-fox', status: 'published' }] });
    }
    if (value.endsWith('/red-fox')) {
      return jsonResponse({ asset: {
        title: 'Red fox', slug: 'red-fox', status: 'published',
        cdnUrl: 'https://cdn.3dassets.dev/assets/8765/v2/model.glb',
        license: { name: 'CC0 1.0 Universal', slug: 'cc0-1.0' },
        stats: { animations: [] }
      } });
    }
    return jsonResponse({ packs: [] });
  };
  const result = await new FreeAnimalModelResolver(fetcher).resolve('red_fox');
  assert.equal(result.found, true);
  assert.equal(result.exactSpecies, true);
  assert.equal(result.animated, false);
  assert.equal(result.license, 'CC0 1.0 Universal');
  assert.equal(result.url, 'https://cdn.3dassets.dev/assets/8765/v2/model.glb');
  assert.ok(calls.some(url => url.endsWith('/red-fox')));
});

test('free model resolver rejects unrelated exact-title false positives and unverified licenses', async () => {
  clearFreeAnimalModelCacheForTests();
  const fetcher = async url => {
    const value = String(url);
    if (value.includes('3dassets.dev/api/v1/assets?')) return jsonResponse({ results: [{ title: 'Red fox', slug: 'red-fox', status: 'published' }] });
    if (value.endsWith('/red-fox')) return jsonResponse({ asset: {
      title: 'Red fox', slug: 'red-fox', status: 'published',
      cdnUrl: 'https://cdn.3dassets.dev/assets/123/v1/model.glb',
      license: { name: 'Standard License', slug: 'standard' }
    } });
    return jsonResponse({ packs: [] });
  };
  const result = await new FreeAnimalModelResolver(fetcher).resolve('red_fox');
  assert.equal(result.found, false);
});
