import {ANIMALS} from './animal-catalog.js';
import {MODEL_ASSIGNMENTS,MODEL_COVERAGE,HUMAN_MODELS,TREE_MODELS,VEHICLE_MODELS,PROP_MODELS,WEAPON_MODELS,SURVIVAL_GEAR_MODELS,WORLD_PROP_MODELS,FISH_MODELS} from './animal-models.js';

export const MODEL_SLOTS = {
  animals: ANIMALS.map(a=>({id:a.id,name:a.name,male:MODEL_ASSIGNMENTS[a.id]?.male,female:MODEL_ASSIGNMENTS[a.id]?.female,accuracy:MODEL_ASSIGNMENTS[a.id]?.accuracy,maleAccuracy:MODEL_ASSIGNMENTS[a.id]?.maleAccuracy,femaleAccuracy:MODEL_ASSIGNMENTS[a.id]?.femaleAccuracy,animated:MODEL_ASSIGNMENTS[a.id]?.animated,license:MODEL_ASSIGNMENTS[a.id]?.license,provider:MODEL_ASSIGNMENTS[a.id]?.provider,sourceName:MODEL_ASSIGNMENTS[a.id]?.sourceName,notes:MODEL_ASSIGNMENTS[a.id]?.notes||''})),
  players:HUMAN_MODELS, trees:TREE_MODELS, vehicles:VEHICLE_MODELS,
  props:PROP_MODELS, weapons:WEAPON_MODELS, survivalGear:SURVIVAL_GEAR_MODELS, worldProps:WORLD_PROP_MODELS, fish:FISH_MODELS
};
export const modelCoverage=()=>({...MODEL_COVERAGE,playerModelVariants:Object.values(HUMAN_MODELS).flat().length,treePlantModels:Object.keys(TREE_MODELS).length,vehicleModels:Object.keys(VEHICLE_MODELS).length,propModels:Object.keys(PROP_MODELS).length,weaponModels:Object.keys(WEAPON_MODELS).length,survivalGearModels:Object.keys(SURVIVAL_GEAR_MODELS).length});
