const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
const PORT = process.env.PORT || 3000;
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req, res) => res.json({ ok: true, app: 'TUZZI TEG', clubs:23 }));
app.get('/api/clubs', (_req,res)=>res.json(CLUBS.map(({id,name,country,flag,crest,fans})=>({id,name,country,flag,crest,fans}))));
app.get('/api/bank-stats', (_req,res)=>{try{const q=require('./data/questions.json'),p=require('./data/proximity.json');res.json({clubs:Object.keys(q).length,questionsPerClub:Math.min(...Object.values(q).map(x=>x.length)),proximityPerClub:Math.min(...Object.values(p).map(x=>x.length))});}catch{res.status(500).json({ok:false});}});

const CLUBS = [
  {id:'river',name:'River Plate',country:'Argentina',flag:'🇦🇷',crest:'/assets/river-crest.png',fans:'/assets/river-fans.png'},
  {id:'boca',name:'Boca Juniors',country:'Argentina',flag:'🇦🇷',crest:'/assets/boca-crest.png',fans:'/assets/boca-fans.png'},
  {id:'independiente',name:'Independiente',country:'Argentina',flag:'🇦🇷',crest:'/assets/independiente-crest.png',fans:'/assets/independiente-fans.png'},
  {id:'sanlorenzo',name:'San Lorenzo',country:'Argentina',flag:'🇦🇷',crest:'/assets/sanlorenzo-crest.png',fans:'/assets/sanlorenzo-fans.png'},
  {id:'racing',name:'Racing Club',country:'Argentina',flag:'🇦🇷',crest:'/assets/racing-crest.png',fans:'/assets/racing-fans.png'},
  {id:'barcelona',name:'Barcelona',country:'España',flag:'🇪🇸',crest:'/assets/barcelona-crest.png',fans:'/assets/barcelona-fans.png'},
  {id:'realmadrid',name:'Real Madrid',country:'España',flag:'🇪🇸',crest:'/assets/realmadrid-crest.png',fans:'/assets/realmadrid-fans.png'},
  {id:'atletico',name:'Atlético de Madrid',country:'España',flag:'🇪🇸',crest:'/assets/atletico-crest.png',fans:'/assets/atletico-fans.png'},
  {id:'milan',name:'Milan',country:'Italia',flag:'🇮🇹',crest:'/assets/milan-crest.png',fans:'/assets/milan-fans.png'},
  {id:'inter',name:'Inter de Milán',country:'Italia',flag:'🇮🇹',crest:'/assets/inter-crest.png',fans:'/assets/inter-fans.png'},
  {id:'juventus',name:'Juventus',country:'Italia',flag:'🇮🇹',crest:'/assets/juventus-crest.png',fans:'/assets/juventus-fans.png'},
  {id:'napoli',name:'Napoli',country:'Italia',flag:'🇮🇹',crest:'/assets/napoli-crest.png',fans:'/assets/napoli-fans.png'},
  {id:'roma',name:'Roma',country:'Italia',flag:'🇮🇹',crest:'/assets/roma-crest.png',fans:'/assets/roma-fans.png'},
  {id:'mancity',name:'Manchester City',country:'Inglaterra',flag:'🇬🇧',crest:'/assets/mancity-crest.png',fans:'/assets/mancity-fans.png'},
  {id:'manutd',name:'Manchester United',country:'Inglaterra',flag:'🇬🇧',crest:'/assets/manutd-crest.png',fans:'/assets/manutd-fans.png'},
  {id:'liverpool',name:'Liverpool',country:'Inglaterra',flag:'🇬🇧',crest:'/assets/liverpool-crest.png',fans:'/assets/liverpool-fans.png'},
  {id:'chelsea',name:'Chelsea',country:'Inglaterra',flag:'🇬🇧',crest:'/assets/chelsea-crest.png',fans:'/assets/chelsea-fans.png'},
  {id:'arsenal',name:'Arsenal',country:'Inglaterra',flag:'🇬🇧',crest:'/assets/arsenal-crest.png',fans:'/assets/arsenal-fans.png'},
  {id:'tottenham',name:'Tottenham',country:'Inglaterra',flag:'🇬🇧',crest:'/assets/tottenham-crest.png',fans:'/assets/tottenham-fans.png'},
  {id:'bayern',name:'Bayern Múnich',country:'Alemania',flag:'🇩🇪',crest:'/assets/bayern-crest.png',fans:'/assets/bayern-fans.png'},
  {id:'dortmund',name:'Borussia Dortmund',country:'Alemania',flag:'🇩🇪',crest:'/assets/dortmund-crest.png',fans:'/assets/dortmund-fans.png'},
  {id:'psg',name:'PSG',country:'Francia',flag:'🇫🇷',crest:'/assets/psg-crest.png',fans:'/assets/psg-fans.png'},
  {id:'marseille',name:'Olympique de Marsella',country:'Francia',flag:'🇫🇷',crest:'/assets/marseille-crest.png',fans:'/assets/marseille-fans.png'}
];
const LEGENDS = {
 river:'Enzo Francescoli',boca:'Juan Román Riquelme',independiente:'Ricardo Bochini',sanlorenzo:'Leandro Romagnoli',racing:'Diego Milito',
 barcelona:'Lionel Messi',realmadrid:'Cristiano Ronaldo',atletico:'Fernando Torres',milan:'Paolo Maldini',inter:'Javier Zanetti',juventus:'Alessandro Del Piero',napoli:'Diego Maradona',roma:'Francesco Totti',
 mancity:'Sergio Agüero',manutd:'David Beckham',liverpool:'Steven Gerrard',chelsea:'Didier Drogba',arsenal:'Thierry Henry',tottenham:'Harry Kane',bayern:'Franz Beckenbauer',dortmund:'Marco Reus',psg:'Zlatan Ibrahimović',marseille:'Jean-Pierre Papin'
};
const rooms = new Map();
// Cada sala lleva un historial propio: no se repite una pregunta hasta agotar el banco.
function pickUnseen(list, history){
  if(!Array.isArray(list)||!list.length) return null;
  let fresh=list.map((q,i)=>({q,i})).filter(x=>!history.has(x.i));
  if(!fresh.length){history.clear();fresh=list.map((q,i)=>({q,i}));}
  const chosen=fresh[Math.floor(Math.random()*fresh.length)]; history.add(chosen.i); return chosen.q;
}
const rankingFile = process.env.RANKING_FILE || path.join(__dirname, 'data', 'ranking.json');
function readRanking(){ try { const data=JSON.parse(fs.readFileSync(rankingFile,'utf8')); return Array.isArray(data)?data:[]; } catch { return []; } }
function writeRanking(rows){
  try { fs.mkdirSync(path.dirname(rankingFile),{recursive:true}); const tmp=rankingFile+'.tmp'; fs.writeFileSync(tmp,JSON.stringify(rows,null,2)); fs.renameSync(tmp,rankingFile); }
  catch(err){ console.error('No se pudo guardar el ranking:',err.message); }
}
function publicRanking(){ return readRanking().sort((a,b)=>b.wins-a.wins || b.points-a.points || a.name.localeCompare(b.name,'es')).slice(0,50); }
function recordFinishedGame(r){
  const rows=readRanking();
  for(const p of r.players){
    const key=p.profileId || `name:${p.name.toLowerCase()}`;
    let row=rows.find(x=>x.key===key);
    if(!row){ row={key,name:p.name,wins:0,played:0,points:0}; rows.push(row); }
    row.name=p.name; row.played=(row.played||0)+1; row.points=(row.points||0)+(p.score||0);
  }
  let winner=null;
  if(r.forfeit){ winner=r.players.find(p=>p.id!==r.forfeit) || null; }
  else if(r.players.length===2 && r.players[0].score!==r.players[1].score) winner=r.players[0].score>r.players[1].score?r.players[0]:r.players[1];
  if(winner){ const row=rows.find(x=>x.key===(winner.profileId || `name:${winner.name.toLowerCase()}`)); if(row)row.wins=(row.wins||0)+1; }
  writeRanking(rows);
}
const roomCode = () => crypto.randomBytes(3).toString('hex').toUpperCase();
const shuffle = a => { const out=[...a]; for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [out[i],out[j]]=[out[j],out[i]];} return out; };
const publicRoom = r => ({ code:r.code, status:r.status, winnerId:r.forfeit ? (r.players.find(p=>p.id!==r.forfeit)?.id || null) : (r.status==='finished' && r.players.length===2 && r.players[0].score!==r.players[1].score ? (r.players[0].score>r.players[1].score?r.players[0].id:r.players[1].id) : null), forfeit:!!r.forfeit, players:r.players.map(p=>({id:p.id,name:p.name,color:p.color,ready:p.ready,score:p.score})), board:r.board, currentTurn:r.currentTurn, turnNumber:r.turnNumber, deadline:r.deadline, startedAt:r.startedAt, endsAt:r.endsAt, countdownEndsAt:r.countdownEndsAt, challenge:r.challenge ? {id:r.challenge.id,kind:r.challenge.kind,targetId:r.challenge.targetId,attackerId:r.challenge.attackerId,defenderId:r.challenge.defenderId,mode:r.challenge.mode,startedAt:r.challenge.startedAt,deadline:r.challenge.deadline,question:r.challenge.question?.text||'',category:r.challenge.question?.category||'Fútbol',clubName:r.board.find(t=>t.id===r.challenge.targetId)?.name||'',currentOwner:r.board.find(t=>t.id===r.challenge.targetId)?.owner||null} : null, special:r.special });
function emitRoom(r){ io.to(r.code).emit('room:update', publicRoom(r)); }
function makeBoard(){ return shuffle(CLUBS).map(c=>({...c,owner:null})); }
function assignSpecial(r){
  const shuffled = shuffle(r.board.map(x=>x.id));
  r.special = { [r.players[0].id]:shuffled.slice(0,3), [r.players[1].id]:shuffled.slice(3,6) };
}
function startGame(r){
  r.status='countdown'; r.countdownEndsAt=Date.now()+15000; emitRoom(r);
  setTimeout(()=>{ if(!rooms.has(r.code)||r.status!=='countdown') return; r.status='playing'; r.startedAt=Date.now(); r.endsAt=r.startedAt+20*60*1000; r.currentTurn=r.players[0].id; r.turnNumber=1; emitRoom(r); },15000);
}
function finishGame(r){ if(r.status==='finished')return; r.status='finished'; r.finishedAt=Date.now(); recordFinishedGame(r); emitRoom(r); io.to(r.code).emit('ranking:update',publicRanking()); }
function questionKind(q){
  const t=String(q.text||'').toLowerCase(), a=String(q.answer||'').trim();
  // La entidad preguntada manda sobre el torneo mencionado como contexto.
  if(/entrenador|director t[eé]cnico|\bdt\b/.test(t)) return 'coach';
  if(/jugador|mediocampista|delantero|arquero|portero|defensor|futbolista|goleador|capit[aá]n|enganche|volante/.test(t)) {
    if(/bal[oó]n de oro/.test(t)) return 'ballon-player';
    return 'player';
  }
  if(/ciudad|localidad|barrio/.test(t)) return 'city';
  if(/estadio/.test(t)) return 'stadium';
  if(/apodo|apoda|sigla/.test(t)) return 'nickname';
  if(/champions|liga de campeones|copa de europa/.test(t) && /qu[eé] club|qu[eé] equipo|club gan[oó]|equipo gan[oó]/.test(t)) return 'ucl-club';
  if(/libertadores/.test(t) && /qu[eé] club|qu[eé] equipo|club gan[oó]|equipo gan[oó]/.test(t)) return 'libertadores-club';
  if(/copa am[eé]rica/.test(t) && /selecci[oó]n|pa[ií]s/.test(t)) return 'copa-america-country';
  if(/mundial|copa del mundo/.test(t) && /selecci[oó]n|pa[ií]s|qu[eé] pa[ií]s/.test(t)) {
    if(/femenin/.test(t)) return 'worldcup-winner-female-country';
    if(/perdi[oó]|subcampe[oó]n|finalista|final/.test(t)) return 'worldcup-finalist-country';
    if(/organiz[oó]|sede|anfitri[oó]n/.test(t)) return 'worldcup-host-country';
    return 'worldcup-winner-country';
  }
  if(/selecci[oó]n|qu[eé] pa[ií]s|pa[ií]s organiz[oó]|pa[ií]s fue sede/.test(t)) return 'country';
  if(/qu[eé] club|qu[eé] equipo|club gan[oó]|equipo gan[oó]/.test(t)) return 'club';
  if(/a[nñ]o|temporada|fecha/.test(t)) return 'year';
  if(/cu[aá]nt|cu[aá]ntas|cu[aá]ntos|cantidad|r[eé]cord/.test(t) || /^-?\d+(?:[.,]\d+)?$/.test(a)) return 'number';
  return 'same-category';
}
const ELIGIBLE_OPTIONS={
  'ucl-club':['Real Madrid','Milan','Bayern Múnich','Liverpool','Barcelona','Ajax','Inter de Milán','Manchester United','Chelsea','Juventus','Benfica','Porto','Borussia Dortmund','Manchester City','Olympique de Marsella','Celtic','Feyenoord','Aston Villa','Hamburgo','Steaua de Bucarest','Estrella Roja','Paris Saint-Germain'],
  'libertadores-club':['River Plate','Boca Juniors','Independiente','Racing Club','Estudiantes','San Lorenzo','Flamengo','Palmeiras','Santos','São Paulo','Grêmio','Internacional','Atlético Mineiro','Cruzeiro','Corinthians','Nacional','Peñarol','Olimpia','LDU Quito','Colo-Colo','Once Caldas','Atlético Nacional','Botafogo'],
  'worldcup-winner-country':['Brasil','Alemania','Italia','Argentina','Francia','Uruguay','Inglaterra','España'],
  'worldcup-winner-female-country':['Estados Unidos','Alemania','Noruega','Japón','España'],
  'worldcup-finalist-country':['Brasil','Alemania','Italia','Argentina','Francia','Uruguay','Inglaterra','España','Países Bajos','Hungría','Checoslovaquia','Suecia','Croacia'],
  'worldcup-host-country':['Uruguay','Italia','Francia','Brasil','Suiza','Suecia','Chile','Inglaterra','México','Alemania','Argentina','España','Estados Unidos','Corea del Sur','Japón','Sudáfrica','Rusia','Qatar'],
  'copa-america-country':['Argentina','Uruguay','Brasil','Chile','Paraguay','Perú','Colombia','Bolivia'],
  'ballon-player':['Lionel Messi','Cristiano Ronaldo','Karim Benzema','Luka Modrić','Ronaldinho','Kaká','Rivaldo','Zinedine Zidane','Ronaldo Nazário','Luis Figo','George Weah','Marco van Basten','Michel Platini','Johan Cruyff','Paolo Rossi','Fabio Cannavaro','Andriy Shevchenko','Michael Owen'],
  player:['Lionel Messi','Cristiano Ronaldo','Diego Maradona','Pelé','Johan Cruyff','Zinedine Zidane','Ronaldo Nazário','Paolo Maldini','Enzo Francescoli','Juan Román Riquelme','Francesco Totti','Thierry Henry','Zlatan Ibrahimović','Xavi Hernández','Andrés Iniesta','Sergio Agüero','Roberto Baggio','David Beckham','Steven Gerrard','Didier Drogba'],
  coach:['Pep Guardiola','Carlo Ancelotti','José Mourinho','Jürgen Klopp','Alex Ferguson','Marcelo Gallardo','Lionel Scaloni','Vicente del Bosque','Tite','Arsène Wenger','Diego Simeone','Zinedine Zidane'],
  country:['Argentina','Brasil','Alemania','Francia','Italia','Uruguay','España','Inglaterra','Países Bajos','Croacia'],
  club:['River Plate','Boca Juniors','Barcelona','Real Madrid','Milan','Liverpool','Bayern Múnich','Chelsea','Arsenal','Inter de Milán','Manchester City','Manchester United','Juventus','PSG','Napoli'],
  stadium:['Wembley','Maracaná','Santiago Bernabéu','Camp Nou','San Siro','La Bombonera','Monumental'],
  city:['Buenos Aires','Madrid','Barcelona','Milán','Múnich','Londres','París','Liverpool'],
  nickname:['Millonarios','Xeneizes','Diablos Rojos','Colchoneros','Blaugranas','Reds','Gunners'],
  year:['1998','2002','2006','2010','2014','2018','2022','2024'],
  number:['10','12','15','20','25','30','50','100']
};
function buildSemanticOptions(q, allQuestions){
  const kind=questionKind(q), answer=String(q.answer??'').trim(), norm=x=>String(x).trim().toLocaleLowerCase('es');
  const fromBank=[];
  for(const item of allQuestions){
    if(!item || item.answer==null || item===q) continue;
    if(questionKind(item)!==kind) continue;
    const value=String(item.answer).trim();
    if(value && norm(value)!==norm(answer) && !fromBank.some(x=>norm(x)===norm(value))) fromBank.push(value);
  }
  const eligible=ELIGIBLE_OPTIONS[kind]||fromBank;
  // Para torneos, solo se admiten clubes/selecciones que efectivamente ganaron o disputaron esa competición.
  const pool=[...eligible,...fromBank].filter((x,i,a)=>norm(x)!==norm(answer)&&a.findIndex(y=>norm(y)===norm(x))===i);
  const distractors=shuffle(pool).slice(0,3);
  if(distractors.length!==3) return null; // nunca rellenar con una entidad de otro tipo.
  return shuffle([answer,...distractors]);
}

