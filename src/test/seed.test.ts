import { beforeEach, describe, expect, it } from 'vitest';
import { UriHqDatabase, CURRENT_SCHEMA_VERSION } from '../db/database';
import { publicCourses, publicSources, PUBLIC_SEED_CLASSIFICATION } from '../data/publicSeed';
describe('public seed safety',()=>{
 it('contains only general-workspace records',()=>expect([...publicCourses,...publicSources].every(r=>r.privacy==='general_workspace')).toBe(true));
 it('documents excluded private categories',()=>{expect(PUBLIC_SEED_CLASSIFICATION.excluded).toContain('grades');expect(PUBLIC_SEED_CLASSIFICATION.excluded).toContain('advisor communications');expect(PUBLIC_SEED_CLASSIFICATION.excluded).toContain('home-location details')});
});
describe('database schema',()=>{let database:UriHqDatabase;beforeEach(async()=>{database=new UriHqDatabase(`test-${crypto.randomUUID()}`);await database.open()});it('opens current schema and stores records',async()=>{await database.sources.add(publicSources[0]);expect((await database.sources.get(publicSources[0].id))?.title).toBe('Publish-safe URI HQ application structure');expect(database.verno).toBe(CURRENT_SCHEMA_VERSION);database.close()})});
