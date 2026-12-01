import { ANIMALS } from '../public/src/data/animal-catalog.js';

const ASSETS_API = 'https://3dassets.dev/api/v1/assets';
const GOBKIT_API = 'https://gobkit.com/api/free';
const cache = new Map();
const inFlight = new Map();
const TTL_MS = 24 * 60 * 60 * 1000;
let gobkitCatalog = null;
let gobkitExpires = 0;

function normalize(value = '') {
  return String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}

function aliasesFor(animal) {
  const raw = animal.name.replace(/\([^)]*\)/g, '').trim();
  const aliases = raw.split(/[\/|]/).map(x => x.trim()).filter(Boolean);
  const extras = {
    caribou_reindeer: ['caribou', 'reindeer'], elk: ['elk', 'wapiti'],
    wild_boar_feral_hog: ['wild boar', 'feral hog'], brown_bear_grizzly: ['brown bear', 'grizzly bear'],
    mountain_lion: ['mountain lion', 'puma'], gray_wolf: ['gray wolf', 'grey wolf'],
    cape_buffalo: ['cape buffalo', 'african buffalo'], feral_camel: ['feral camel', 'dromedary camel'],
    white_rhinoceros: ['white rhinoceros', 'white rhino'], black_rhinoceros: ['black rhinoceros', 'black rhino'],
    greater_rhea: ['greater rhea', 'rhea'], capybara: ['capybara'],
    south_american_tapir: ['south american tapir', 'brazilian tapir'], tasmanian_devil: ['tasmanian devil'],
    bobwhite_quail: ['bobwhite quail'], dingo_wild_dog: ['dingo'], caracal: ['caracal'],
    spotted_hyena: ['spotted hyena'], plains_zebra: ['plains zebra', 'burchell zebra'],
    african_elephant: ['african elephant', 'african bush elephant'],
    red_kangaroo: ['red kangaroo'], european_bison: ['european bison', 'wisent'],
    american_bison: ['american bison', 'american buffalo']
  };
  return [...new Set([...aliases, ...(extras[animal.id] || [])].map(normalize).filter(Boolean))];
}

function titleMatches(title, aliases) {
  const n = normalize(title);
  if (!n) return false;
  return aliases.some(alias => n === alias || n.startsWith(`${alias} `));
}

function unwrapAsset(payload) {
  return payload?.asset || payload?.data?.asset || payload?.data || payload?.result || payload;
}

function listAssets(payload) {
  const candidates = [payload?.assets, payload?.results, payload?.items, payload?.data?.assets, payload?.data?.results];
  return candidates.find(Array.isArray) || [];
}

function licenseText(value) {
  if (typeof value === 'string') return normalize(value);
  if (value && typeof value === 'object') return normalize(value.slug || value.id || value.name || value.code || '');
  return '';
}

function isCC0(value) {
  const text = licenseText(value);
  return text === 'cc0 1 0' || text === 'cc0 1 0 universal' || text === 'cc0 1 0 public domain'
    || text.includes('cc0 1 0');
}

function assetUrl(item) {
  return item?.cdnUrl || item?.cdn_url || item?.files?.glb?.url || item?.files?.glb?.cdnUrl || '';
}

function isSafe3DAssetsUrl(url) {
  return /^https:\/\/cdn\.3dassets\.dev\/assets\/\d+\/v\d+\/model\.glb$/i.test(url || '');
}

function gobkitLicense(model, pack, payload) {
  return model.license || pack.license || payload.license || '';
}

function pickGobkit(payload, aliases) {
  const matching = (payload?.packs || []).flatMap(pack => (pack.models || []).map(model => ({
    ...model, packName: pack.name, packRigged: pack.rigged,
    effectiveLicense: gobkitLicense(model, pack, payload)
  }))).filter(model => typeof model.url === 'string'
    && /^https:\/\/gobkit\.com\/freebies\/.+\.glb$/i.test(model.url)
    && isCC0(model.effectiveLicense)
    && titleMatches(model.name || model.id, aliases));
  if (!matching.length) return null;
  // Prefer rigged species models, then a static exact-name model. The index
  // records animation separately so static models are never represented as animated.
  matching.sort((a, b) => Number(Boolean(b.rigged || b.packRigged || b.animations?.length))
    - Number(Boolean(a.rigged || a.packRigged || a.animations?.length)));
  const item = matching[0];
  const animated = Boolean(item.rigged || item.packRigged || item.animations?.length);
  return {
    found: true, title: item.name || item.id, url: item.url, provider: 'Gobkit',
    license: 'CC0 1.0 Universal', animated,
    animationCount: (item.animations || []).length, triangles: null,
    sourcePage: item.page || 'https://gobkit.com/freebies'
  };
}

