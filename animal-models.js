import { ANIMALS } from './animal-catalog.js';

// Remote GLB sources are streamed at runtime. Sources are free under CC BY 4.0
// or CC0 1.0; provider and licence are recorded in the manifest and game index.
const V = (pack, file) => `https://vinish-models.pages.dev/${pack}/${file}.glb`;
const M = (pack, file) => `https://models.vinish.dev/${pack}/${file}.glb`;
const PACK = {
  deer: 'deer-elk-and-moose', safari: 'safari-animals', arctic: 'arctic-animals',
  wolves: 'wolves-and-foxes', bears: 'bears', cats: 'big-cats', birds: 'birds',
  small: 'rabbits-mice-and-squirrels', reptiles: 'lizards-and-reptiles',
  crocs: 'turtles-and-crocodiles', aussie: 'australian-animals', farm: 'farm-animals',
  ice: 'ice-age-animals', elephants: 'elephants-rhinos-and-hippos', low: 'low-poly-animals',
  wildlife: 'wildlife', raptors: 'eagles-hawks-and-owls'
};

const sources = Object.create(null);
function assign(ids, url, options = {}) {
  for (const id of ids.split(/\s+/).filter(Boolean)) {
    sources[id] = {
      male: url,
      female: options.female ? options.female : url,
      accuracy: options.accuracy || 'species-specific',
      animated: options.animated !== false,
      sourceName: options.sourceName || url.split('/').pop().replace(/\.glb$/i, '').replaceAll('-', ' '),
      notes: options.notes || ''
    };
  }
}
function assignSex(id, male, female, options = {}) {
  sources[id] = {
    male, female,
    accuracy: options.accuracy || 'species-specific',
    maleAccuracy: options.maleAccuracy || options.accuracy || 'species-specific',
    femaleAccuracy: options.femaleAccuracy || options.accuracy || 'species-specific',
    animated: options.animated !== false,
    sourceName: options.sourceName || id.replaceAll('_', ' '),
    notes: options.notes || ''
  };
}
const packUrl = (p, f) => V(p, f);

// Deer / elk / moose. These models contain their own antlers/horns. WILDRIFT
// deliberately adds no second antler mesh on top of an imported animal.
assignSex('white_tailed_deer', packUrl(PACK.deer, 'white-tailed-buck'), packUrl(PACK.deer, 'white-tailed-doe'));
assignSex('elk', packUrl(PACK.deer, 'bull-elk'), packUrl(PACK.deer, 'cow-elk'));
assignSex('moose', packUrl(PACK.deer, 'bull-moose'), packUrl(PACK.deer, 'cow-moose'));
assignSex('mule_deer', packUrl(PACK.deer, 'mule-deer-buck'), packUrl(PACK.deer, 'white-tailed-doe'), {accuracy:'family-match', maleAccuracy:'species-specific', femaleAccuracy:'family-match', notes:'Mule deer buck is exact; female slot uses the closest available doe model.'});
assignSex('caribou_reindeer', packUrl(PACK.deer, 'reindeer-bull'), packUrl(PACK.deer, 'white-tailed-doe'), {accuracy:'family-match', maleAccuracy:'species-specific', femaleAccuracy:'family-match', notes:'The source pack has a reindeer bull but no cow model.'});
assign('red_deer', packUrl(PACK.deer,'red-deer-stag'), {accuracy:'family-match', notes:'The pack has a red deer stag; female slot uses the same species mesh until a hind model is sourced.'});
assign('fallow_deer', packUrl(PACK.deer,'fallow-buck'), {accuracy:'family-match', notes:'Fallow buck source; no matching doe source in the pack.'});
assign('roe_deer siberian_roe_deer', packUrl(PACK.deer,'roe-deer-buck'), {accuracy:'family-match', notes:'Roe buck source; no doe source in this pack.'});
assign('sika_deer water_deer reevess_muntjac red_muntjac hog_deer red_brocket_deer sambar_deer chital barasingha rusa_deer siberian_musk_deer', packUrl(PACK.deer,'red-deer-stag'), {accuracy:'family-match', notes:'Closest available deer-family model; not a species-accurate mesh.'});