function makeQuestion(clubId, r){
  const c=CLUBS.find(x=>x.id===clubId);
  let bank={}; try { bank=require('./data/questions.json'); } catch {}
  const list=bank[clubId] || [];
  if(!list.length) return {type:'written',text:`Pregunta de ${c.name}: ¿Qué jugador histórico identificás como una de las grandes leyendas de este club?`,answer:LEGENDS[clubId],acceptedAnswers:[LEGENDS[clubId]],rareAnswers:[],options:null,category:'Jugadores',source:'starter'};
  r.globalQuestionHistory ||= new Set();
  const fresh=list.filter(q=>!r.globalQuestionHistory.has(String(q.text||q.id||'')));
  const q=(fresh.length?shuffle(fresh)[0]:shuffle(list)[0]);
  r.globalQuestionHistory.add(String(q.text||q.id||''));
  const all=Object.values(bank).flat();
  return {...q, acceptedAnswers:q.acceptedAnswers||[q.answer], rareAnswers:q.rareAnswers||[], options:buildSemanticOptions(q,all), questionKind:questionKind(q)};
}
function makeProximityQuestion(clubId, r){
  let bank=[]; try { bank=require('./data/proximity.json'); } catch {}
  const list=bank[clubId] || bank.default || [];
  if(list.length){ const history=r.proximityHistory[clubId] || (r.proximityHistory[clubId]=new Set()); return pickUnseen(list,history) || shuffle(list)[0]; }
  const c=CLUBS.find(x=>x.id===clubId);
  return {text:`Desafío de proximidad de ${c.name}: ¿En qué año se fundó el club?`,answer: c.id==='river'?1901:c.id==='boca'?1905:c.id==='barcelona'?1899:c.id==='realmadrid'?1902:c.id==='milan'?1899:c.id==='inter'?1908:c.id==='juventus'?1897:c.id==='liverpool'?1892:c.id==='arsenal'?1886:c.id==='bayern'?1900:c.id==='psg'?1970:1900};
}
function endTurn(r){
  const acting=player(r,r.currentTurn);
  if(acting){
    acting.ownTurns=(acting.ownTurns||0)+1;
    if(acting.ownTurns%2===0){
      const specials=(r.special[acting.id]||[]).map(id=>r.board.find(t=>t.id===id)).filter(t=>t?.owner===acting.id);
      specials.forEach(t=>{acting.score+=2;t.specialBonusEarned=(t.specialBonusEarned||0)+2;});
    }
  }
  r.currentTurn=r.players.find(p=>p.id!==r.currentTurn)?.id || r.players[0].id;
  r.turnNumber++;
  r.challenge=null;
  if(Date.now()>=r.endsAt) finishGame(r); else emitRoom(r);
}
function player(r,id){return r.players.find(p=>p.id===id);}
function validTurn(r,id){return r.status==='playing' && r.currentTurn===id && !r.challenge;}

