import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';

export class ModelLibrary {
  constructor() {
    this.loader = new GLTFLoader();
    this.cache = new Map();
    this.failures = new Set();
    this.loadedSources = new Set();
    this.discovery = new Map();
  }

  async load(url) {
    if (!url) throw new Error('No model URL');
    if (this.cache.has(url)) return await this.cache.get(url);
    const pending = this.loader.loadAsync(url).then(gltf => ({
      scene: gltf.scene, animations: gltf.animations || [], url
    }));
    this.cache.set(url, pending);
    try {
      const value = await pending;
      this.cache.set(url, value);
      this.failures.delete(url);
      this.loadedSources.add(url);
      return value;
    } catch (error) {
      this.cache.delete(url);
      this.failures.add(url);
      throw error;
    }
  }

  async instance(url) {
    const asset = await this.load(url);
    return { root: cloneSkeleton(asset.scene), animations: asset.animations, url: asset.url };
  }

  async loadFirst(urls) {
    const candidates = [...new Set((urls || []).filter(Boolean))];
    let lastError = null;
    for (const url of candidates) {
      try { return await this.load(url); }
      catch (error) { lastError = error; console.warn('Model source unavailable:', url, error.message); }
    }
    if (lastError) console.warn('No candidate model source loaded.');
    return null;
  }

  async findExactAnimalModel(animalId) {
    const cached = this.discovery.get(animalId);
    if (cached && cached.expires > Date.now()) return cached.value;
    const pending = fetch(`/api/models/animal?id=${encodeURIComponent(animalId)}`, {
      headers: { accept: 'application/json' }, cache: 'no-store'
    }).then(async response => {
      if (!response.ok) throw new Error(`Model discovery returned ${response.status}`);
      const result = await response.json();
      return result?.found && result?.exactSpecies && result?.license === 'CC0 1.0 Universal' ? result : null;
    });
    this.discovery.set(animalId, { value: pending, expires: Date.now() + 60_000 });
    try {
      const result = await pending;
      // Keep confirmed sources for a day. A no-match is rechecked after five
      // minutes so a temporary catalogue outage cannot permanently poison a slot.
      this.discovery.set(animalId, { value: result, expires: Date.now() + (result ? 24 * 60 * 60_000 : 5 * 60_000) });
      return result;
    } catch (error) {
      this.discovery.delete(animalId);
      console.warn(`Exact free model search unavailable for ${animalId}:`, error.message);
      return null;
    }
  }

  report() {
    return {
      loaded: this.loadedSources.size,
      failed: this.failures.size,
      attempted: this.loadedSources.size + this.failures.size,
      loadedUrls: [...this.loadedSources]
    };
  }
}
