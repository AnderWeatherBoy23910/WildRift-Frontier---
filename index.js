import na from './north-america.js';import sa from './south-america.js';import eu from './europe.js';import af from './africa.js';import ca from './central-asia.js';import sas from './south-asia.js';import ear from './east-asia-russia.js';import sea from './southeast-asia.js';import anz from './australia-nz.js';import ar from './arctic.js';
export const CONTINENTS=[na,sa,eu,af,ca,sas,ear,sea,anz,ar];
export const CONTINENT_BY_REGION=Object.fromEntries(CONTINENTS.map(c=>[c.name,c]));
