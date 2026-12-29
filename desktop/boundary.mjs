import {parse} from 'acorn';
import {analyze} from 'eslint-scope';
import globals from 'globals';
import fs from 'node:fs';
const files=fs.readdirSync('../engine').filter(x=>x.endsWith('.js')&&x!=='speicher.js');
const ast=code=>parse(code,{ecmaVersion:2024,ranges:true});
const scope=code=>analyze(ast(code),{ecmaVersion:2024,optimistic:true}).globalScope;
const sources=files.map(n=>fs.readFileSync('../engine/'+n,'utf8'));
const names=new Set(scope(sources.join('\n')).variables.map(v=>v.name));
const external=code=>scope(code).through.filter(r=>!names.has(r.identifier.name)&&!Object.hasOwn(globals.browser,r.identifier.name)&&!Object.hasOwn(globals.builtin,r.identifier.name));
import assert from 'node:assert/strict';
const adapter=fs.readFileSync('../spiel/schnittstelle.js','utf8');
const ports=new Set(ast(adapter).body[1].declarations[0].init.arguments[0].properties.map(p=>p.key.name));
const html=fs.readFileSync('../memento-mori.html','utf8');
const tags=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]);
assert(!html.includes('<script>'),'Inline-Skript in der Startseite');
for(const f of tags)assert(fs.existsSync('../'+f),f);
for(const [i,s] of sources.entries()){
 const file='engine/'+files[i];
 assert(tags.includes(file),file);
 const leaked=external(s).map(r=>r.identifier.name).filter(k=>k!=='MMHost');
 assert.deepEqual(leaked,[],file+' greift direkt auf Spielcode zu');
 for(const m of s.matchAll(/MMHost\.(\w+)/g))assert(ports.has(m[1]),file+' unbekannte Schnittstelle '+m[1]);
}
const data=fs.readdirSync('../inhalt/daten');
for(const file of data){
 const name='inhalt/daten/'+file;
 assert(tags.includes(name),name);
 const s=fs.readFileSync('../'+name,'utf8');
 assert.equal(scope(s).through.length,0,name);
 assert(ast(s).body.slice(1).every(n=>n.type==='VariableDeclaration'&&n.kind==='const'),name)
}
console.log(files.length+' Engine-Module, '+data.length+' Datendateien und '+tags.length+' Skriptpfade geprüft.');