// Safari animals: exact species models in the published pack are individually mapped.
for (const [id,file] of Object.entries({
  greater_kudu:'greater-kudu', impala:'impala-ram', thomsons_gazelle:'thomsons-gazelle',
  springbok:'springbok', gemsbok:'gemsbok', sable_antelope:'sable-antelope', waterbuck:'waterbuck',
  common_eland:'common-eland', blue_wildebeest:'blue-wildebeest', cape_buffalo:'cape-buffalo',
  warthog:'warthog', spotted_hyena:'spotted-hyena'
})) assign(id, packUrl(PACK.safari,file));
assign('giant_eland', packUrl(PACK.safari,'common-eland'), {accuracy:'family-match'});
assign('black_wildebeest', packUrl(PACK.safari,'blue-wildebeest'), {accuracy:'family-match'});
assign('lesser_kudu nyala bushbuck mountain_nyala bongo red_hartebeest tsessebe_topi red_lechwe sitatunga common_reedbuck mountain_reedbuck common_duiker blue_duiker steenbok klipspringer dik_dik gerenuk grants_gazelle blesbok_bontebok fringe_eared_oryx roan_antelope blackbuck nilgai goitered_gazelle', packUrl(PACK.safari,'greater-kudu'), {accuracy:'family-match', notes:'Closest available safari antelope model; not exact for this species.'});
assign('pronghorn', packUrl(PACK.safari,'thomsons-gazelle'), {accuracy:'family-match', notes:'Gazelle silhouette is only a related ungulate fallback, not a pronghorn.'});
assign('plains_zebra', packUrl(PACK.wildlife,'zebra'));
assign('mountain_zebra', packUrl(PACK.wildlife,'zebra'), {accuracy:'family-match'});
assign('giraffe', packUrl(PACK.wildlife,'giraffe'));
assign('african_lion', packUrl(PACK.wildlife,'lion'));
assign('african_elephant', packUrl(PACK.elephants,'african-bush-elephant'));
assign('white_rhinoceros', packUrl(PACK.elephants,'white-rhino'));
assign('black_rhinoceros', packUrl(PACK.elephants,'black-rhino'));
assign('hippopotamus', packUrl(PACK.elephants,'common-hippo'));
assign('feral_camel', packUrl(PACK.wildlife,'camel'));

// Caprines, bovids and related large mammals: use true animal-family models,
// with the approximation clearly recorded rather than hiding it.
assign('bighorn_sheep dalls_sheep argali snow_sheep arapawa_ram', packUrl(PACK.farm,'ram'), {accuracy:'family-match', notes:'Ram model is a close sheep-family match, not an exact wild sheep.'});
assign('mountain_goat feral_goat', packUrl(PACK.farm,'goat'), {accuracy:'family-match', notes:'Domestic goat model used for wild goat relatives.'});
assign('aoudad mouflon urial', packUrl(PACK.farm,'ram'), {accuracy:'family-match'});
assign('alpine_chamois pyrenean_chamois alpine_ibex spanish_ibex siberian_ibex markhor bezoar_ibex east_caucasian_tur west_caucasian_tur himalayan_tahr blue_sheep takin', packUrl(PACK.farm,'goat'), {accuracy:'family-match', notes:'Closest available caprine model; exact species models still needed.'});
assign('american_bison european_bison muskox', packUrl(PACK.ice,'steppe-bison'), {accuracy:'family-match', notes:'Related bovid body form, not an extant bison or muskox species mesh.'});
assign('gaur banteng water_buffalo', packUrl(PACK.farm,'bull'), {accuracy:'family-match'});
assign('south_american_tapir', packUrl(PACK.farm,'donkey'), {accuracy:'family-match', notes:'Only a fallback quadruped source; visibly not a tapir.'});
assign('guanaco', packUrl(PACK.farm,'llama'), {accuracy:'family-match'});
assign('red_kangaroo', packUrl(PACK.aussie,'red-kangaroo'));

// Wild pigs and peccaries.
assign('wild_boar_feral_hog', packUrl(PACK.low,'wild-boar'), {accuracy:'species-specific', animated:false, notes:'Correct wild-boar silhouette, but this source is low-poly and static.'});
assign('warthog', packUrl(PACK.safari,'warthog'));
assign('javelina white_lipped_peccary bushpig giant_forest_hog babirusa bearded_pig', packUrl(PACK.safari,'warthog'), {accuracy:'family-match', notes:'Warthog is a related suid fallback, not the named species.'});

