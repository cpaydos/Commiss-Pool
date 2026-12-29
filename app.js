const DATA=window.POOL_DATA;
const staticHistoryScores=Object.assign({},DATA.history?.[1]?.scores||{},DATA.history?.[2]?.scores||{},DATA.history?.[3]?.scores||{},DATA.history?.[4]?.scores||{},DATA.history?.[5]?.scores||{},DATA.history?.[6]?.scores||{},DATA.history?.[7]?.scores||{},DATA.history?.[8]?.scores||{},DATA.history?.[9]?.scores||{},DATA.history?.[10]?.scores||{},DATA.history?.[11]?.scores||{},DATA.history?.[12]?.scores||{},DATA.history?.[13]?.scores||{},DATA.history?.[14]?.scores||{},DATA.history?.[15]?.scores||{},DATA.history?.[16]?.scores||{});
const state={scores:{},historyScores:staticHistoryScores,lastUpdated:null,overallView:'second'};
const PAYOUTS={weekly:2500,half:[['Most Wins',1800],['2nd Place',1370],['3rd Place',1000],['47th Place – Alpha Sort',650],['Last Place',650],['1st Back-to-Back 0’s',650],['Bonus',3000]]};
const REMOVED_ENTRY_IDS=new Set([104]);
const $=id=>document.getElementById(id);
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const favoriteOf=g=>g.favorite;
const gameById=Object.fromEntries(DATA.games.map(g=>[g.id,g]));
const SEASON={currentWeek:17,firstHalf:[1,2,3,4,5,6,7,8,9],secondHalf:[10,11,12,13,14,15,16,17,18],lockedWeeks:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]};
const aliases={
  'MIDD TENN':'MIDDLE TENNESSEE','MIAMI (FL)':'MIAMI','SAN JOSE ST':'SAN JOSE STATE','EASTERN MICH':'EASTERN MICHIGAN','BOISE ST':'BOISE STATE','NORTH DAKOTA ST':'NORTH DAKOTA STATE','KANSAS ST':'KANSAS STATE','OKLAHOMA ST':'OKLAHOMA STATE','OREGON ST':'OREGON STATE','ARIZONA ST':'ARIZONA STATE','GEORGIA ST':'GEORGIA STATE','WASHINGTON ST':'WASHINGTON STATE','UTAH ST':'UTAH STATE','TEXAS ST':'TEXAS STATE','APP ST':'APPALACHIAN STATE','SOUTH FLORIDA':'SOUTH FLORIDA','FLORIDA ATLANTIC':'FLORIDA ATLANTIC','SAM HOUSTON':'SAM HOUSTON','OLD DOMINION':'OLD DOMINION','UCF':'UCF','UTSA':'UTSA','UL-MONROE':'UL MONROE','SAN DIEGO ST':'SAN DIEGO STATE','FRESNO ST':'FRESNO STATE','BOSTON COLLEGE':'BOSTON COLLEGE','FIU':'FLORIDA INTERNATIONAL','PITT':'PITTSBURGH','UCONN':'CONNECTICUT','PENN ST':'PENN STATE','MISSISSIPPI ST':'MISSISSIPPI STATE','SACRAMENTO ST':'SACRAMENTO STATE','JACKSONVILLE ST':'JACKSONVILLE STATE','GEORGIA ST':'GEORGIA STATE','FRESNO ST':'FRESNO STATE','HAWAII':'HAWAI’I','NEW MEXICO ST':'NEW MEXICO STATE','UTAH ST':'UTAH STATE','TEXAS ST':'TEXAS STATE','UCF':'CENTRAL FLORIDA','UAB':'UAB','UCF':'UCF','UCLA':'UCLA','USC':'USC'
};
function teamMatches(line,espn){const a=norm(line),b=norm(espn);const aliasKey=Object.keys(aliases).find(k=>norm(k)===a);const alias=aliasKey?aliases[aliasKey]:line;const aa=norm(alias);return a===b||aa===b||b.includes(a)||b.includes(aa)||a.includes(b)||aa.includes(b)}
function classifyPick(p,g,scoreMap=state.scores){
  const sc=scoreMap[g.id];
  if(!sc||sc.status==='scheduled')return 'pending';
  if(sc.status==='in')return 'live';
  if(sc.status!=='final')return 'pending';
  const away=sc.awayScore,home=sc.homeScore;
  if(p.kind==='total'){const total=away+home;if(total===g.total)return 'loss';return String(p.direction||'').toLowerCase()==='over'?(total>g.total?'win':'loss'):(total<g.total?'win':'loss')}
  const favorite=norm(favoriteOf(g)),pickIsFavorite=norm(p.team)===favorite;
  const favoriteMargin=norm(g.home)===favorite?home-away:away-home;
  if(pickIsFavorite)return favoriteMargin===g.spread?'loss':favoriteMargin>g.spread?'win':'loss';
  const underdogMargin=-favoriteMargin;
  return underdogMargin===-g.spread?'loss':underdogMargin+g.spread>0?'win':'loss';
}
function bonusStatus(e,gameMap=gameById,scoreMap=state.scores){if(!e.bonus||!e.bonus.gameId)return 'pending';const p=e.bonus,g=gameMap[p.gameId],sc=g&&scoreMap[g.id];if(!g)return 'pending';if(!sc||sc.status==='scheduled')return 'pending';if(sc.status==='in')return 'live';if(sc.status!=='final')return 'pending';const awayPick=norm(p.team)===norm(g.away),picked=awayPick?sc.awayScore:sc.homeScore,other=awayPick?sc.homeScore:sc.awayScore;return picked>other?'alive':'eliminated'}
function record(e,gameMap=gameById,scoreMap=state.scores){if(e.noPickForfeit){const allFinal=DATA.games.every(g=>scoreMap[g.id]?.status==='final');return allFinal?{r:['loss','loss','loss','loss'],w:0,l:4,live:0,pending:0,notLoaded:false,forfeited:true}:{r:[],w:0,l:0,live:0,pending:4,notLoaded:true,forfeited:true}}if(!Array.isArray(e.picks)||e.picks.length===0)return{r:[],w:0,l:0,live:0,pending:4,notLoaded:true};const r=e.picks.map(p=>classifyPick(p,gameMap[p.gameId],scoreMap));return{r,w:r.filter(x=>x==='win').length,l:r.filter(x=>x==='loss').length,live:r.filter(x=>x==='live').length,pending:r.filter(x=>x==='pending').length,notLoaded:false}}
function sortEntries(arr){return arr.sort((a,b)=>{const ra=record(a),rb=record(b);if(rb.w!==ra.w)return rb.w-ra.w;if(ra.l!==rb.l)return ra.l-rb.l;if(rb.live!==ra.live)return rb.live-ra.live;return a.id-b.id})}
function isFavorite(id){return getFavorites().has(String(id))}
function getFavorites(){try{return new Set(JSON.parse(localStorage.getItem('commissFavorites')||'[]').map(String))}catch{return new Set()}}
function toggleFavorite(id){const f=getFavorites();const key=String(id);f.has(key)?f.delete(key):f.add(key);localStorage.setItem('commissFavorites',JSON.stringify([...f]));render()}
function starButton(e){return `<button class="star-btn ${isFavorite(e.id)?'starred':''}" data-star="${e.id}" aria-label="${isFavorite(e.id)?'Remove':'Add'} ${esc(e.name)} ${isFavorite(e.id)?'from':'to'} favorites">${isFavorite(e.id)?'★':'☆'}</button>`}
function render(){renderLeaderboard();renderOverall();renderBonus();renderGames();renderDistribution();renderPayouts();renderPoints();updateHero()}
function weekRows(week){return historyForWeek(week)||[]}
function weekPayoutRows(week){
  if(week===SEASON.currentWeek){if(DATA.entries.some(e=>e.picks?.length))return DATA.entries.filter(e=>!e.noPickForfeit).map(e=>{const r=record(e);return{id:e.id,name:e.name,w:r.w,l:r.l}});return []}
  const rows=weekRows(week)||[];
  // Locked historical bounty records are authoritative if the stored row format ever changes.
  const payout=DATA.history?.[week]?.payoutRecord;
  if(payout?.winners?.length){
    const byId=new Map(rows.map(r=>[Number(r.id),r]));
    for(const winner of payout.winners){const prior=byId.get(Number(winner.id))||{};byId.set(Number(winner.id),{...prior,id:Number(winner.id),name:winner.name||prior.name,w:4,l:0,payout:Number(winner.amount)||0});}
    return [...byId.values()];
  }
  return rows;
}
const POINTS_BY_WEEK={
  1:{'AVERAGE JOES':278,'BAD HOMBRES':278,'CHAMPION SWEATPANTS':278,'JOE VALLACHI\'S SON':278,'MODEL C':278,'SLIME PIGS':278,'SPEED NOT ACCURACY':278,'THE HORSE':278,'TWGSITW':278},
  2:{'44&10':625,'FLANSAM':625,'GREEK\'S KID':625,'SAMBA':625},
  3:{'CASPER':500,'DOE LANE BOYZ':500,'LOLO THE MILF':500,'PETER THE GOOD':500,'SEAL WITH IT':325,'SOUTHIE BOYS':500,'THE HORSE':325},
  4:{'AIDEN BRADY':278,'BARTLES & JAMES':278,'BIG K':278,'DOIN WORK':278,'FAST EDDIE':278,'FLANSAM':278,'M & M BOYS':278,'PAPA EAGLE':278,'SNAKE BEAR':278},
  5:{'ANGRY BEAVERS':417,'B&M':417,'SLIME PIGS':417,'SLOPPY STEAKS':417,'THE FUTURE CHAMP':417,'TOMMY PO':417},
  6:{'HONK SHOE':1250,'YETI':1250},
  12:{'BOX TO WIRE':833,'JETMAN':833,'TOMMY B':833},
  13:{"BAD HOMBRES":132,"BOBBY G & SON":132,"BOX TO WIRE":132,"C&K ENTERPRISES":132,"COLOMBO 21":132,"EL NINO":132,"EXETER HAWKS":132,"FAT ATTACK":132,"HOW YA DOON":132,"ITALIAN FIGHTING IRISH":132,"JET":132,"JOE VALLACHI'S GRANDSON":132,"MEOW KITTY":132,"PETE'S COLTS":132,"SLIME PIGS":132,"THE FRUITCAKES":132,"THE HORSE":132,"TOMMY G":132,"YOU BET 2":132}
};
function pointsForEntryName(name,week){
  const map=POINTS_BY_WEEK[week]||{};
  const key=Object.keys(map).find(k=>norm(k)===norm(name));
  const weekly=key?(Number(map[key])||0):(()=>{const winners=DATA.history?.[week]?.payoutRecord?.winners||[];const winner=winners.find(x=>norm(x.name)===norm(name));return Number(winner?.amount)||0})();
  const bonus=DATA.history?.[week]?.bonusPayoutRecord;
  const bonusAmount=bonus&&norm(bonus.winnerName)===norm(name)?Number(bonus.amount)||0:0;
  const b2b=(DATA.history?.[week]?.payoutOverrides?.backToBackZero||[]).find(x=>norm(x.name)===norm(name));
  return weekly+bonusAmount+(Number(b2b?.amount)||0);
}
function pointsWeeksForView(view){
  return view==='first'?[1,2,3,4,5,6,7,8,9]:view==='second'?[10,11,12,13,14,15,16,17,18]:view==='season'?[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18]:[Number(view.replace('week',''))];
}
const FIRST_HALF_PLACEMENT_AWARDS={
  'SLIME PIGS':{label:'1st Place',amount:1800},
  'SPEED NOT ACCURACY':{label:'2nd Place',amount:1370},
  'SIZZLING FAJITAS':{label:'3rd Place',amount:1000},
  'TOBINOLAS':{label:'47th Place',amount:650},
  'SEAL WITH IT':{label:'Last Place',amount:650}
};
function firstHalfPlacementAward(name){
  const key=Object.keys(FIRST_HALF_PLACEMENT_AWARDS).find(k=>norm(k)===norm(name));
  return key?FIRST_HALF_PLACEMENT_AWARDS[key]:null;
}
function pointsRows(view){
  const weeks=pointsWeeksForView(view);
  const includeFirstHalfAwards=view==='first'||view==='season';
  const entries=DATA.entries.filter(e=>!REMOVED_ENTRY_IDS.has(e.id));
  return entries.map(e=>{
    const vals=weeks.map(w=>pointsForEntryName(e.name,w));
    const placement=includeFirstHalfAwards?(firstHalfPlacementAward(e.name)?.amount||0):0;
    return{id:e.id,name:e.name,points:vals.reduce((a,b)=>a+b,0)+placement,weeks:vals,placement};
  })
    .filter(r=>r.points>0)
    .sort((a,b)=>b.points-a.points||a.name.localeCompare(b.name));
}
function openPointsBreakdown(entryId,view){
  const e=DATA.entries.find(x=>x.id===entryId);if(!e)return;
  const weeks=pointsWeeksForView(view);
  const contributions=weeks.map(w=>({week:w,points:pointsForEntryName(e.name,w)})).filter(x=>x.points>0);
  const placement=(view==='first'||view==='season')?firstHalfPlacementAward(e.name):null;
  const total=contributions.reduce((sum,x)=>sum+x.points,0)+(placement?.amount||0);
  const viewLabel=view==='first'?'First Half':view==='second'?'Second Half':view==='season'?'Overall':`Week ${Number(view.slice(4))}`;
  const backToBackOverrides=weeks.flatMap(w=>(DATA.history?.[w]?.payoutOverrides?.backToBackZero||[]).map(o=>({...o,week:w})));
  $('modalContent').innerHTML=`<div class="detail-header"><h2>${esc(e.name)}</h2><div class="detail-record">${total.toLocaleString()} points</div><div class="entry-meta">${viewLabel} breakdown · tap a week to see what contributed</div></div><div class="points-breakdown">${contributions.map(x=>{const override=backToBackOverrides.find(o=>Number(o.id)===Number(e.id)&&o.week===x.week);const isBackToBack=Boolean(override);const label=isBackToBack?'Back-to-Back 0’s bonus':'Weekly 4–0 bounty';return `<div class="pick-detail points-breakdown-row"><div><div class="pick-main">Week ${x.week} · ${label}</div><div class="pick-sub">${isBackToBack?'Back-to-Back 0’s prize':'Weekly winner'} · $${x.points.toLocaleString()} won</div></div><strong>${x.points.toLocaleString()} <span class="points-dollar">points</span></strong></div>`}).join('')}${placement?`<div class="pick-detail points-breakdown-row"><div><div class="pick-main">First-Half ${esc(placement.label)} Award</div><div class="pick-sub">Official first-half placement payout</div></div><strong>${placement.amount.toLocaleString()} <span class="points-dollar">points</span></strong></div>`:''}</div><div class="payout-note">Total: <strong>${total.toLocaleString()} points</strong>. Includes weekly awards, the recorded survivor bonus, and any first-half placement award. Weekly values follow the official points sheet.</div>`;
  $('entryModal').classList.remove('hidden');
}
function renderPoints(){
  const sel=$('pointsView');if(!sel)return;
  const options=[['season','Overall'],['first','First Half'],['second','Second Half'],...SEASON.firstHalf.map(w=>[`week${w}`,`Week ${w}`]),...SEASON.secondHalf.map(w=>[`week${w}`,`Week ${w}`])];
  const current=sel.value||'season';
  sel.innerHTML=options.map(([v,l])=>{const n=v.startsWith('week')?Number(v.slice(4)):0;const available=v==='season'||(v==='first'&&SEASON.currentWeek>=1)||(v==='second'&&SEASON.currentWeek>=10)||(n>0&&n<=SEASON.currentWeek);return `<option value="${v}" ${available?'':'disabled'}>${l}${n>0&&SEASON.lockedWeeks.includes(n)?' · Final':''}</option>`}).join('');
  sel.value=options.some(x=>x[0]===current&&!sel.querySelector(`option[value="${current}"]`)?.disabled)?current:'season';
  const view=sel.value;const rows=pointsRows(view);
  const label=view==='season'?`Overall · through Week ${SEASON.currentWeek}`:view==='first'?`First Half · through Week ${Math.min(SEASON.currentWeek,9)}`:view==='second'?`Second Half · through Week ${SEASON.currentWeek}`:`Week ${Number(view.slice(4))} · ${SEASON.lockedWeeks.includes(Number(view.slice(4)))?'Final':'Current'}`;
  $('pointsContext').textContent=`${label} · rounded points from the official points sheet`;
  const aggregate=view==='season'||view==='first'||view==='second';
  $('pointsList').innerHTML=rows.map((r,i)=>`<div class="payout-row payout-entry points-entry-row" data-points-entry="${r.id}" data-points-view="${view}" role="button" tabindex="0"><div><strong>${i+1}. ${esc(r.name)}</strong><small>${r.points.toLocaleString()} points${aggregate?' · tap for breakdown':''}</small></div><strong>${r.points.toLocaleString()}</strong></div>`).join('')||'<div class="empty">No winners recorded for this week yet.</div>';
  $('pointsList').querySelectorAll('[data-points-entry]').forEach(row=>{
    const open=()=>openPointsBreakdown(Number(row.dataset.pointsEntry),row.dataset.pointsView);
    row.onclick=open;
    row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}};
  });
}