export class FreeAnimalModelResolver {
  constructor(fetcher = globalThis.fetch) { this.fetcher = fetcher; }

  async fetchJson(url, timeout = 6500) {
    const response = await this.fetcher(url, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(timeout)
    });
    if (!response.ok) throw new Error(`Asset catalogue returned ${response.status}`);
    return response.json();
  }

  async loadGobkit() {
    if (gobkitCatalog && gobkitExpires > Date.now()) return gobkitCatalog;
    const payload = await this.fetchJson(GOBKIT_API, 9000);
    gobkitCatalog = payload;
    gobkitExpires = Date.now() + TTL_MS;
    return payload;
  }

  async getComplete3DAsset(item) {
    let asset = unwrapAsset(item);
    const hasUrl = isSafe3DAssetsUrl(assetUrl(asset));
    const hasLicense = isCC0(asset.license || asset.licenseSlug);
    if (hasUrl && hasLicense) return asset;
    const slug = item?.slug || item?.assetSlug || asset?.slug;
    if (!slug) return null;
    try {
      const detail = await this.fetchJson(`${ASSETS_API}/${encodeURIComponent(slug)}`);
      asset = unwrapAsset(detail);
      if (!isSafe3DAssetsUrl(assetUrl(asset)) || !isCC0(asset.license || asset.licenseSlug)) return null;
      return asset;
    } catch (error) {
      console.warn(`Could not verify CC0 asset ${slug}:`, error.message);
      return null;
    }
  }

  async pick3DAssets(payload, aliases) {
    const candidates = listAssets(payload).filter(item =>
      titleMatches(item.title || item.name, aliases) && (!item.status || item.status === 'published'));
    for (const candidate of candidates.slice(0, 8)) {
      const item = await this.getComplete3DAsset(candidate);
      if (!item) continue;
      const animations = item.stats?.animations || item.animations || [];
      return {
        found: true, title: item.title || item.name,
        url: assetUrl(item), provider: '3DAssets.dev', license: 'CC0 1.0 Universal',
        animated: Array.isArray(animations) && animations.length > 0,
        animationCount: Array.isArray(animations) ? animations.length : 0,
        triangles: item.stats?.triangles || item.triangles || null,
        sourcePage: item.url || (item.slug ? `https://3dassets.dev/assets/${item.slug}` : 'https://3dassets.dev')
      };
    }
    return null;
  }

  async resolve(animalId) {
    const animal = ANIMALS.find(item => item.id === animalId);
    if (!animal) return null;
    const now = Date.now();
    const cached = cache.get(animalId);
    if (cached && cached.expires > now) return cached.value;
    if (inFlight.has(animalId)) return inFlight.get(animalId);
    const task = this.#search(animal).then(value => {
      cache.set(animalId, { value, expires: Date.now() + TTL_MS });
      return value;
    }).finally(() => inFlight.delete(animalId));
    inFlight.set(animalId, task);
    return task;
  }

  async #search(animal) {
    if (typeof this.fetcher !== 'function') return null;
    const aliases = aliasesFor(animal);
    const terms = aliases.slice(0, 4);
    const highDetail = (async () => {
      for (const term of terms) {
        try {
          const url = `${ASSETS_API}?q=${encodeURIComponent(term)}&category=animals&limit=100&sort=relevance`;
          const match = await this.pick3DAssets(await this.fetchJson(url), aliases);
          if (match) return match;
        } catch (error) {
          console.warn(`3DAssets search failed for ${animal.id}:`, error.message);
        }
      }
      return null;
    })();
    const animated = this.loadGobkit().then(payload => pickGobkit(payload, aliases)).catch(error => {
      console.warn('Gobkit model catalogue unavailable:', error.message);
      return null;
    });
    const [detailMatch, riggedMatch] = await Promise.all([highDetail, animated]);
    const match = detailMatch || riggedMatch;
    if (match) return { ...match, speciesId: animal.id, exactSpecies: true };
    return {
      found: false, exactSpecies: false, speciesId: animal.id,
      reason: 'No exact-name CC0 model was found in the checked public catalogues. The game keeps its clearly marked current model instead of renaming another species.'
    };
  }
}

export function clearFreeAnimalModelCacheForTests() {
  cache.clear(); inFlight.clear(); gobkitCatalog = null; gobkitExpires = 0;
}