// Bears: the selected pack has six-move skinned models.
assign('brown_bear_grizzly', packUrl(PACK.bears,'grizzly-bear'));
assign('black_bear', packUrl(PACK.bears,'american-black-bear'));
assign('polar_bear', packUrl(PACK.bears,'polar-bear'));
assign('spectacled_bear', packUrl(PACK.bears,'spectacled-bear'));
assign('sloth_bear', packUrl(PACK.bears,'sun-bear'), {accuracy:'family-match'});
assign('asian_black_bear', packUrl(PACK.bears,'asian-black-bear'));
assign('malayan_sun_bear', packUrl(PACK.bears,'sun-bear'));

// Crocodilians and reptiles are static GLB poses in these packs. The game can
// move their root, but it does not pretend they have walk cycles.
assign('american_alligator', packUrl(PACK.crocs,'american-alligator'), {animated:false});
assign('black_caiman', packUrl(PACK.crocs,'spectacled-caiman'), {accuracy:'family-match', animated:false});
assign('nile_crocodile', packUrl(PACK.crocs,'nile-crocodile'), {animated:false});
assign('saltwater_crocodile', packUrl(PACK.crocs,'saltwater-crocodile'), {animated:false});
assign('mugger_crocodile', packUrl(PACK.crocs,'nile-crocodile'), {accuracy:'family-match', animated:false});
assign('reticulated_python', packUrl(PACK.reptiles,'monitor-lizard'), {accuracy:'family-match', animated:false, notes:'The available selected pack has lizard meshes, not a reticulated python.'});

// Big cats.
for (const [id,file] of Object.entries({
  tiger:'tiger', leopard:'leopard', snow_leopard:'snow-leopard', cheetah:'cheetah',
  jaguar:'jaguar', mountain_lion:'puma', bobcat:'lynx', canada_lynx:'lynx',
  eurasian_lynx:'lynx', caracal:'caracal'
})) assign(id, packUrl(PACK.cats,file), ['bobcat','canada_lynx','eurasian_lynx'].includes(id)?{accuracy:'family-match'}:{});

// Canids and other carnivores.
assign('gray_wolf', packUrl(PACK.wolves,'gray-wolf'));
assign('coyote', packUrl(PACK.wolves,'coyote'));
assign('red_fox', packUrl(PACK.wolves,'red-fox'));
assign('golden_jackal', packUrl(PACK.wolves,'golden-jackal'));
assign('black_backed_jackal', packUrl(PACK.wolves,'golden-jackal'), {accuracy:'family-match'});
assign('dingo_wild_dog', packUrl(PACK.wolves,'maned-wolf'), {accuracy:'family-match'});
assign('arctic_fox', packUrl(PACK.wolves,'arctic-fox'));
assign('wolverine', packUrl(PACK.arctic,'wolverine'));
assign('sable', packUrl(PACK.arctic,'ermine'), {accuracy:'family-match', notes:'Ermine is a mustelid-family stand-in; not a sable.'});

// Small mammals. The published small-mammal pack includes real hares, rabbits,
// squirrels and rodents; the raccoon/beaver/paca entries stay explicitly related.
assign('snowshoe_hare european_hare arctic_hare', packUrl(PACK.small,'brown-hare'), {accuracy:'family-match', notes:'Brown hare model used for related hare species.'});
assign('eastern_cottontail european_rabbit', packUrl(PACK.small,'wild-rabbit'), {accuracy:'species-specific'});
assign('gray_squirrel', packUrl(PACK.small,'grey-squirrel'));
assign('raccoon', packUrl(PACK.small,'red-squirrel'), {accuracy:'family-match', notes:'This is only a small-mammal fallback, not a raccoon-shaped mesh.'});
assign('beaver', packUrl(PACK.small,'guinea-pig'), {accuracy:'family-match', notes:'This is only a small-mammal fallback, not a beaver-shaped mesh.'});
assign('capybara lowland_paca', packUrl(PACK.small,'guinea-pig'), {accuracy:'family-match', notes:'Rodent-family fallback; not exact capybara or paca models.'});

// Australian collection: each species gets its own source, not the koala for all.
for (const [id,file] of Object.entries({
  koala:'koala', wombat:'wombat', platypus:'platypus', echidna:'echidna',
  tasmanian_devil:'tasmanian-devil', quokka:'quokka', bilby:'bilby',
  brushtail_possum:'brushtail-possum', numbat:'numbat'
})) assign(id, packUrl(PACK.aussie,file));

