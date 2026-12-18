import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const script=fileURLToPath(new URL('./schema-drift.mjs',import.meta.url));
function run(base,next){
 const dir=mkdtempSync(join(tmpdir(),'shape-test-'));
 try {
  const a=join(dir,'a.jsonl'),b=join(dir,'b.jsonl');
  writeFileSync(a,base);writeFileSync(b,next);
  return spawnSync(process.execPath,[script,a,b],{encoding:'utf8'});
 } finally {rmSync(dir,{recursive:true,force:true});}
}
test('unchanged observed shape',()=>{const r=run('{"x":1}', '{"x":2}');assert.equal(r.status,0);assert.deepEqual(JSON.parse(r.stdout),[]);});
test('nested array drift and stable schema path',()=>{const r=run('{"items":[{"n":5}, {"n":null}]}','{"items":[{"n":"5"}]}');assert.equal(r.status,1);assert.deepEqual(JSON.parse(r.stdout),[{path:'/items/*/n',kind:'type-change',before:['null','number'],after:['string']}]);});
test('escaped object keys stay distinct from wildcard',()=>{const r=run('{"*":1}','{"*":"1","a/b":7}');assert.equal(r.status,1);assert.deepEqual(JSON.parse(r.stdout).map(x=>x.path),['/a~1b','/~2']);});
test('malformed JSON points to the line',()=>{const r=run('{}','{}\ninvalid');assert.equal(r.status,2);assert.match(r.stderr,/b\.jsonl:2: invalid JSON/);assert.equal(r.stdout,'');});
