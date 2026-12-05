const principles = [["RSS: retention, support, stability", "Selective pressure; neutral zone; functional border molding", "Gysi and Boucher — important CD contributors"], ["Rigid cross-arch connection; reciprocation; support; indirect retention", "RPI: rest, proximal plate, I-bar. Applegate rules", "Kennedy and Applegate"], ["Retention, resistance, ferrule", "Conserve tissue; protect pulp and periodontium", "Named designs and techniques"], ["Diagnosis, cleaning, shaping, disinfection and sealing", "Cold/EPT = sensibility; percussion = apical response", "TATCD: tells, ask, test, correlate, diagnose"], ["Biofilm control, attachment preservation, maintenance", "CAL = PD + recession when margin apical to CEJ", "MB-B-DB / ML-L-DL"], ["Anchorage, controlled force, tissue remodeling, retention", "Tip mesiodistal; torque buccolingual", "Angle — modern orthodontics; Andrews — six keys"], ["Prevention, behavior guidance, developmental assessment", "Tell-show-do; dose calculations require measured weight", "Pulpotomy vs pulpectomy"], ["Preserve tooth structure, isolation, restore form/function", "Black classes; adhesion", "G.V. Black — operative dentistry"], ["Biocompatibility, dimensional stability, strength, handling", "Silane couples filler and matrix", "Syneresis loses liquid; imbibition gains liquid"], ["Asepsis, tissue preservation, hemostasis, follow-up", "Assess history, imaging, consent", "Hemo = blood; stasis = stopping"], ["Accurate weight, lowest effective dose, aspiration, monitoring", "Percent × 10 = mg/mL; allergy is not dose dependent", "An = without; esthesia = sensation"], ["Indications, contraindications, interactions, dose limits", "ADME; agonist versus antagonist", "Absorption, distribution, metabolism, excretion"], ["History, examination, differential diagnosis, investigation", "Describe lesion features systematically", "Xero = dry; stom = mouth"], ["Structure relates to function", "Ameloblast enamel; odontoblast dentin", "FDI permanent 1–4; primary 5–8"], ["Medical assessment, infection control, emergency readiness", "ABCDE; ASA classification", "Airway, breathing, circulation, disability, exposure"], ["Distinguish documented contributions from informal father titles", "Fauchard, Black, Angle, Wells, Morton, Röntgen", "Fauchard — modern dentistry, 1728"], ["Justification, optimization, accurate positioning", "SLOB; paralleling technique", "Radiolucent dark; radiopaque light"], ["Preserve evidence and chain of custody.", "Dental records can support human identification; bite marks cannot reliably identify a person.", "Locard exchange principle."], ["Homeostasis, transport and signaling.", "Osmosis, blood components and hormones.", "ICF inside; ECF outside cells."], ["Standard precautions for all patients.", "Hand hygiene, PPE, safe sharps and instrument processing.", "CPSS: clean, package, sterilize, store."], ["Autonomy, beneficence, nonmaleficence, justice, veracity.", "Informed consent is a communication process, not merely a signature.", "Course legal dates and requirements are not independently verified current law."]];

let selected=-1, mode='welcome', q='', idx=0, flipped=false, quiz=[], qi=0, score=0, answered=false;
let activeProfile='guest';try{activeProfile=localStorage.getItem('atlas_active_profile')||'guest'}catch{};
const profileKey=k=>activeProfile==='guest'?k:'atlas_profile:'+encodeURIComponent(activeProfile)+':'+k;
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(profileKey(k)))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(profileKey(k),JSON.stringify(v))}catch{}};
let done=get('ddm_master',[]), checks=get('ddm_checks',{});

const $=x=>document.getElementById(x);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let imported=get('ddm_import_v7',[]);
const all=data.flatMap((s,i)=>s.cards.map((c,j)=>({id:i+'-'+j,i,t:c[0],a:c[1],s:s.name})));

function pool(){
  return all.concat(imported.map((c,k)=>({id:'imp-'+k,i:c.i,t:c.t,a:c.a,s:data[c.i].name}))).filter(c=>(selected<0||c.i===selected)&&(!q||(c.t+' '+c.a+' '+c.s).toLowerCase().includes(q)));
}
function select(i){ selected=i; idx=0; q=''; $('search').value=''; mode='study'; pdfChoice=-1; pdfPage=0; render(); }
function toggle(id){ done=done.includes(id)?done.filter(x=>x!==id):[...done,id]; save('ddm_master',done); render(); }
function shuffle(a){ return a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]); }

function startQuiz(){
  let p=pool();
  if(!p.length){ alert('No matching topics for an exam. Clear the search or pick a subject.'); return; }
  const n = Math.min(Number($('examLength')?.value)||p.length,p.length);
  quiz=shuffle(p).slice(0,n).map(c=>({...c,opts:shuffle([c,...shuffle(p.filter(x=>x.id!==c.id&&x.a!==c.a&&x.t!==c.t)).concat(shuffle(all.filter(x=>x.i!==c.i&&x.a!==c.a))).filter((x,i,a)=>a.findIndex(y=>y.a===x.a)===i).slice(0,3)])}));
  qi=0; score=0; answered=false; mode='exam'; render();
}

function answer(k){
  if(answered)return;
  answered=true;
  let c=quiz[qi];
  if(c.opts[k].id===c.id)score++;
  if(qi===quiz.length-1)recordResult("Study exam",selected<0?"Mixed":data[selected].name,score,quiz.length);
  document.querySelectorAll('.option').forEach((b,i)=>{
    b.disabled=true;
    if(c.opts[i].id===c.id)b.classList.add('correct');
    else if(i===k)b.classList.add('wrong');
  });
  $('feedback').innerHTML='<p><b>Correct explanation:</b> '+esc(c.a)+'</p><button class="primary" onclick="qi++;answered=false;render()">Next →</button>';
}

function calcLA(){
 const kg=Number($('wtkg').value),age=Number($('age').value),vol=Number($('volume').value),pct=Number($('pct').value),limit=Number($('limit').value);
 if($('allergy').value!=='no'){ $('laresult').textContent='Stop: suspected, known or uncertain allergy needs supervisor and medical assessment. No dose estimate.';return; }
 if(!(kg>0&&age>0&&vol>0&&pct>0&&limit>0)){ $('laresult').textContent='Enter positive fictional values.';return; }
 const mg=kg*limit,per=pct*10*vol;
 $('laresult').textContent=mg.toFixed(1)+' mg arithmetic ceiling ÷ '+per.toFixed(1)+' mg/cartridge = '+(Math.floor(mg/per*100)/100).toFixed(2)+' cartridge equivalents (rounded down). Not a clinical dose recommendation. Verify drug, age, absolute limits, cumulative dose, vasoconstrictor and medical history.';
}