// Bird sources. For gamebirds/geese without a dedicated matching model, the
// mapping selects the closest available body class and marks it as related.
assign('mallard', packUrl(PACK.birds,'mallard-duck'));
assign('wood_duck', packUrl(PACK.birds,'mallard-duck'), {accuracy:'family-match'});
assign('canada_goose snow_goose greylag_goose egyptian_goose spur_winged_goose paradise_shelduck', packUrl(PACK.birds,'mallard-duck'), {accuracy:'family-match', notes:'Waterfowl stand-in; no matching goose species mesh in the selected bird pack.'});
assign('wild_turkey ocellated_turkey helmeted_guineafowl red_junglefowl green_pheasant common_pheasant', packUrl(PACK.birds,'crow'), {accuracy:'family-match', notes:'A bird-shaped fallback from the available collection; not a gamebird-accurate mesh.'});
assign('ruffed_grouse sage_grouse bobwhite_quail gambels_quail willow_ptarmigan capercaillie black_grouse grey_partridge red_legged_partridge francolin chukar_partridge hazel_grouse rock_ptarmigan', packUrl(PACK.arctic,'rock-ptarmigan'), {accuracy:'family-match', notes:'Ptarmigan mesh used for related upland gamebird entries.'});
assign('mourning_dove eared_dove spotted_tinamou rosy_billed_pochard eurasian_woodcock', packUrl(PACK.birds,'pigeon'), {accuracy:'family-match'});
assign('greater_rhea houbara_bustard', packUrl(PACK.birds,'flamingo'), {accuracy:'family-match', notes:'Large bird family fallback, not a species-accurate body.'});

// Fill any future roster additions with a visible, appropriately broad family
// model; every assignment keeps the quality flag so the game index is honest.
const FAMILY = {
  ungulate: {male:packUrl(PACK.deer,'red-deer-stag'),female:packUrl(PACK.deer,'white-tailed-doe'),sourceName:'deer-family fallback',animated:true},
  boar: {male:packUrl(PACK.safari,'warthog'),female:packUrl(PACK.safari,'warthog'),sourceName:'wild-suid fallback',animated:true},
  bear: {male:packUrl(PACK.bears,'grizzly-bear'),female:packUrl(PACK.bears,'grizzly-bear'),sourceName:'bear-family fallback',animated:true},
  reptile: {male:packUrl(PACK.crocs,'nile-crocodile'),female:packUrl(PACK.crocs,'nile-crocodile'),sourceName:'reptile fallback',animated:false},
  cat: {male:packUrl(PACK.cats,'leopard'),female:packUrl(PACK.cats,'leopard'),sourceName:'big-cat fallback',animated:true},
  canid: {male:packUrl(PACK.wolves,'gray-wolf'),female:packUrl(PACK.wolves,'gray-wolf'),sourceName:'canid fallback',animated:true},
  mustelid: {male:packUrl(PACK.arctic,'wolverine'),female:packUrl(PACK.arctic,'wolverine'),sourceName:'mustelid fallback',animated:true},
  small: {male:packUrl(PACK.small,'wild-rabbit'),female:packUrl(PACK.small,'wild-rabbit'),sourceName:'small-mammal fallback',animated:true},
  bird: {male:packUrl(PACK.birds,'crow'),female:packUrl(PACK.birds,'crow'),sourceName:'bird-family fallback',animated:true}
};

// Additional individually identified, free CC0 models. 3DAssets.dev models
// are static posed meshes; Gobkit's animal pack is rigged/animated but stylized.
// The game never claims a static asset has locomotion clips.
const CC0_3D = id => `https://cdn.3dassets.dev/assets/${id}/v1/model.glb`;
const GOBKIT = (pack, file) => `https://gobkit.com/freebies/${pack}/${file}.glb`;
const assignCC0 = (id, url, options = {}) => {
  if (sources[id]?.accuracy === 'species-specific' && options.force !== true) return;
  assign(id, url, { accuracy: 'species-specific', animated: options.animated === true,
  sourceName: options.sourceName || `${id.replaceAll('_',' ')} · CC0`,
  notes: options.notes || 'Free CC0 model; source is static unless explicitly marked animated.'
  });
};
const assignCC0Sex = (id, male, female, options = {}) => {
  if (sources[id]?.accuracy === 'species-specific' && options.force !== true) return;
  assignSex(id, male, female, { accuracy: 'species-specific', maleAccuracy: 'species-specific', femaleAccuracy: 'species-specific',
  animated: options.animated === true, sourceName: options.sourceName || `${id.replaceAll('_',' ')} · CC0`,
  notes: options.notes || 'Free CC0 model; source is static unless explicitly marked animated.'
  });
};