io.on('connection', socket=>{
  socket.on('ranking:get',()=>socket.emit('ranking:data',publicRanking()));
  socket.on('room:list',()=>{
    const available=[...rooms.values()]
      .filter(r=>r.status==='lobby' && r.players.length===1)
      .map(r=>({code:r.code,hostName:r.players[0].name,createdAt:r.createdAt}))
      .sort((a,b)=>a.createdAt-b.createdAt);
    socket.emit('room:list:results',available);
  });
  socket.on('room:create', ({name,profileId})=>{
    if(!name?.trim()) return socket.emit('error:message','Escribí tu nombre.');
    let code; do{code=roomCode();}while(rooms.has(code));
    const cleanName=String(name||'').trim().slice(0,20); if(!cleanName) return socket.emit('error:message','Escribí tu nombre.');
    const p={id:socket.id,profileId:String(profileId||'').slice(0,80),name:cleanName,color:'blue',ready:false,score:0,ownTurns:0};
    const r={code,status:'lobby',players:[p],board:makeBoard().map(t=>({...t,pointsEarned:0,specialBonusEarned:0})),currentTurn:null,turnNumber:0,deadline:null,startedAt:null,endsAt:null,challenge:null,special:{},questionHistory:{},proximityHistory:{},globalQuestionHistory:new Set(),createdAt:Date.now()};
    rooms.set(code,r); socket.join(code); socket.emit('room:joined',{code,playerId:p.id,shareUrl:`${process.env.PUBLIC_URL||''}/?room=${code}`}); emitRoom(r);
  });
  socket.on('room:join', ({code,name,profileId})=>{
    const r=rooms.get(String(code||'').toUpperCase());
    if(!r) return socket.emit('error:message','No existe esa sala.');
    if(r.players.length>=2) return socket.emit('error:message','La sala ya está completa.');
    if(r.status!=='lobby') return socket.emit('error:message','La partida ya comenzó.');
    const cleanName=String(name||'Jugador 2').trim().slice(0,20); if(!cleanName) return socket.emit('error:message','Escribí tu nombre.');
    const p={id:socket.id,profileId:String(profileId||'').slice(0,80),name:cleanName,color:'red',ready:false,score:0,ownTurns:0};
    r.players.push(p); socket.join(r.code); socket.emit('room:joined',{code:r.code,playerId:p.id,shareUrl:`${process.env.PUBLIC_URL||''}/?room=${r.code}`}); emitRoom(r);
  });
  socket.on('player:ready',()=>{
    const r=[...rooms.values()].find(x=>x.players.some(p=>p.id===socket.id)); if(!r||r.status!=='lobby')return;
    const p=player(r,socket.id); p.ready=true;
    if(r.players.length===2 && r.players.every(x=>x.ready)){assignSpecial(r);startGame(r);} else emitRoom(r);
  });
  socket.on('turn:attack',({targetId})=>{
    const r=[...rooms.values()].find(x=>x.players.some(p=>p.id===socket.id)); if(!r||!validTurn(r,socket.id))return;
    const territory=r.board.find(t=>t.id===targetId); if(!territory||territory.owner===socket.id)return;
    const defender=territory.owner;
    const q=defender ? makeProximityQuestion(targetId, r) : makeQuestion(targetId, r);
    r.challenge={id:crypto.randomUUID(),kind:defender?'proximity':'attack',targetId,attackerId:socket.id,defenderId:defender,mode:'written',question:q,answers:{},startedAt:Date.now(),deadline:Date.now()+60000};
    io.to(r.code).emit('challenge:show',{id:r.challenge.id,kind:r.challenge.kind,targetId,clubName:territory.name,currentOwner:defender,attackerId:socket.id,attackerName:player(r,socket.id)?.name,category:q.category||'Fútbol',mode:'written',question:q.text,special:(r.special[socket.id]||[]).includes(targetId),deadline:r.challenge.deadline,participants:defender?[socket.id,defender]:[socket.id]});
    emitRoom(r);
  });
  socket.on('challenge:use-options',({challengeId})=>{
    const r=[...rooms.values()].find(x=>x.players.some(p=>p.id===socket.id));
    if(!r||!r.challenge||r.challenge.id!==challengeId)return;
    const ch=r.challenge;
    if(ch.kind!=='attack'||ch.attackerId!==socket.id||ch.mode!=='written'||ch.answers[socket.id]!==undefined||Date.now()>ch.deadline)return;
    if(!Array.isArray(ch.question.options)||ch.question.options.length!==4)return;
    ch.mode='options';
    socket.emit('challenge:options',{challengeId:ch.id,options:ch.question.options});
  });
  socket.on('challenge:answer',({challengeId,answer})=>{
    const r=[...rooms.values()].find(x=>x.players.some(p=>p.id===socket.id)); if(!r||!r.challenge||r.challenge.id!==challengeId)return;
    const ch=r.challenge; if(Date.now()>ch.deadline)return;
    const allowed=ch.kind==='proximity'?[ch.attackerId,ch.defenderId]:[ch.attackerId]; if(!allowed.includes(socket.id)||ch.answers[socket.id]!==undefined)return;
    ch.answers[socket.id]=String(answer).slice(0,120);
    io.to(r.code).emit('challenge:progress',{answered:Object.keys(ch.answers).length,needed:allowed.length});
    if(allowed.every(id=>ch.answers[id]!==undefined)) resolveChallenge(r);
  });
  socket.on('disconnect',()=>{
    for(const r of rooms.values()){
      const idx=r.players.findIndex(p=>p.id===socket.id); if(idx<0)continue;
      if(r.status==='lobby'){r.players.splice(idx,1); if(!r.players.length)rooms.delete(r.code); else emitRoom(r);}
      else if(r.status==='playing'||r.status==='countdown'){r.forfeit=socket.id; finishGame(r);}
      break;
    }
  });
});
function resolveChallenge(r){
  const ch=r.challenge; if(!ch)return;
  const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  const accepted=(ch.question.acceptedAnswers||[ch.question.answer]).map(x=>typeof x==='string'?{text:x,rare:false}:x);
  const attacker=player(r,ch.attackerId);
  if(ch.kind==='attack'){
    const submitted=norm(ch.answers[ch.attackerId]||'');
    const match=accepted.find(x=>norm(x.text)===submitted);
    const ok=!!match;
    const special=(r.special[attacker.id]||[]).includes(ch.targetId);
    const base=ok?(special?(ch.mode==='options'?4:8):(ch.mode==='options'?2:4)):0;
    const rarityBonus=ok && ch.mode!=='options' && (match.rare===true || (ch.question.rareAnswers||[]).some(x=>norm(typeof x==='string'?x:x.text)===submitted)) ? 4 : 0;
    const points=base+rarityBonus;
    if(ok){attacker.score+=points; const t=r.board.find(x=>x.id===ch.targetId); t.owner=attacker.id; t.pointsEarned=(t.pointsEarned||0)+points;}
    io.to(r.code).emit('challenge:result',{kind:'attack',correct:ch.question.answer,success:ok,attackerId:ch.attackerId,points,rarityBonus,matchedAnswer:match?.text||null});
    endTurn(r); return;
  }
  const a=Number(ch.answers[ch.attackerId]); const d=Number(ch.answers[ch.defenderId]);
  const correct=Number(ch.question.answer);
  const da=Number.isFinite(a)&&ch.answers[ch.attackerId]!==''?Math.abs(a-correct):Infinity, dd=Number.isFinite(d)&&ch.answers[ch.defenderId]!==''?Math.abs(d-correct):Infinity;
  let winner=null;
  if(da<dd) winner=ch.attackerId; else if(dd<da) winner=ch.defenderId;
  let pointsRemoved=0;
  if(winner){
    const t=r.board.find(x=>x.id===ch.targetId);
    if(t && t.owner && t.owner!==winner){
      const previous=player(r,t.owner);
      pointsRemoved=(t.pointsEarned||0)+(t.specialBonusEarned||0);
      if(previous) previous.score-=pointsRemoved;
      t.pointsEarned=0; t.specialBonusEarned=0;
    }
    if(t)t.owner=winner;
  }
  io.to(r.code).emit('challenge:result',{kind:'proximity',correct:ch.question.answer,attackerAnswer:a,defenderAnswer:d,winnerId:winner,tie:da===dd,pointsRemoved});
  endTurn(r);
}
setInterval(()=>{for(const r of rooms.values()){
  if(r.status==='playing'&&Date.now()>=r.endsAt){finishGame(r);continue;}
  if(r.challenge&&Date.now()>=r.challenge.deadline){
    const ch=r.challenge;
    if(ch.kind==='attack'){
      io.to(r.code).emit('challenge:result',{kind:'attack',correct:ch.question.answer,success:false,attackerId:ch.attackerId,points:0,timeout:true}); endTurn(r);
    } else {
      for(const id of [ch.attackerId,ch.defenderId]) if(ch.answers[id]===undefined)ch.answers[id]='';
      resolveChallenge(r);
    }
  }
}},1000);
server.listen(PORT,()=>console.log(`TUZZI TEG escuchando en ${PORT}`));
