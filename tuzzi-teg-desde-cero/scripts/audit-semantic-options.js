const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync('server.js','utf8');
const a=src.indexOf('function questionKind(q){');
const b=src.indexOf('\nfunction makeQuestion(clubId, r){',a);
if(a<0||b<0) throw new Error('No se encontraron las funciones de opciones');
const block=src.slice(a,b);
const bank=JSON.parse(fs.readFileSync('data/questions.json','utf8'));
const all=Object.values(bank).flat();
const ctx={shuffle:a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;},allQuestions:all};
vm.createContext(ctx);
vm.runInContext(block+'; this.kind=questionKind; this.options=buildSemanticOptions;',ctx);
let bad=[];
for(const q of all){const opts=ctx.options(q,all);if(!opts||opts.length!==4||!opts.some(x=>String(x).toLowerCase()===String(q.answer).toLowerCase()))bad.push({id:q.id,text:q.text,answer:q.answer,kind:ctx.kind(q),opts});}
console.log(`Preguntas auditadas: ${all.length}; sin cuatro opciones coherentes: ${bad.length}`);
if(bad.length){console.log(bad.slice(0,30));process.exitCode=1;}
