import { ANIMALS } from '../data/animal-catalog.js';
import { MODEL_ASSIGNMENTS, MODEL_COVERAGE } from '../data/animal-models.js';

export class WildlifeIndex {
  constructor() {
    this.el = id => document.getElementById(id);
    this.el('openWildlife').onclick = () => this.open();
    this.el('speciesSearch').addEventListener('input', () => this.render());
  }

  open() {
    this.el('wildlifeScreen').classList.add('active');
    this.render();
  }

  render() {
    const query = this.el('speciesSearch').value.trim().toLowerCase();
    const list = this.el('speciesList');
    list.replaceChildren();

    const summary = document.createElement('div');
    summary.className = 'species-summary';
    summary.textContent = `${MODEL_COVERAGE.species} SPECIES · ${MODEL_COVERAGE.exactBothSexes} EXACT FOR BOTH SEXES · ${MODEL_COVERAGE.related} NEED EXACT-SPECIES SOURCES`;
    list.append(summary);

    for (const animal of ANIMALS.filter(item =>
      `${item.name} ${item.region} ${item.habitats.join(' ')}`.toLowerCase().includes(query))) {
      const row = document.createElement('div');
      row.className = 'species-row';
      const name = document.createElement('strong');
      name.textContent = animal.name;
      const region = document.createElement('small');
      region.textContent = `${animal.region} · ${animal.category}`;
      const habitat = document.createElement('small');
      habitat.textContent = `HOME HABITATS: ${animal.habitats.join(' / ')}`;
      const assignment = MODEL_ASSIGNMENTS[animal.id];
      const model = document.createElement('small');
      const male = assignment?.maleAccuracy || assignment?.accuracy || 'unassigned';
      const female = assignment?.femaleAccuracy || assignment?.accuracy || 'unassigned';
      const exact = male === 'species-specific' && female === 'species-specific';
      model.textContent = assignment
        ? `${exact ? 'EXACT SPECIES' : `MALE: ${male.toUpperCase()} · FEMALE: ${female.toUpperCase()}`} · ${assignment.animated ? 'ANIMATED SOURCE' : 'STATIC SOURCE'} · ${assignment.license}`
        : 'MODEL SOURCE NOT ASSIGNED';
      model.title = [assignment?.sourceName, assignment?.notes, assignment?.provider].filter(Boolean).join(' · ');
      row.append(name, region, habitat, model);

      if (!exact) {
        const search = document.createElement('button');
        search.className = 'model-search-btn';
        search.type = 'button';
        search.textContent = 'SEARCH FREE CC0 MODEL';
        search.addEventListener('click', async () => {
          search.disabled = true;
          search.textContent = 'SEARCHING PUBLIC CATALOGUES…';
          try {
            const response = await fetch(`/api/models/animal?id=${encodeURIComponent(animal.id)}`, {
              headers: { accept: 'application/json' }, cache: 'no-store'
            });
            if (!response.ok) throw new Error(`Search failed (${response.status})`);
            const result = await response.json();
            if (result?.found && result.exactSpecies && result.license === 'CC0 1.0 Universal') {
              model.textContent = `EXACT CC0 SOURCE FOUND · ${result.title} · ${result.animated ? 'ANIMATED' : 'STATIC'} · READY FOR LOAD`;
              model.title = `${result.url} · ${result.sourcePage || ''}`;
              search.textContent = 'EXACT SOURCE FOUND';
            } else {
              search.textContent = 'NO EXACT CC0 SOURCE FOUND';
              model.textContent = 'CURRENT MODEL RETAINED · NO EXACT NAME MATCH IN CHECKED CATALOGUES';
              search.disabled = false;
            }
          } catch (error) {
            search.disabled = false;
            search.textContent = 'RETRY FREE MODEL SEARCH';
            model.textContent = `SEARCH UNAVAILABLE · ${error.message}`;
          }
        });
        row.append(search);
      }
      list.append(row);
    }
  }
}
