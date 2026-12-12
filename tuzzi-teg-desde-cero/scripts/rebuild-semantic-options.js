const fs=require('fs'),vm=require('vm');
const source=fs.readFileSync('server.js','utf8');
const start=source.indexOf('function questionKind(q){');
const end=source.indexOf('\nfunction makeQuestion(clubId, r){',start);
if(start<0||end<0) throw new Error('No se encontraron las funciones de clasificación');
const bankPath='data/questions.json';
const bank=JSON.parse(fs.readFileSync(bankPath,'utf8'));
const all=Object.values(bank).flat();
const context={shuffle:a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;}};
vm.createContext(context);
vm.runInContext(source.slice(start,end)+';this.makeOptions=buildSemanticOptions;',context);
let changed=0;
for(const questions of Object.values(bank)) for(const q of questions){
  const options=context.makeOptions(q,all);
  if(!options||options.length!==4) throw new Error(`Opciones inválidas: ${q.id} ${q.text}`);
  q.options=options; changed++;
}
fs.writeFileSync(bankPath,JSON.stringify(bank,null,2)+'\n');
console.log(`Opciones semánticas actualizadas: ${changed}`);
