import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
const db = new DatabaseSync(':memory:');
const env = {TRAINING_DB:{prepare:sql=>({first:()=>db.prepare(sql).get()})}};
const check = async (status,path='/health',method='GET') =>
  assert.equal((await worker.fetch(new Request('https://example.invalid'+path,{method}),env)).status,status);
await check(503);
db.exec(readFileSync(new URL('./migrations/0001_training.sql',import.meta.url),'utf8'));
await check(200);
await check(404,'/users');
await check(405,'/health','POST');
db.exec('UPDATE mission_meta SET schema_version=2');
await check(503);
db.close();