// High-detail static wildlife from the CC0 Realistic Wild Animals HD collection.
assignCC0Sex('african_lion', CC0_3D(30195), CC0_3D(30194), {sourceName:'African lion / lioness · 3DAssets.dev CC0'});
assignCC0('tiger', CC0_3D(30200), {sourceName:'Bengal tiger · 3DAssets.dev CC0'});
assignCC0('snow_leopard', CC0_3D(30196));
assignCC0('cheetah', CC0_3D(30201));
assignCC0('jaguar', CC0_3D(30199));
assignCC0('brown_bear_grizzly', CC0_3D(30206));
assignCC0('polar_bear', CC0_3D(30204));
// Keep red deer on its existing sex-aware pack assignment; the CC0 pack has a stag but no hind.
assignCC0('plains_zebra', CC0_3D(30202));
assignCC0('giraffe', CC0_3D(30205));
assignCC0('black_rhinoceros', CC0_3D(30208));
assignCC0('hippopotamus', CC0_3D(30207));
assignCC0('feral_camel', CC0_3D(30209), {sourceName:'Dromedary camel · 3DAssets.dev CC0'});
assignCC0('cape_buffalo', CC0_3D(6539), {sourceName:'Cape buffalo · 3DAssets.dev African Savanna CC0'});
assignCC0('capybara', CC0_3D(21668), {sourceName:'Capybara · 3DAssets.dev Jungle CC0'});
assignCC0('muskox', CC0_3D(6057), {sourceName:'Muskox · 3DAssets.dev Arctic CC0'});
assignCC0('red_kangaroo', CC0_3D(30220));
// The Komodo dragon source is intentionally not assigned to the python species.
assignCC0('caribou_reindeer', CC0_3D(6058), {sourceName:'Caribou bull · 3DAssets.dev Arctic CC0', notes:'Species-accurate caribou model; no separate cow model in this free pack.'});

// Free CC0 rigged animal files. These have actual named clips in the GLB,
// but use a more stylized visual direction than the high-detail static pack.
const animatedCC0 = (id, pack, file, sourceName) => assignCC0(id, GOBKIT(pack,file), {animated:true,sourceName:sourceName||`${id.replaceAll('_',' ')} · Gobkit CC0 animated`});
animatedCC0('beaver','animal008','Beaver','Beaver · Gobkit animated CC0');
animatedCC0('dingo_wild_dog','animal007','Dingo','Dingo · Gobkit animated CC0');
animatedCC0('platypus','animal','Platypus','Platypus · Gobkit animated CC0');
animatedCC0('mouflon','animal011','Mouflon','Mouflon · Gobkit animated CC0');
animatedCC0('wild_boar_feral_hog','animal012','WildBoar','Wild boar · Gobkit animated CC0');
animatedCC0('koala','animal007','Koala','Koala · Gobkit animated CC0');
animatedCC0('tasmanian_devil','animal007','TasmanianDevil','Tasmanian devil · Gobkit animated CC0');
animatedCC0('common_eland','animal009','Eland','Eland · Gobkit animated CC0');

export const MODEL_ASSIGNMENTS = Object.fromEntries(ANIMALS.map(animal => {
  const a = sources[animal.id] || FAMILY[animal.family];
  const male = a.male, female = a.female || a.male;
  const maleAccuracy = a.maleAccuracy || a.accuracy || 'family-match';
  const femaleAccuracy = a.femaleAccuracy || a.accuracy || 'family-match';
  const accuracy = maleAccuracy === 'species-specific' && femaleAccuracy === 'species-specific' ? 'species-specific' : 'family-match';
  return [animal.id, {
    male, female, shared: male,
    urlsBySex: {male:[male],female:[female]},
    accuracy, maleAccuracy, femaleAccuracy,
    animated: a.animated !== false,
    sourceName: a.sourceName || 'family fallback',
    license: (male.includes('3dassets.dev') || male.includes('gobkit.com') || female.includes('3dassets.dev') || female.includes('gobkit.com')) ? 'CC0 1.0 Universal' : 'CC BY 4.0 (verify pack attribution)',
    provider: male.includes('3dassets.dev') || female.includes('3dassets.dev') ? '3DAssets.dev' : male.includes('gobkit.com') || female.includes('gobkit.com') ? 'Gobkit' : 'Vinish model packs',
    notes: a.notes || ''
  }];
}));

