const shuffle=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x};
function questionKind(q){
  const t=String(q.text||'').toLowerCase(), a=String(q.answer||'').trim();
  if(/entrenador|director t[eé]cnico|\\bdt\\b/.test(t)) return 'coach';
  if(/selecci[oó]n|qu[eé] pa[ií]s|pa[ií]s organiz[oó]|pa[ií]s fue sede/.test(t)) return 'country';
  if(/qu[eé] club|qu[eé] equipo|club gan[oó]|equipo gan[oó]/.test(t)) return 'club';
  if(/estadio/.test(t)) return 'stadium';
  if(/ciudad|localidad|barrio/.test(t)) return 'city';
  if(/apodo|apoda|sigla/.test(t)) return 'nickname';
  if(/jugador|mediocampista|delantero|arquero|portero|defensor|futbolista|goleador|capit[aá]n|enganche|volante/.test(t)) return 'player';
  if(/a[nñ]o|temporada|fecha/.test(t)) return 'year';
  if(/cu[aá]nt|cu[aá]ntas|cu[aá]ntos|cantidad|r[eé]cord/.test(t) || /^-?\d+(?:[.,]\d+)?$/.test(a)) return 'number';
  return 'same-category';
}
function buildSemanticOptions(q, allQuestions){
  const kind=questionKind(q), answer=String(q.answer);
  const pool=[];
  for(const item of allQuestions){
    if(!item || item.answer==null) continue;
    if(questionKind(item)!==kind) continue;
    const val=String(item.answer).trim();
    if(val && val.toLowerCase()!==answer.toLowerCase() && !pool.some(x=>x.toLowerCase()===val.toLowerCase())) pool.push(val);
  }
  // Preserve only distractors that match the grammatical answer type.
  const fallback={
    country:['Argentina','Brasil','Alemania','Francia','Italia','Uruguay','España','Inglaterra','Países Bajos','Croacia'],
    club:['River Plate','Boca Juniors','Barcelona','Real Madrid','Milan','Liverpool','Bayern Múnich','Chelsea','Arsenal','Inter de Milán'],
    player:['Lionel Messi','Cristiano Ronaldo','Diego Maradona','Pelé','Johan Cruyff','Zinedine Zidane','Ronaldo Nazário','Paolo Maldini'],
    coach:['Pep Guardiola','Carlo Ancelotti','José Mourinho','Jürgen Klopp','Alex Ferguson','Marcelo Gallardo'],
    stadium:['Wembley','Maracaná','Santiago Bernabéu','Camp Nou','San Siro','La Bombonera','Monumental'],
    city:['Buenos Aires','Madrid','Barcelona','Milán','Múnich','Londres','París','Liverpool'],
    nickname:['Millonarios','Xeneizes','Diablos Rojos','Colchoneros','Blaugranas','Reds','Gunners'],
    year:['1998','2002','2006','2010','2014','2018','2022','2024'],
    number:['10','12','15','20','25','30','50','100']
  };
  const extras=fallback[kind]||[];
  for(const x of extras) if(x.toLowerCase()!==answer.toLowerCase()&&!pool.some(y=>y.toLowerCase()===x.toLowerCase())) pool.push(x);
  const choices=shuffle(pool).slice(0,3);
  // If the source bank lacks enough same-type answers, do not mix unrelated entities.
  while(choices.length<3){
    const neutral=kind==='year'?String(1980+choices.length*7):kind==='number'?String((choices.length+2)*5):null;
    if(!neutral) break; if(neutral!==answer&&!choices.includes(neutral)) choices.push(neutral);
  }
  return choices.length===3?shuffle([answer,...choices]):null;
}

const fs=require('fs');const bank=JSON.parse(fs.readFileSync('data/questions.json'));const all=Object.values(bank).flat();let bad=[];for(const q of all){const opts=buildSemanticOptions(q,all);if(!opts||opts.length!==4||!opts.includes(String(q.answer)))bad.push({text:q.text,answer:q.answer,kind:questionKind(q),opts});}console.log('total',all.length,'bad',bad.length);if(bad.length)console.log(bad.slice(0,20));