function renderPayouts(){
  $('payoutSummary').innerHTML=`<div class="payout-stat"><strong>${PAYOUTS.weekly.toLocaleString()}</strong><span>Weekly bounty</span></div><div class="payout-stat"><strong>${PAYOUTS.half.reduce((a,x)=>a+x[1],0).toLocaleString()}</strong><span>Half prizes</span></div><div class="payout-stat"><strong>${(PAYOUTS.weekly*18+PAYOUTS.half.reduce((a,x)=>a+x[1],0)*2).toLocaleString()}</strong><span>Listed prizes</span></div>`;
  const sel=$('payoutWeek'); if(sel){const selected=sel.value;const weeks=Array.from({length:SEASON.currentWeek},(_,i)=>i+1);const opts=weeks.map(w=>`<option value="${w}">Week ${w}${w<SEASON.currentWeek?' · Final':' · Current'}</option>`).join('');if(sel.innerHTML!==opts)sel.innerHTML=opts;if(selected && weeks.includes(Number(selected)))sel.value=selected;else sel.value=String(SEASON.currentWeek)}
  const week=Number(sel?.value||1),rows=weekPayoutRows(week),fours=rows.filter(r=>Number(r.w)===4&&Number(r.l)===0); const override3=DATA.history?.[3]?.payoutOverrides?.backToBackZero||[]; const override12=DATA.history?.[12]?.payoutOverrides?.backToBackZero||[];
  if(!rows.length)$('weeklyPayout').innerHTML=`<div class="payout-row"><div><strong>Week ${week} bounty</strong><small>Results will appear once that week's picks are loaded.</small></div><strong>Pending</strong></div>`;
  else if(!fours.length)$('weeklyPayout').innerHTML=`<div class="payout-row"><div><strong>Week ${week} · Final</strong><small>No entries finished 4–0.</small></div><strong>0</strong></div>`;
  else{const frozen=DATA.history?.[week]?.payoutRecord;const amounts=new Map((frozen?.winners||[]).map(w=>[Number(w.id),Number(w.amount)||0]));const shareFor=r=>amounts.has(Number(r.id))?amounts.get(Number(r.id)):PAYOUTS.weekly/fours.length;const distributed=fours.reduce((sum,r)=>sum+shareFor(r),0);const remainder=Number(frozen?.unallocatedRemainder)||0;const money=n=>Number(n).toLocaleString(undefined,{minimumFractionDigits:0,maximumFractionDigits:2});$('weeklyPayout').innerHTML=`<div class="payout-row payout-highlight"><div><strong>Week ${week} · ${fours.length} ${fours.length===1?'winner':'winners'} at 4–0</strong><small>${money(distributed)} distributed${remainder?` · ${money(remainder)} undistributed after rounding down`:''}</small></div><strong>${money(distributed)}</strong></div>${fours.map(r=>`<div class="payout-row payout-entry" data-entry="${r.id}" data-week="${week}" role="button" tabindex="0"><div><strong>${esc(r.name)}</strong><small>Week ${week} record · Tap to view picks</small></div><strong>${money(shareFor(r))}</strong></div>`).join('')}` }
  bindEntryRows($('weeklyPayout'));bindStars($('weeklyPayout'));
  $('weeklyPayout').querySelectorAll('.payout-entry').forEach(row=>row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();row.click()}});
  const bonusAward=DATA.history?.[8]?.bonusPayoutRecord;
  const firstHalfAwardees={'Most Wins':'SLIME PIGS','2nd Place':'SPEED NOT ACCURACY','3rd Place':'SIZZLING FAJITAS','47th Place – Alpha Sort':'TOBINOLAS','Last Place':'SEAL WITH IT'};
  $('halfPayouts').innerHTML=PAYOUTS.half.map(([name,amt])=>`<div class="payout-row"><div><strong>${esc(name)}</strong><small>${firstHalfAwardees[name]?`First half: ${esc(firstHalfAwardees[name])} · second-half award remains open`:'Per half · awarded in Weeks 1–9 and 10–18'}</small></div><strong>${amt.toLocaleString()}</strong></div>`).join('') + (bonusAward?`<div class="payout-row payout-highlight"><div><strong>First-Half Survivor Bonus · ${esc(bonusAward.winnerName)}</strong><small>Week 8 · Awarded</small></div><strong>${Number(bonusAward.amount).toLocaleString()}</strong></div>`:'') + (override3.length?`<div class="payout-row payout-highlight"><div><strong>Week 3 Back-to-Back 0’s · Split</strong><small>THE HORSE · $325 &nbsp;|&nbsp; SEAL WITH IT · $325</small></div><strong>$650</strong></div>`:'') + (override12.length?`<div class="payout-row payout-highlight"><div><strong>Week 12 Back-to-Back 0’s · ${esc(override12[0].name)}</strong><small>Second Half · Awarded</small></div><strong>${Number(override12[0].amount).toLocaleString()}</strong></div>`:'');
}
function renderLeaderboard(){
  const q=$('search').value.toLowerCase(),f=$('statusFilter').value,favOnly=$('favoriteFilter').checked;
  let arr=sortEntries([...DATA.entries]).filter(e=>e.name.toLowerCase().includes(q));
  if(favOnly)arr=arr.filter(e=>isFavorite(e.id));
  if(f!=='all')arr=arr.filter(e=>{const r=record(e);return f==='live'?r.live>0:f==='done'?r.pending===0:f==='pending'?r.pending>0:false});
  const list=$('leaderboardList');
  list.innerHTML=arr.map((e,i)=>{const r=record(e),cls=r.live?'live':r.w?'win':'';return `<div class="entry-row" data-entry="${e.id}"><div class="rank ${i<3?'top':''}">${i+1}</div><div class="entry-copy">${starButton(e)}<div><div class="entry-name">${esc(e.name)}</div><div class="entry-meta">${r.notLoaded?'Picks not loaded':`${r.pending} remaining`}${e.autoPick?' · commissioner auto-pick':''}</div></div></div><div class="record ${cls}">${r.w}-${r.l}<small>${r.live?`${r.live} live`:r.pending?`${r.pending} pending`:'complete'}</small></div></div>`}).join('')||'<div class="empty">No entries found.</div>';
  bindEntryRows(list);bindStars(list)
}
function historyForWeek(week){
  const h=DATA.history?.[week];
  if(h?.rows)return h.rows.map(row=>({
    ...row,
    w:Number.isFinite(Number(row.w))?Number(row.w):Number(row.weekRecord?.wins??0),
    l:Number.isFinite(Number(row.l))?Number(row.l):Number(row.weekRecord?.losses??0),
    bonus:row.bonus??row.bonusStatus??'pending'
  }));
  if(h?.entries&&h?.games){
    const gm=Object.fromEntries(h.games.map(g=>[g.id,g]));
    const rows=h.entries.map(e=>{const r=record(e,gm,state.historyScores);return{id:e.id,name:e.name,w:r.w,l:r.l,bonus:bonusStatus(e,gm,state.historyScores)}});
    return rows;
  }
  if(week===SEASON.currentWeek)return DATA.entries.map(e=>{const r=record(e);return{id:e.id,name:e.name,w:r.w,l:r.l,bonus:bonusStatus(e)}});
  return null;
}
function cumulativeForRange(startWeek,week){
  const totals=new Map();
  for(let w=startWeek;w<=week;w++){
    const rows=historyForWeek(w);if(!rows)continue;
    for(const row of rows){if(row.id===104||row.name==='ROOSTERS')continue;const t=totals.get(row.id)||{id:row.id,name:row.name,w:0,l:0,bonusWins:0,bonusEliminated:0};t.w+=Number(row.w||0);t.l+=Number(row.l||0);if(row.bonus==='alive'||row.bonus==='win')t.bonusWins++;if(row.bonus==='eliminated'||row.bonus==='loss')t.bonusEliminated++;totals.set(row.id,t)}
  }
  return [...totals.values()];
}
function cumulativeForThrough(week){return cumulativeForRange(1,week)}
function overallRows(view){
  if(view==='season')return cumulativeForThrough(SEASON.currentWeek);
  if(view==='first')return cumulativeForRange(1,Math.min(SEASON.currentWeek,9));
  if(view==='second'){
    if(SEASON.currentWeek<10)return [];
    return cumulativeForRange(10,SEASON.currentWeek);
  }
  const week=Number(view.replace('week',''));return historyForWeek(week)||[];
}
function sortOverall(rows){return rows.sort((a,b)=>{if(b.w!==a.w)return b.w-a.w;if(a.l!==b.l)return a.l-b.l;return String(a.name||'').localeCompare(String(b.name||''),undefined,{sensitivity:'base'})})}
function renderOverall(){
  const view=$('overallWeek').value||(SEASON.currentWeek>=10?'second':'season');state.overallView=view;const rows=sortOverall(overallRows(view));
  const currentLabel=view==='season'?`Season Total · through Week ${SEASON.currentWeek}`:view==='first'?`First Half · through Week ${Math.min(SEASON.currentWeek,9)}`:view==='second'?`Second Half · through Week ${SEASON.currentWeek}`:`Week ${view.replace('week','')} · ${SEASON.lockedWeeks.includes(Number(view.replace('week','')))?'Final':'Current'}`;
  $('overallContext').textContent=currentLabel;const favOnly=$('overallFavoriteFilter').checked;const activeRows=rows.filter(r=>!REMOVED_ENTRY_IDS.has(r.id));const filtered=favOnly?activeRows.filter(r=>isFavorite(r.id)):activeRows;const weekNum=view.startsWith('week')?Number(view.slice(4)):null;
  const rankById=new Map(activeRows.map((r,i)=>[r.id,i+1]));
  $('overallList').innerHTML=filtered.map(r=>{const rank=rankById.get(r.id)||0;return `<div class="overall-row" data-entry="${r.id}" data-week="${weekNum||''}"><div class="rank ${rank<=3?'top':''}">${rank}</div><div class="overall-copy">${starButton({id:r.id,name:r.name})}<div><div class="entry-name">${esc(r.name)}</div><div class="entry-meta">${r.w+r.l?r.w+'–'+r.l:'No results yet'} · ${r.bonusEliminated>0?'BONUS OUT':'BONUS ALIVE'}</div></div></div><div class="overall-record">${r.w}-${r.l}</div></div>`}).join('')||'<div class="empty">No entries found.</div>';
  const hist=$('historicalWeekPanel');if(hist)hist.innerHTML=weekNum?renderHistoricalWeek(weekNum):'';bindEntryRows($('overallList'));bindStars($('overallList'))
}
function renderHistoricalWeek(week){
  const h=DATA.history?.[week];if(!h)return '';const games=h.games||[];const finalCount=games.filter(g=>state.historyScores[g.id]?.status==='final').length;const rows=weekRows(week);const fours=rows.filter(r=>r.w===4&&r.l===0);const share=fours.length?PAYOUTS.weekly/fours.length:0;
  const override3=week===3?(h.payoutOverrides?.backToBackZero||[]):[]; const payout=fours.length?`<div class="history-payout-card"><div><strong>${fours.length} ${fours.length===1?'entry':'entries'} went 4–0</strong><small>2,500 weekly bounty · ${share.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})} each</small></div>${fours.map(r=>`<div class="history-payout-row"><span>${esc(r.name)}</span><strong>${share.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}</strong></div>`).join('')}</div>`:override3.length?`<div class="history-payout-card"><div><strong>Back-to-Back 0’s · Week 3</strong><small>$650 prize split between two entries</small></div>${override3.map(x=>`<div class="history-payout-row"><span>${esc(x.name)}</span><strong>${x.amount.toLocaleString()}</strong></div>`).join('')}</div>`:`<div class="history-payout-card"><strong>Week ${week} weekly bounty</strong><small>${rows.length?'No 4–0 entries':'Results pending'}</small></div>`;
  const gamesHtml=games.map(g=>{const sc=state.historyScores[g.id];return `<div class="game-row historical-game"><div class="game-top"><div><div class="game-status ${sc?.status||'scheduled'}">${sc?.status==='final'?'FINAL':'PENDING'}</div><div class="game-teams">${esc(g.away)} @ ${esc(g.home)}</div></div><div class="game-score">${sc?.awayScore!=null?`${sc.awayScore} - ${sc.homeScore}`:'—'}</div></div><div class="game-line">Official: ${esc(favoriteOf(g))} -${g.spread} · Total ${g.total}</div></div>`}).join('');
  return `<div class="history-section"><div class="section-heading"><div><h3>Week ${week} Results · Final</h3><p>${finalCount}/${games.length} games final</p></div></div>${payout}<div class="history-games">${gamesHtml}</div></div>`;
}