export const MODEL_COVERAGE = (() => {
  const values = Object.values(MODEL_ASSIGNMENTS);
  const urls = values.flatMap(x => [x.male,x.female]);
  return {
    species: values.length,
    assigned: values.filter(x => x.male && x.female).length,
    exactBothSexes: values.filter(x => x.accuracy === 'species-specific').length,
    exactMale: values.filter(x => x.maleAccuracy === 'species-specific').length,
    exactFemale: values.filter(x => x.femaleAccuracy === 'species-specific').length,
    related: values.filter(x => x.accuracy === 'family-match').length,
    animatedSources: values.filter(x => x.animated).length,
    staticSources: values.filter(x => !x.animated).length,
    uniqueSources: new Set(urls).size
  };
})();

export function getAnimalModelCandidates(id, sex = 'male') {
  const a = MODEL_ASSIGNMENTS[id];
  return a ? [...(a.urlsBySex?.[sex] || []), a.shared].filter(Boolean) : [];
}
export const LOCAL_ANIMAL_SLOT = (id, sex='male') => `/assets/animals/${id}_${sex}.glb`;

// A mix of rigged hunting/outdoor characters. Each client and NPC receives a
// stable selection based on its player ID; all use standard idle/walk/run clips.
export const HUMAN_MODELS = {
  hunterMale: [
    M('people','casual-man'), M('people','builder'), M('people','soldier'), M('people','runner'),
    V('casual-people','man-in-flannel-shirt'), V('casual-people','man-in-hoodie'),
    V('casual-people','man-with-backpack'), V('casual-people','man-in-polo-shirt'),
    'https://gobkit.com/freebies/human004/Rifleman.glb', 'https://gobkit.com/freebies/human004/ReconScout.glb'
  ],
  hunterFemale: [
    M('people','casual-woman'), M('people','doctor'),
    V('casual-people','woman-in-denim-jacket'), V('casual-people','woman-in-summer-dress'),
    V('casual-people','woman-in-oversized-sweater'), V('casual-people','woman-in-puffer-jacket'),
    V('casual-people','woman-in-dungarees'), V('casual-people','woman-in-tracksuit'),
    'https://gobkit.com/freebies/human007/Probie.glb', 'https://gobkit.com/freebies/human005/Paramedic.glb'
  ]
};
export const NPC_MODELS = {
  hunterMale: HUMAN_MODELS.hunterMale,
  hunterFemale: HUMAN_MODELS.hunterFemale,
  ranger: [M('people','builder'), M('people','casual-man')],
  medic: [M('people','doctor'), M('people','casual-woman')],
  scout: [M('people','runner'), M('people','casual-woman')]
};

// 21 tree and plant models for biome-specific vegetation.
export const TREE_MODELS = {
  oak:M('trees','oak-tree'), pine:M('trees','pine-tree'), birch:M('trees','birch-tree'),
  willow:M('trees','weeping-willow'), snowySpruce:M('trees','snowy-spruce'),
  cypress:M('trees','italian-cypress'), acacia:M('trees','acacia-tree'), apple:M('trees','apple-tree'),
  fanPalm:M('trees','fan-palm'), autumnMaple:M('trees','autumn-maple'), deadTree:M('trees','dead-tree'),
  saguaro:M('trees','saguaro-cactus'), shrub:M('trees','flowering-shrub'), bush:M('trees','round-bush'),
  boxHedge:M('trees','box-hedge'), stump:M('trees','tree-stump'), fern:M('trees','fern'),
  wildflower:M('trees','wildflower-patch'), mushroom:M('trees','mushroom-cluster'), grassTuft:M('trees','grass-tuft'),
  spruce:M('conifers','norway-spruce'), scotsPine:M('conifers','scots-pine'),
  youngTree:M('trees','young-staked-tree')
};

