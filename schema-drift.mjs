#!/usr/bin/env node
import {readFileSync} from 'node:fs';
function compare(before,after){
 const shape=new Map(), next=new Map();
 function scan(v,p,m){const t=v===null?'null':Array.isArray(v)?'array':typeof v;if(!m.has(p))m.set(p,new Set());m.get(p).add(t);if(t==='array')v.forEach(x=>scan(x,p+'/*',m));if(t==='object')Object.keys(v).forEach(k=>scan(v[k],p+'/'+k.replace(/~/g,'~0').replace(/\//g,'~1').replace(/\*/g,'~2'),m));}
 before.forEach(v=>scan(v,'',shape));after.forEach(v=>scan(v,'',next));
 return [...new Set([...shape.keys(),...next.keys()])].sort().flatMap(path=>{
  const old=[...(shape.get(path)??[])].sort(),now=[...(next.get(path)??[])].sort();
  if(old.join(',')===now.join(','))return [];
  return [{path,kind:!old.length?'added':!now.length?'removed':'type-change',before:old,after:now}];
 });
}
const read=(path)=>readFileSync(path,'utf8').split(/\r?\n/).flatMap((line,i)=>{
 if(!line.trim())return [];
 try{return [JSON.parse(line)];}catch{throw new Error(path+':'+(i+1)+': invalid JSON');}
});
try{
 if(process.argv.length!==4)throw new Error('Usage: node schema-drift.mjs BASELINE.jsonl CANDIDATE.jsonl');
 const changes=compare(read(process.argv[2]),read(process.argv[3]));
 console.log(JSON.stringify(changes,null,2));
 process.exitCode=changes.length?1:0;
}catch(e){ console.error(e.message); process.exitCode=2; }
