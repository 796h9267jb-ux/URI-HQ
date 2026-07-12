import { db } from './database';
import { publicSources } from '../data/publicSeed';
export async function seedPublicData(){
 await db.transaction('rw',db.sources,async()=>{for(const source of publicSources)if(!await db.sources.get(source.id))await db.sources.add(source)});
}
export const importPublicSeed=seedPublicData;