function showSnakeBearEasterEgg(){
  let overlay=$('snakeBearEasterEgg');
  if(!overlay){
    overlay=document.createElement('div');
    overlay.id='snakeBearEasterEgg';
    overlay.className='snake-bear-overlay';
    overlay.innerHTML=`<div class="snake-bear-card"><img class="snake-bear-image" src="snake-bear-easter-egg.png" alt="Don't let Snake Bear get hot!"><div class="snake-bear-hint">Tap anywhere to close</div></div>`;
    document.body.appendChild(overlay);
    overlay.onclick=()=>overlay.remove();
  }
  overlay.classList.remove('snake-bear-shake');
  void overlay.offsetWidth;
  overlay.classList.add('snake-bear-shake');
}
function bindSnakeBear(container){
  const row=container?.querySelector?.('[data-entry="112"]');
  if(!row)return;
  let timer=null;
  const clear=()=>{if(timer){clearTimeout(timer);timer=null}};
  row.addEventListener('pointerdown',()=>{clear();timer=setTimeout(()=>{timer=null;showSnakeBearEasterEgg()},750)});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>row.addEventListener(ev,clear));
}

function bindEntryRows(container){container.querySelectorAll('[data-entry]').forEach(x=>x.onclick=ev=>{if(ev.target.closest('[data-star]'))return;openEntry(+x.dataset.entry,x.dataset.week?Number(x.dataset.week):null)});bindSnakeBear(container)}
function bindStars(container){container.querySelectorAll('[data-star]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();toggleFavorite(+b.dataset.star)})}
function populateOverallSelector(){
  const sel=$('overallWeek');
  const options=[['season','Season Total'],['first','First Half'],...SEASON.firstHalf.map(w=>[`week${w}`,`Week ${w}${SEASON.lockedWeeks.includes(w)?' · Final':''}`]),['second','Second Half'],...SEASON.secondHalf.map(w=>[`week${w}`,`Week ${w}${SEASON.lockedWeeks.includes(w)?' · Final':''}`])];
  sel.innerHTML=options.map(([v,l])=>{const n=v.startsWith('week')?Number(v.slice(4)):0;const available=v==='season'||(v==='first'&&SEASON.currentWeek>=1)||(v==='second'&&SEASON.currentWeek>=10)||(n>0&&n<=SEASON.currentWeek);return `<option value="${v}" ${available?'':'disabled'}>${l}</option>`}).join('');sel.value=SEASON.currentWeek>=10?'second':'season'
}
const FINAL_BONUS_OUT={1:new Set([7,20,30,33,77,90,134]),2:new Set([7,20,30,33,77,90,134]),3:new Set([4,5,9,12,13,18,22,25,28,31,32,36,37,42,50,51,54,56,66,75,78,84,89,91,94,95,97,99,101,102,106,108,115,121,123,124,125,130]),4:new Set([8,16,23,26,27,29,38,40,45,47,48,49,53,57,59,61,62,63,69,71,73,76,80,81,82,83,96,98,107,112,113,117,122,127,133])};
function priorBonusStatus(id){for(const w of [3,2,1]){if(FINAL_BONUS_OUT[w]?.has(id))return 'eliminated';const rows=historyForWeek(w);const hit=rows?.find(r=>r.id===id);if(hit?.bonus)return hit.bonus;}return null}
function renderBonus(){
  const week=Number($('bonusWeek')?.value||5);
  const order={alive:0,live:1,pending:2,eliminated:3};
  if(week===1){
    const h=DATA.history?.[1],gm=h?Object.fromEntries(h.games.map(g=>[g.id,g])):{};
    const arr=(h?.entries||[]).map(e=>({e,s:FINAL_BONUS_OUT[1]?.has(e.id)?'eliminated':bonusStatus(e,gm,state.historyScores)})).sort((a,b)=>order[a.s]-order[b.s]||a.e.id-b.e.id);
    const alive=arr.filter(x=>x.s==='alive').length;$('bonusAlive').textContent=`${alive} alive`;
    $('bonusContext').textContent='Week 1 · Final · max favorite 9 points';
    $('bonusList').innerHTML=arr.map(({e,s})=>`<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">${esc(e.bonus?.team||'Not loaded')}</div></div></div><div class="${s==='eliminated'?'eliminated':s==='alive'?'alive':''}">${s==='eliminated'?'OUT':s==='alive'?'ALIVE':'PENDING'}</div></div>`).join('');
  }else if(week===2){
    const h=DATA.history?.[2]; const arr=(h?.entries||[]).filter(e=>e.name!=='HH & PABLO').map(e=>{const s=FINAL_BONUS_OUT[2]?.has(e.id)?'eliminated':((h?.rows||[]).find(r=>r.id===e.id)?.bonus||'pending');return{e,s}}).sort((a,b)=>order[a.s]-order[b.s]||a.e.id-b.e.id);
    const alive=arr.filter(x=>x.s==='alive').length;$('bonusAlive').textContent=`${alive} alive`;$('bonusContext').textContent='Week 2 · Final · max favorite 8 points';
    $('bonusList').innerHTML=arr.map(({e,s})=>{const label=s==='eliminated'?'OUT':s==='alive'?'ALIVE':s==='live'?'LIVE':'PENDING';const sub=e.bonus?.gameId?esc(e.bonus.team):'Not loaded';return `<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">${sub}${e.autoPick?' · auto-pick':''}</div></div></div><div class="${label==='OUT'?'eliminated':label==='ALIVE'?'alive':''}">${label}</div></div>`}).join('');
  }else if(week===3){
    const h=DATA.history?.[3];
    const arr=(h?.entries||[]).map(e=>{const row=(h?.rows||[]).find(r=>r.id===e.id);const s=FINAL_BONUS_OUT[3]?.has(e.id)?'eliminated':(row?.bonus||'eliminated');return{e,s}}).sort((a,b)=>order[a.s]-order[b.s]||a.e.id-b.e.id);
    const alive=arr.filter(x=>x.s==='alive').length;$('bonusAlive').textContent=`${alive} alive`;$('bonusContext').textContent='Week 3 · Final · max favorite 7 points';
    $('bonusList').innerHTML=arr.map(({e,s})=>{const label=s==='eliminated'?'OUT':s==='alive'?'ALIVE':'PENDING';const sub=e.bonus?.gameId?esc(e.bonus.team):'No bonus pick';return `<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">${sub}</div></div></div><div class="${label==='OUT'?'eliminated':label==='ALIVE'?'alive':''}">${label}</div></div>`}).join('');
  }else if(week===4){
    const h=DATA.history?.[4];
    const arr=(h?.entries||[]).filter(e=>e.name!=='HH & PABLO'&&!REMOVED_ENTRY_IDS.has(e.id)).map(e=>{const s=FINAL_BONUS_OUT[4]?.has(e.id)?'eliminated':((h?.rows||[]).find(r=>r.id===e.id)?.bonus||'pending');return{e,s}}).sort((a,b)=>order[a.s]-order[b.s]||a.e.id-b.e.id);
    const alive=arr.filter(x=>x.s==='alive').length;$('bonusAlive').textContent=`${alive} alive`;$('bonusContext').textContent='Week 4 · Final · max favorite 6 points';
    $('bonusList').innerHTML=arr.map(({e,s})=>{const label=s==='eliminated'?'OUT':s==='alive'?'ALIVE':'PENDING';const sub=e.bonus?.gameId?esc(e.bonus.team):'No bonus pick';return `<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">${sub}</div></div></div><div class="${label==='OUT'?'eliminated':label==='ALIVE'?'alive':''}">${label}</div></div>`}).join('');
  }else if(week===5){
    const h=DATA.history?.[5];
    const eligibleIds=new Set(h?.bonusEligibleIdsEnteringWeek||[]);
    const aliveIds=new Set(h?.bonusAliveIdsAfterWeek||[]);
    const arr=(h?.entries||[]).filter(e=>eligibleIds.has(e.id)&&e.name!=='HH & PABLO'&&!REMOVED_ENTRY_IDS.has(e.id)).map(e=>({e,s:aliveIds.has(e.id)?'alive':'eliminated'})).sort((a,b)=>a.e.id-b.e.id);
    $('bonusAlive').textContent=`${aliveIds.size} alive`;$('bonusContext').textContent='Week 5 · Final · max favorite 5 points (team must win outright)';
    $('bonusList').innerHTML=arr.map(({e,s})=>{const label=s==='eliminated'?'OUT':'ALIVE';return `<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">${e.bonus?.team?esc(e.bonus.team):'No bonus pick recorded'}</div></div></div><div class="${label==='OUT'?'eliminated':'alive'}">${label}</div></div>`}).join('');
  }else if(week===6){
    const h=DATA.history?.[6];
    const rows=new Map((h?.rows||[]).map(r=>[r.id,r]));
    const arr=(h?.entries||[]).filter(e=>e.name!=='HH & PABLO'&&!REMOVED_ENTRY_IDS.has(e.id)).map(e=>({e,s:rows.get(e.id)?.bonusStatus||'pending'})).sort((a,b)=>order[a.s]-order[b.s]||a.e.id-b.e.id);
    const alive=arr.filter(x=>x.s==='alive').length;
    $('bonusAlive').textContent=`${alive} alive`;
    $('bonusContext').textContent='Week 6 · Final · max favorite 4 points';
    $('bonusList').innerHTML=arr.map(({e,s})=>{const label=s==='eliminated'?'OUT':s==='alive'?'ALIVE':s==='live'?'LIVE':'PENDING';return `<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">${e.bonus?.team?esc(e.bonus.team):'No bonus pick recorded'}</div></div></div><div class="${label==='OUT'?'eliminated':label==='ALIVE'?'alive':''}">${label}</div></div>`}).join('');
  }else if(week===10){
    const h=DATA.history?.[10];
    const rows=new Map((h?.rows||[]).map(r=>[r.id,r]));
    const eligibleIds=new Set(h?.bonusEligibleIdsEnteringWeek||[]);
    const aliveIds=new Set(h?.bonusAliveIdsAfterWeek||[]);
    const arr=(h?.entries||[]).filter(e=>eligibleIds.has(e.id)).map(e=>({e,s:rows.get(e.id)?.bonusStatus||(aliveIds.has(e.id)?'alive':'eliminated')})).sort((a,b)=>order[a.s]-order[b.s]||a.e.id-b.e.id);
    $('bonusAlive').textContent=`${aliveIds.size} alive`;
    $('bonusContext').textContent=`Week 10 · Final · max favorite ${h?.bonusMax??9} points · ${aliveIds.size} survivors`;
    $('bonusList').innerHTML=arr.map(({e,s})=>{const label=s==='eliminated'?'OUT':s==='alive'?'ALIVE':s==='live'?'LIVE':'PENDING';const pick=e.bonus?.team?esc(e.bonus.team):'No bonus pick recorded';return `<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">${pick}</div></div></div><div class="${label==='OUT'?'eliminated':label==='ALIVE'?'alive':''}">${label}</div></div>`}).join('');
  }else if(week===11){
    const h=DATA.history?.[11]; const aliveIds=new Set(h?.bonusAliveIdsAfterWeek||[]);
    const eligibleIds=new Set(h?.bonusEligibleIdsEnteringWeek||[]);
    const arr=(h?.entries||[]).filter(e=>eligibleIds.has(e.id)).map(e=>({e,s:aliveIds.has(e.id)?'alive':'eliminated'})).sort((a,b)=>order[a.s]-order[b.s]||a.e.id-b.e.id);
    $('bonusAlive').textContent=`${aliveIds.size} alive`;
    $('bonusContext').textContent='Week 11 · Final · max favorite 8 points · 62 survivors';
    $('bonusList').innerHTML=arr.map(({e,s})=>`<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">${e.bonus?.team?esc(e.bonus.team):'No bonus pick recorded'}</div></div></div><div class="${s==='eliminated'?'eliminated':'alive'}">${s==='eliminated'?'OUT':'ALIVE'}</div></div>`).join('');
  }else if(week===SEASON.currentWeek){
    const eligibleIds=new Set(DATA[`week${week}BonusEligibleIds`]||[]);
    const arr=(DATA.entries||[]).filter(e=>eligibleIds.has(e.id)).sort((a,b)=>a.id-b.id);
    $('bonusAlive').textContent=`${arr.length} eligible`;
    $('bonusContext').textContent=`Week ${week} · Current · max favorite ${DATA.bonusMax} points · ${arr.length} survivors`;
    $('bonusList').innerHTML=arr.map(e=>`<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">Bonus pick not loaded</div></div></div><div class="alive">ELIGIBLE</div></div>`).join('');
  }else if(week===16 || week===15){
    const h=DATA.history?.[week]; const eligibleIds=new Set(h?.bonusEligibleIdsEnteringWeek||[]);
    const aliveIds=new Set(h?.bonusAliveIdsAfterWeek||[]);
    const arr=(h?.entries||[]).filter(e=>eligibleIds.has(e.id)).map(e=>({e,s:aliveIds.has(e.id)?'alive':'eliminated'})).sort((a,b)=>order[a.s]-order[b.s]||a.e.id-b.e.id);
    $('bonusAlive').textContent=`${aliveIds.size} alive`;
    $('bonusContext').textContent=`Week ${week} · Final · max favorite ${h?.bonusMax??(week===16?3:4)} points · ${aliveIds.size} survivors`;
    $('bonusList').innerHTML=arr.map(({e,s})=>`<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">${esc(e.bonus?.team||'No bonus pick recorded')}</div></div></div><div class="${s==='eliminated'?'eliminated':'alive'}">${s==='eliminated'?'OUT':'ALIVE'}</div></div>`).join('');
  }else if(week===14){
    const h=DATA.history?.[14];
    const eligibleIds=new Set(h?.bonusEligibleIdsEnteringWeek||[]);
    const aliveIds=new Set(h?.bonusAliveIdsAfterWeek||[]);
    const arr=(h?.entries||[]).filter(e=>eligibleIds.has(e.id)).map(e=>({e,s:aliveIds.has(e.id)?'alive':'eliminated'})).sort((a,b)=>a.e.id-b.e.id);
    $('bonusAlive').textContent=`${aliveIds.size} alive`;
    $('bonusContext').textContent=`Week 14 · Final · max favorite ${h?.bonusMax??5} points · ${aliveIds.size} survivors`;
    $('bonusList').innerHTML=arr.map(({e,s})=>`<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">${esc(e.bonus?.team||'No bonus pick recorded')}</div></div></div><div class="${s==='eliminated'?'eliminated':'alive'}">${s==='eliminated'?'OUT':'ALIVE'}</div></div>`).join('');
  }else if(week===13){
    const h=DATA.history?.[13];
    const eligibleIds=new Set(h?.bonusEligibleIdsEnteringWeek||[]);
    const aliveIds=new Set(h?.bonusAliveIdsAfterWeek||[]);
    const arr=(h?.entries||[]).filter(e=>eligibleIds.has(e.id)).map(e=>({e,s:aliveIds.has(e.id)?'alive':'eliminated'})).sort((a,b)=>a.e.id-b.e.id);
    $('bonusAlive').textContent=`${aliveIds.size} alive`;
    $('bonusContext').textContent='Week 13 · Final · max favorite 6 points';
    $('bonusList').innerHTML=arr.map(({e,s})=>`<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">${esc(e.bonus?.team||'No bonus pick recorded')}</div></div></div><div class="${s==='eliminated'?'eliminated':'alive'}">${s==='eliminated'?'OUT':'ALIVE'}</div></div>`).join('');
  }else if(week===12){
    const h=DATA.history?.[12];
    const eligibleIds=new Set(h?.bonusEligibleIdsEnteringWeek||[]);
    const aliveIds=new Set(h?.bonusAliveIdsAfterWeek||[]);
    const rowsById=new Map((h?.rows||[]).map(r=>[r.id,r]));
    const arr=(h?.entries||[]).filter(e=>eligibleIds.has(e.id)).map(e=>({e,s:aliveIds.has(e.id)?'alive':'eliminated',row:rowsById.get(e.id)})).sort((a,b)=>order[a.s]-order[b.s]||a.e.id-b.e.id);
    $('bonusAlive').textContent=`${aliveIds.size} alive`;
    $('bonusContext').textContent='Week 12 · Final · max favorite 7 points';
    $('bonusList').innerHTML=arr.map(({e,s,row})=>`<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">${esc(e.bonus?.team||row?.bonus||'No bonus pick recorded')}</div></div></div><div class="${s==='eliminated'?'eliminated':'alive'}">${s==='eliminated'?'OUT':'ALIVE'}</div></div>`).join('');
  }else if(week===9){
    $('bonusAlive').textContent='Paused';
    $('bonusContext').textContent='Week 9 · No bonus picks · Returns Week 10';
    $('bonusList').innerHTML='<div class="empty">There is no bonus contest this week. The Week 8 first-half survivor winner was SLIME PIGS ($3,000). The next bonus competition begins in Week 10.</div>';
  }else if(week===8){
    const h=DATA.history?.[8];
    const eligibleIds=new Set(h?.bonusEligibleIdsEnteringWeek||[]);
    const aliveIds=new Set(h?.bonusAliveIdsAfterWeek||[]);
    const rowsById=new Map((h?.rows||[]).map(r=>[r.id,r]));
    const arr=(h?.entries||[]).filter(e=>eligibleIds.has(e.id)).map(e=>({e,s:aliveIds.has(e.id)?'alive':'eliminated'})).sort((a,b)=>order[a.s]-order[b.s]||a.e.id-b.e.id);
    $('bonusAlive').textContent=`${aliveIds.size} alive`;
    $('bonusContext').textContent='Week 8 · Final · max favorite 2 points';
    $('bonusList').innerHTML=arr.map(({e,s})=>{const label=s==='eliminated'?'OUT':'ALIVE';return `<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">${e.bonus?.team?esc(e.bonus.team):'No bonus pick recorded'}</div></div></div><div class="${label==='OUT'?'eliminated':'alive'}">${label}</div></div>`}).join('')+`<div class="empty">First-half survivor winner: ${esc(h?.bonusWinner?.name||'SLIME PIGS')} · $${Number(h?.bonusWinner?.amount||3000).toLocaleString()}</div>`;
}else if(week===7){
    const eligibleIds=new Set(DATA.week7BonusAliveIdsEnteringWeek||DATA.week7BonusEligibleIds||[]);
    const arr=(DATA.entries||[]).filter(e=>eligibleIds.has(e.id)&&e.name!=='HH & PABLO'&&!REMOVED_ENTRY_IDS.has(e.id)).sort((a,b)=>a.id-b.id);
    $('bonusAlive').textContent=`${arr.length} alive`;
    $('bonusContext').textContent='Week 7 · Current · max favorite 3 points · 10 entries alive';
    $('bonusList').innerHTML=arr.map(e=>`<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">${e.bonus?.team?esc(e.bonus.team):'Bonus pick missing'}</div></div></div><div class="alive">ALIVE</div></div>`).join('');
  }else{
    const currentEntries=DATA.entries?.length?DATA.entries:DATA.history?.[5]?.entries||[];
    const eligibleIds=new Set(DATA.week6BonusEligibleIds||[]);
    const arr=currentEntries.filter(e=>e.name!=='HH & PABLO'&&!REMOVED_ENTRY_IDS.has(e.id)).map(e=>{
      const eligible=eligibleIds.has(e.id);
      const hasPick=!!e.bonus?.gameId;
      const s=!eligible?'eliminated':hasPick?bonusStatus(e):'alive';
      return{e,s,eligible};
    }).sort((a,b)=>order[a.s]-order[b.s]||a.e.id-b.e.id);
    const eligible=eligibleIds.size;
    $('bonusAlive').textContent=`${eligible} alive`;
    $('bonusContext').textContent='Week 6 · Current · max favorite 4 points';
    $('bonusList').innerHTML=arr.map(({e,s,eligible})=>{
      const label=s==='eliminated'?'OUT':s==='alive'?'ALIVE':s==='live'?'LIVE':'PENDING';
      const sub=!eligible?'':e.bonus?.gameId?esc(e.bonus.team):'Not loaded';
      return `<div class="bonus-row"><div>${starButton(e)}<div class="bonus-copy"><div class="bonus-name">${esc(e.name)}</div><div class="bonus-pick">${sub}${e.autoPick?' · auto-pick':''}</div></div></div><div class="${label==='OUT'?'eliminated':label==='ALIVE'?'alive':''}">${label}</div></div>`;
    }).join('');
  }
  bindStars($('bonusList'));
}
function renderDistribution(){
  const mode=document.querySelector('.dist-switch.active')?.dataset.dist||'spread',counts=new Map();let total=0;
  if(mode==='bonus'){for(const e of DATA.entries){if(e.name==='HH & PABLO'||!e.bonus?.gameId||!e.bonus?.team)continue;const team=e.bonus.team;counts.set(team,(counts.get(team)||0)+1);total++}}
  else if(mode==='totals'){for(const e of DATA.entries)for(const p of e.picks)if(p.kind==='total'){const g=gameById[p.gameId],label=`${favoriteOf(g)} ${g.total} — ${String(p.direction||'').toLowerCase()==='over'?'Over':'Under'}`;counts.set(label,(counts.get(label)||0)+1);total++}}
  else{for(const e of DATA.entries)for(const p of e.picks)if(p.kind==='spread'){counts.set(p.team,(counts.get(p.team)||0)+1);total++}}
  const sorted=[...counts.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  const label=mode==='bonus'?'Bonus picks':mode==='totals'?'Total picks':'Spread picks';
  $('distributionSummary').innerHTML=`<div><strong>${total}</strong><span>${label}</span></div><div><strong>${sorted.length}</strong><span>different selections</span></div><div><strong>${sorted[0]?.[1]||0}</strong><span>most popular</span></div>`;
  $('distributionList').innerHTML=sorted.map(([name,count],i)=>{const pct=total?count/total*100:0;return `<div class="distribution-row" data-dist-item="${esc(name)}" data-dist-mode="${mode}" data-dist-count="${count}" role="button" tabindex="0"><div class="distribution-rank">${i+1}</div><div class="distribution-main"><div class="distribution-name">${esc(name)}</div><div class="distribution-bar"><span style="width:${Math.max(pct,1)}%"></span></div></div><div class="distribution-count"><strong>${count}</strong><small>${pct.toFixed(1)}%</small></div></div>`}).join('')||'<div class="empty">No distribution data.</div>';
  document.querySelectorAll('[data-dist-item]').forEach(row=>{const open=()=>showDistributionDetail(row.dataset.distMode,row.dataset.distItem,Number(row.dataset.distCount));row.onclick=open;row.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}});
}
function gameStartTime(g){const sc=state.scores[g.id];return sc?.startTime||g.startTime||null}
function formatGameDateTime(g){const iso=gameStartTime(g);if(!iso)return formatDate(g.date);const d=new Date(iso);return d.toLocaleString('en-US',{timeZone:'America/New_York',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).replace(',', ' ·')+' ET'}
function formatLiveDetail(g){const sc=state.scores[g.id];if(!sc||sc.status!=='in')return null;let period=sc.period?`${sc.period}${sc.period===1?'st':sc.period===2?'nd':sc.period===3?'rd':'th'} Q`:'';let clock=sc.displayClock||sc.clock||'';if(clock){clock=clock.replace(/^.*?\s(?=\d+:\d+$)/,'');}return [period,clock].filter(Boolean).join(' · ')||'LIVE'}
function formatGameTimeDisplay(g){return formatLiveDetail(g)||formatGameDateTime(g)}
function renderGames(){const sf=$('sportFilter').value,gf=$('gameFilter').value,games=DATA.games.filter(g=>sf==='all'||g.sport===sf).filter(g=>{const s=gameStatus(g);return gf==='all'||gf==='live'&&s==='in'||gf==='final'&&s==='final'||gf==='upcoming'&&s==='scheduled'}).sort((a,b)=>(new Date(gameStartTime(a)||a.date))-(new Date(gameStartTime(b)||b.date)));$('gameList').innerHTML=games.map(g=>{const sc=state.scores[g.id]||{status:'scheduled'};const when=formatGameDateTime(g);const liveDetail=formatLiveDetail(g);return `<div class="game-row"><div class="game-top"><div><div class="game-status ${sc.status||''}">${sc.status==='in'?liveDetail||'LIVE':sc.status==='final'?'FINAL':when}</div><div class="game-teams">${esc(g.away)} @ ${esc(g.home)}</div></div><div class="game-score">${sc.awayScore!=null?`${sc.awayScore} - ${sc.homeScore}`:'0 - 0'}</div></div><div class="game-line">Official: ${esc(favoriteOf(g))} -${g.spread} · Total ${g.total}</div></div>`}).join('')}
function gameStatus(g){return state.scores[g.id]?.status||'scheduled'}
function updateHero(){
  const entries=DATA.entries||[];
  const perfect=entries.filter(e=>{
    if(e.noPickForfeit||!Array.isArray(e.picks)||e.picks.length!==4)return false;
    const r=record(e);
    return r.w===4&&r.l===0&&r.live===0&&r.pending===0;
  }).length;
  $('fourZeroCount').textContent=perfect;
  const games=DATA.games||[];
  const done=games.filter(g=>state.scores[g.id]?.status==='final').length;
  $('gamesDone').textContent=`${done}/${games.length}`;
}
function openEntry(id,week=null){
  let e,gm,scoreMap,weekBonusMax=DATA.bonusMax;if(week){const h=DATA.history?.[week];e=h?.entries?.find(x=>x.id===id);gm=h?Object.fromEntries(h.games.map(g=>[g.id,g])):{};scoreMap=state.historyScores;weekBonusMax=h?.bonusMax||weekBonusMax}else{e=DATA.entries.find(x=>x.id===id);gm=gameById;scoreMap=state.scores}if(!e)return;const r=record(e,gm,scoreMap),bstat=bonusStatus(e,gm,scoreMap);
  $('modalContent').innerHTML=`<div class="detail-header"><h2>${esc(e.name)}</h2><div class="detail-record">${r.w}-${r.l} <span class="muted">${r.pending} pending</span></div><div class="entry-meta">Entry ${e.id}${week?` · Week ${week} · Final`:''}${e.autoPick?' · Commissioner auto-pick':''}</div></div>${e.picks.map(p=>{const g=gm[p.gameId],res=classifyPick(p,g,scoreMap),sc=scoreMap[g?.id];return `<div class="pick-detail"><div><div class="pick-main">${esc(p.raw)}${e.autoPick?'<span class="auto-badge">AUTO</span>':''}</div><div class="pick-time">${week?formatDate(g.date):formatGameTimeDisplay(g)}</div><div class="pick-sub">${esc(g.away)} @ ${esc(g.home)} · ${p.kind==='total'?(String(p.direction||'').toLowerCase()==='over'?'Over':'Under')+' '+g.total:(norm(p.team)===norm(favoriteOf(g))?`${p.team} -${g.spread}`:`${p.team} +${g.spread}`)}</div>${sc&&sc.awayScore!=null?`<div class="pick-sub">Score: ${sc.awayScore}-${sc.homeScore}</div>`:''}</div><div class="result-${res}">${res==='win'?'WIN':res==='loss'?'LOSS':res==='live'?'LIVE':'PENDING'}</div></div>`}).join('')}<div class="pick-detail"><div><div class="pick-main">Bonus: ${esc(e.bonus?.team||'Not loaded')}</div><div class="pick-sub">Outright win required · max favorite ${weekBonusMax}</div></div><div class="${bstat==='eliminated'?'result-loss':bstat==='alive'?'result-win':'result-pending'}">${bstat.toUpperCase()}</div></div>`;$('entryModal').classList.remove('hidden')}
function esc(s){return String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function formatDate(d){return new Date(d+'T12:00:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}
function scoreFromEvent(ev,g,target){
  const comp=ev?.competitions?.[0]; if(!comp)return false;
  const teams=comp.competitors||[]; if(teams.length<2)return false;
  const candidates=teams.map(t=>({
    raw:t,
    names:[t.team?.displayName,t.team?.shortDisplayName,t.team?.abbreviation,t.team?.location,t.team?.name].filter(Boolean)
  }));
  // Prefer ESPN's home/away flags, but do not require them. ESPN can omit or
  // handle them differently for neutral-site games; matching the two actual
  // team names is more reliable for this pool.
  let away=candidates.find(x=>x.raw.homeAway==='away' && x.names.some(n=>teamMatches(g.away,n)));
  let home=candidates.find(x=>x.raw.homeAway==='home' && x.names.some(n=>teamMatches(g.home,n)));
  if(!away||!home||away===home){
    const a=candidates.find(x=>x.names.some(n=>teamMatches(g.away,n)));
    const h=candidates.find(x=>x!==a && x.names.some(n=>teamMatches(g.home,n)));
    if(!a||!h)return false;
    away=a; home=h;
  }
  const stateName=ev.status?.type?.state;
  const isCompleted=stateName==='post'||ev.status?.type?.completed===true;
  const status=isCompleted?'final':stateName==='in'?'in':'scheduled';
  target[g.id]={
    status,
    awayScore:Number(away.raw.score||0),
    homeScore:Number(home.raw.score||0),
    clock:ev.status?.type?.shortDetail||ev.status?.displayClock||'',
    displayClock:ev.status?.displayClock||'',
    period:ev.status?.period||ev.status?.type?.period||null,
    startTime:ev.date||comp.date||null
  };
  return true;
}

async function refreshScores(){
  setFeed('Fetching live scores…','');
  // ESPN's football scoreboard is queried by pool season/week for NFL; NCAA uses exact DATA.games dates.
  const season=Number(DATA.season)||new Date().getFullYear();
  const week=Number(DATA.week)||1;
  // NFL supports the pool week directly. College football's ESPN week number
  // does not line up reliably with our pool week, so query the exact pool dates
  // one day at a time. This also avoids ESPN's intermittent 400s on date ranges.
  const currentDates=[...new Set((DATA.games||[]).filter(g=>g.date).map(g=>g.date))].sort();
  const feeds=[
    // Use the pool's actual game dates for both leagues. Pool week numbers do
    // not always match ESPN's NFL week number, which previously caused NFL
    // games to be missed (and left the hero counters stuck at zero).
    ...currentDates.flatMap(date=>[
      {
        name:`NFL ${date.slice(5)}`,sport:'NFL',date,
        url:`https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates=${date.replace(/-/g,'')}&limit=500`
      },
      {
        name:`NCAA ${date.slice(5)}`,sport:'NCAA',date,
        url:`https://site.api.espn.com/apis/site/v2/sports/football/college-football/scoreboard?dates=${date.replace(/-/g,'')}&groups=80&limit=500`
      }
    ])
  ];
  const found={};
  const results=[];

  for(const feed of feeds){
    let lastErr=null;
    for(let attempt=1;attempt<=2;attempt++){
      try{
        const controller=new AbortController();
        const timer=setTimeout(()=>controller.abort(),15000);
        const response=await fetch(feed.url,{cache:'no-store',signal:controller.signal});
        clearTimeout(timer);
        if(!response.ok)throw new Error(`HTTP ${response.status}`);
        const data=await response.json();
        const feedGames=(DATA.games||[]).filter(g=>g.sport===feed.sport && (!feed.date || g.date===feed.date));
        const matchedIds=new Set();
        for(const ev of data.events||[]){
          for(const g of feedGames) if(scoreFromEvent(ev,g,found)) matchedIds.add(g.id);
        }
        results.push(`${feed.name} ✓ (${matchedIds.size})`);
        lastErr=null;
        break;
      }catch(err){
        lastErr=err;
        console.error(`${feed.name} ESPN live feed error (attempt ${attempt}/2):`,err);
        if(attempt<2) await new Promise(r=>setTimeout(r,500));
      }
    }
    if(lastErr){
      const msg=lastErr?.name==='AbortError'?'timeout':(lastErr?.message||String(lastErr));
      results.push(`${feed.name} ✕ (${msg})`);
    }
  }


  // Army-Navy is sometimes omitted from ESPN's date/group scoreboard response.
  // The official final box score confirms Navy 24, Army 27 (Dec. 12, 2026).
  // Only apply this verified one-game fallback when the live feed did not match it.
  const navyArmyId='ncaa-2026-12-12-navy-army';
  if((DATA.games||[]).some(g=>g.id===navyArmyId) && !found[navyArmyId]){
    found[navyArmyId]={status:'final',awayScore:24,homeScore:27,clock:'Final',displayClock:'0:00',period:4,startTime:'2026-12-12T20:13:00Z'};
    results.push('Army-Navy official final fallback ✓');
  }

  state.scores=found;
  state.lastUpdated=new Date();
  const failures=results.filter(x=>x.includes('✕'));
  if(failures.length===0){
    setFeed(`Live feed connected · ${Object.keys(found).length}/${DATA.games.length} matched · ${results.join(' · ')}`,'ok');
  }else if(Object.keys(found).length>0){
    setFeed(`Live feed partial · ${Object.keys(found).length}/${DATA.games.length} matched · ${results.join(' · ')}`,'ok');
  }else{
    setFeed(`Live feed error · ${results.join(' · ')}`,'bad');
  }
  try{render()}catch(err){console.error('Render error after live feed update:',err)}
}

function downloadWeekSnapshot(){
  const games=DATA.games||[];
  const missing=games.filter(g=>!state.scores[g.id]||state.scores[g.id].status!=='final');
  if(missing.length){
    alert(`Week ${DATA.week} is not ready to close. ${missing.length} of ${games.length} games are not marked final. Refresh scores and try again after every game is final.`);
    return;
  }
  const entries=(DATA.entries||[]).map(e=>{
    const r=record(e);
    const bonus=bonusStatus(e);
    return {
      id:e.id,name:e.name,picks:e.picks,bonus:e.bonus||null,
      weekRecord:{wins:r.w,losses:r.l,live:r.live,pending:r.pending,results:r.r},
      bonusStatus:bonus
    };
  });
  const winners=entries.filter(e=>e.weekRecord.wins===4&&e.weekRecord.losses===0&&e.weekRecord.pending===0);
  const alive=entries.filter(e=>e.bonusStatus==='alive');
  const payload={
    exportType:'COMMISS_POOL_WEEK_CLOSE_SNAPSHOT',
    schemaVersion:1,
    exportedAt:new Date().toISOString(),
    season:DATA.season,week:DATA.week,bonusMax:DATA.bonusMax,
    verification:{
      gameCount:games.length,finalGameCount:games.length-missing.length,
      entryCount:entries.length,regularPickCount:entries.reduce((n,e)=>n+(e.picks||[]).length,0),
      bonusPickCount:entries.filter(e=>e.bonus&&e.bonus.gameId).length,
      allGamesFinal:true
    },
    games:games.map(g=>({...g,score:{...state.scores[g.id]}})),
    entries,
    fourZeroWinners:winners.map(e=>({id:e.id,name:e.name})),
    bonusAlive:alive.map(e=>({id:e.id,name:e.name,bonus:e.bonus})),
    bonusEliminated:entries.filter(e=>e.bonusStatus==='eliminated').map(e=>({id:e.id,name:e.name,bonus:e.bonus})),
    historicalData:DATA.history||{},
    sourceData:DATA
  };
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=`Commiss-Pool-Week${DATA.week}-SCORE-EXPORT.json`;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
  setFeed(`Week ${DATA.week} snapshot exported · ${games.length} games final · ${entries.length} entries`,'ok');
  alert(`Week ${DATA.week} score snapshot downloaded. Upload the JSON file here so the results and payouts can be verified before we lock the week.`);
}
async function closeWeekExport(){
  const btn=$('closeWeekBtn');
  btn.disabled=true;btn.textContent='Refreshing scores…';
  try{
    await refreshScores();
    const games=DATA.games||[];
    const finalCount=games.filter(g=>state.scores[g.id]?.status==='final').length;
    if(finalCount!==games.length){
      alert(`Not ready to export: ${finalCount}/${games.length} games are marked final. No snapshot was created. Check the Games tab and try again when all games are final.`);
      return;
    }
    downloadWeekSnapshot();
  }catch(err){
    console.error('Week close export failed:',err);
    alert(`Could not create the snapshot: ${err?.message||String(err)}. No historical data has been changed.`);
  }finally{
    btn.disabled=false;btn.textContent='Close Week / Export';
  }
}

function setFeed(t,cls){$('feedStatus').textContent=t;$('feedIndicator').className='status-dot '+cls}
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));document.querySelectorAll('.panel').forEach(x=>x.classList.remove('active-panel'));t.classList.add('active');$(t.dataset.tab).classList.add('active-panel')});
$('search').oninput=renderLeaderboard;$('statusFilter').onchange=renderLeaderboard;$('favoriteFilter').onchange=renderLeaderboard;$('overallWeek').onchange=renderOverall;$('overallFavoriteFilter').onchange=renderOverall;$('bonusWeek')?.addEventListener('change',renderBonus);$('payoutWeek')?.addEventListener('change',renderPayouts);$('pointsView')?.addEventListener('change',renderPoints);$('sportFilter').onchange=renderGames;$('gameFilter').onchange=renderGames;document.querySelectorAll('.dist-switch').forEach(b=>b.onclick=()=>{document.querySelectorAll('.dist-switch').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderDistribution()});$('refreshBtn').onclick=refreshScores;$('closeWeekBtn').onclick=closeWeekExport;document.querySelectorAll('[data-close]').forEach(x=>x.onclick=()=>$('entryModal').classList.add('hidden'));
populateOverallSelector();$('overallWeek').value='second';$('pointsView').value='second';
// Start the live feed independently so a rendering/UI exception cannot prevent score polling.
setTimeout(()=>{refreshScores().catch(err=>{console.error('Live feed startup error:',err);setFeed(`Live feed error · ${err?.message||String(err)}`,'bad')})},0);
setInterval(()=>{refreshScores().catch(err=>{console.error('Live feed interval error:',err);setFeed(`Live feed error · ${err?.message||String(err)}`,'bad')})},30000);

// Commiss Pool PWA: register service worker for app-like Home Screen behavior.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