export const VEHICLE_MODELS = {
  pickup:M('pickups-and-suvs','crew-cab-pickup'),
  expedition:M('offroad-4x4s','expedition-4x4'),
  speedboat:M('boats','speedboat'), rowboat:M('boats','rowboat'), kayak:M('boats','kayak'),
  jetSki:M('boats','jet-ski'), sailboat:M('boats','sailboat'), rib:M('boats','rigid-inflatable-boat'),
  atv:V('quad-bikes-and-atvs','utility-atv'), sideBySide:V('quad-bikes-and-atvs','side-by-side-utv'),
  dirtBike:M('motorcycles','adventure-bike')
};

export const PROP_MODELS = {
  trailCamera:V('cameras','security-camera'), // visible camera-model proxy; not a dedicated trail-cam body
  tent:V('camping','dome-tent'), campfire:V('camping','campfire'),
  blind:V('war-zone','guard-tower'), // elevated tower proxy until a hunting-blind pack is found
  huntingCabin:V('cottages-and-cabins','hunting-cabin'),
  woodlandCabin:V('cottages-and-cabins','woodland-cabin'), lakeCabin:V('cottages-and-cabins','lake-cabin'),
  stoneShelter:V('cottages-and-cabins','stone-bothy'), treehouse:V('cottages-and-cabins','treehouse-cabin'),
  lantern:V('camping','mantle-lantern'), campChair:V('camping','folding-chair'),
  campTable:V('camping','roll-top-table'), cooler:V('camping','cooler'),
  backpack:V('camping','trekking-backpack'), sleepingBag:V('camping','sleeping-bag'),
  hammock:V('camping','hammock'), campStove:V('camping','camp-stove'),
  graniteBoulder:M('rocks-and-terrain','granite-boulder'), caveEntrance:M('rocks-and-terrain','cave-entrance'),
  grassTuft:M('trees','grass-tuft'), fern:M('trees','fern'), mushroom:M('trees','mushroom-cluster')
};

export const WORLD_PROP_MODELS = {
  fence:M('fences-and-gates','wooden-fence'), bridge:M('bridges','wooden-bridge'),
  dock:M('boats','wooden-dock'), roadSign:M('street-props','road-sign'),
  trailSign:M('climbing','trail-sign'), ammoCrate:M('crates-and-boxes','wooden-crate'),
  radio:M('walkie-talkies','handheld-radio'), firstAidKit:M('medical-equipment','first-aid-kit')
};

export const SURVIVAL_GEAR_MODELS = {
  compass:V('survival-gear','baseplate-compass'), waterFilter:V('survival-gear','squeeze-water-filter'),
  fireStarter:V('survival-gear','ferro-rod-fire-starter'), whistle:V('survival-gear','emergency-whistle'),
  signalMirror:V('survival-gear','signal-mirror'), radio:V('survival-gear','hand-crank-radio'),
  foldingShovel:V('survival-gear','folding-shovel'), survivalTin:V('survival-gear','survival-tin'),
  canteen:V('survival-gear','canteen-with-cup'), machete:V('survival-gear','machete'),
  headlamp:V('survival-gear','headlamp')
};

export const WEAPON_MODELS = {
  huntingRifle:V('rifles','scoped-hunting-rifle'), boltAction:V('rifles','bolt-action-rifle'),
  leverAction:V('rifles','lever-action-rifle'), pumpRifle:V('rifles','pump-action-rifle'),
  marksman:V('rifles','marksman-rifle'), rifleScope:V('ammo-scopes-and-attachments','rifle-scope'),
  binoculars:V('binoculars','field-binoculars')
};

// Fish models are registered for future shoreline/fishing encounters. They are
// not yet spawned by the current fishing gameplay system.
export const FISH_MODELS = {
  trout:V('freshwater-fish','rainbow-trout'), carp:V('freshwater-fish','common-carp'),
  pike:V('freshwater-fish','northern-pike'), catfish:V('freshwater-fish','channel-catfish'),
  perch:V('freshwater-fish','european-perch'), bass:V('freshwater-fish','largemouth-bass'),
  salmon:V('freshwater-fish','atlantic-salmon'), sturgeon:V('freshwater-fish','sturgeon'),
  bluegill:V('freshwater-fish','bluegill'), tuna:V('sea-fish','bluefin-tuna'),
  marlin:V('sea-fish','blue-marlin'), shark:V('sea-life','shark'), dolphin:V('sea-life','dolphin'),
  whale:V('sea-life','whale'), octopus:V('sea-life','octopus')
};
