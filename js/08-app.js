let pdfExamSubject="all";
let pdfChoice=0,pdfPage=0,pdfRun=[],pdfIndex=0,pdfScore=0,pdfAnswered=false;
function relevantBooks(){return pdfBooks.map((b,i)=>({b,i})).filter(({b})=>selected<0||b.subject===data[selected].name||(b.related||[]).includes(data[selected].name)||(b.subject==='Prosthodontics'&&[0,1,2].includes(selected))||(b.subject==='Operative Dentistry'&&data[selected].name==='Dental Materials')||(b.subject==='Oral Surgery'&&['Local Anesthesia','Hospital Dentistry and Emergencies','Oral Diagnosis and Pathology'].includes(data[selected].name))).sort((x,y)=>{const name=selected<0?null:data[selected].name;return Number(y.b.subject===name)-Number(x.b.subject===name)||y.i-x.i;});}
function openPDF(i,j=0){pdfChoice=i;pdfPage=j;mode='pdfreader';render();document.getElementById('pdfDocument')?.scrollIntoView({block:'start'});}
function enterPDF(){const list=relevantBooks();pdfChoice=list[0]?.i??-1;pdfPage=0;mode='pdfreader';render();}
function downloadPDF(i){const b=pdfBooks[i];const a=document.createElement('a');a.href=b.pdfUrl;a.download=b.filename;document.body.append(a);a.click();a.remove();}
function pdfLibrary(){const list=relevantBooks();let out='<article class="pdf-library"><h2>Full source reviewers · '+list.length+' PDFs</h2><p>Original pages, full searchable text and downloadable PDF files. Select a reviewer to read or download it.</p><button onclick="select(-1);enterPDF()">Browse all '+pdfBooks.length+' PDFs</button>';if(!list.length)return out+'<p>No dedicated PDF is assigned to this subject. Browse all PDFs for related material.</p></article>';if(q){const hits=list.flatMap(({b,i})=>b.pages.map((p,j)=>({b,i,j,p})).filter(x=>x.p.text.toLowerCase().includes(q)||b.name.toLowerCase().includes(q)));out+='<h3>'+hits.length+' matching pages</h3>'+hits.map(({b,i,j})=>`<button onclick="openPDF(${i},${j})">${esc(b.name)} · page ${j+1}</button> `).join('');return out+'</article>';}return out+'<div class="pdf-list">'+list.map(({b,i})=>`<section class="pdf-entry"><strong>${esc(b.name)}</strong><small>${b.pages.length} pages · ${esc(b.subject)}</small><div class="toolbar"><button class="primary" onclick="openPDF(${i})">Read full reviewer</button><button onclick="downloadPDF(${i})">Download original PDF</button></div><details><summary>Read searchable source text</summary>${b.pages.map((p,j)=>`<details><summary>Page ${j+1}</summary><pre style="white-space:pre-wrap;font:inherit">${esc(p.text)}</pre></details>`).join('')}</details></section>`).join('')+'</div></article>';}
function pdfReader(){const list=relevantBooks();if(!list.some(x=>x.i===pdfChoice)){pdfChoice=list[0]?.i??-1;pdfPage=0;}if(pdfChoice<0)return pdfLibrary();let b=pdfBooks[pdfChoice];pdfPage=Math.max(0,Math.min(pdfPage,b.pages.length-1));let p=b.pages[pdfPage];return `<article id="pdfDocument"><h2>${esc(b.name)}</h2><div class="toolbar"><button onclick="downloadPDF(${pdfChoice})">Download original PDF</button><button onclick="pdfPage=Math.max(0,pdfPage-1);render()">Previous</button><select style="width:auto" onchange="pdfPage=Number(this.value);render()">${b.pages.map((_,i)=>`<option value="${i}" ${i===pdfPage?'selected':''}>Page ${i+1} / ${b.pages.length}</option>`).join('')}</select><button onclick="pdfPage=Math.min(pdfBooks[pdfChoice].pages.length-1,pdfPage+1);render()">Next</button></div><img style="display:block;width:100%;max-width:850px;margin:auto;cursor:zoom-in" src="${p.img}" alt="${esc(b.name)} page ${pdfPage+1}"><details><summary>Searchable original page text</summary><pre style="white-space:pre-wrap;font:inherit">${esc(p.text)}</pre></details></article>`+pdfLibrary();}
function pdfStart(subject){pdfExamSubject=subject;pdfRun=shuffle(pdfBank.filter(x=>subject==='all'||x.subject===subject));let n=Number($('examLength').value)||pdfRun.length;pdfRun=pdfRun.slice(0,n);pdfIndex=pdfScore=0;pdfAnswered=false;mode='pdfexam';render();}
function pdfExam(){let subs=[...new Set(pdfBank.map(x=>x.subject))];return '<article><h2>Original PDF board-style exams</h2><p>Source questions and rationales, not official licensure questions. Exam length uses the main selector.</p><button onclick="pdfStart(\'all\')">Mixed exam</button> '+subs.map(s=>`<button onclick="pdfStart('${s}')">${esc(s)} (${pdfBank.filter(x=>x.subject===s).length})</button>`).join(' ')+'</article>'+(!pdfRun.length?'':pdfIndex>=pdfRun.length?`<article><h2>Score ${pdfScore}/${pdfRun.length}</h2>${scoreSummary("Source MCQ",pdfExamSubject==="all"?"Mixed":pdfExamSubject)}</article>`:(()=>{let c=pdfRun[pdfIndex];return `<article><p>${esc(c.subject)} · ${pdfIndex+1}/${pdfRun.length} · Source item ${c.number}</p><h3>${esc(c.q)}</h3>${c.opts.map((o,i)=>`<button class="option" onclick="pdfAnswer(${i})">${'ABCD'[i]}. ${esc(o)}</button>`).join('')}<div id="pdfFeedback"></div></article>`})());}
function pdfAnswer(i){if(pdfAnswered)return;pdfAnswered=true;let c=pdfRun[pdfIndex];if(i===c.key)pdfScore++;if(pdfIndex===pdfRun.length-1)recordResult("Source MCQ",pdfExamSubject==="all"?"Mixed":pdfExamSubject,pdfScore,pdfRun.length);document.querySelectorAll('.option').forEach((b,k)=>{b.disabled=true;if(k===c.key)b.classList.add('correct');else if(k===i)b.classList.add('wrong')});$('pdfFeedback').innerHTML='<p><b>Correct: '+ 'ABCD'[c.key] +'.</b> '+esc(c.why)+'</p><button onclick="pdfIndex++;pdfAnswered=false;render()">Next</button>';}
function render(){
  let p=pool();
  $('profileLabel').textContent=profileName();
  $('count').textContent=data.length;
  $('total').textContent=all.length+imported.length;
  $('rootcount').textContent=rootWords.length;
  $('progress').textContent=done.length+'/'+(all.length+imported.length);
  $('nav').innerHTML =
    '<button onclick="select(-1)" class="'+(selected<0?'active':'')+'">⌂ All subjects</button>' +
    data.map((s,i)=>`<button class="${selected===i?'active':''}" onclick="select(${i})">${esc(s.name)}</button>`).join('');
  document.querySelectorAll('#modes button[data-mode]').forEach(b=>b.classList.toggle('active', b.dataset.mode===mode));

  let h = '<div class="panel"><span class="tag">'+esc(mode)+' mode</span><h2>'+esc(selected<0?'All subjects':data[selected].name)+'</h2><div class="bar"><i style="width:'+ (100*p.filter(x=>done.includes(x.id)).length/Math.max(1,p.length)) +'%"></i></div></div>';

  if(mode==='welcome'){h+=learningHome();} else if(mode==='guide'){h+=guidePage();} else if(mode==='progress'){h+=progressPage();} else if(mode==='pdfreader'){ h+=pdfReader(); } else if(mode==='pdfexam'){ h+=pdfExam(); } else if(mode==='study'){ h+=pdfLibrary();
    if(selected===0&&!q) h += '<article><h3>Imported 83-card PDF reviewer</h3><button onclick="mode=\'visual\';render()">Open original pages and source flashcards</button></article>';
    if(selected<0 && !q){
      h += '<div class="grid">' + data.map((s,i)=>`<article><span class="tag">${esc(s.group||'Subject')}</span><h3>${esc(s.name)}</h3><p>${s.cards.length} topics</p><button onclick="select(${i})">Open reviewer →</button></article>`).join('') + '</div>';
    } else {
      h += '<div class="grid">' + p.map(c=>`<article><span class="tag">${esc(c.s)}</span><h3>${esc(c.t)}</h3><p>${esc(c.a)}</p><button onclick="toggle('${c.id}')">${done.includes(c.id)?'✓ Mastered':'Mark mastered'}</button></article>`).join('') + '</div>';
      if(!p.length) h += '<article><p>No matching topics.</p></article>';
    }
  } else if(mode==='flash'){
    if(!p.length) h += '<article><p>No matching topics.</p></article>';
    else {
      idx=(idx+p.length)%p.length;
      let c=p[idx];
      h += `<article><span class="tag">${idx+1} / ${p.length}</span><h2>${esc(c.t)}</h2><p>${flipped?esc(c.a):'Recall the definition, comparison, principle, or clinical point.'}</p><button class="primary" onclick="flipped=!flipped;render()">${flipped?'Hide answer':'Reveal answer'}</button> <button onclick="toggle('${c.id}')">${done.includes(c.id)?'✓ Mastered':'Mark mastered'}</button><div class="toolbar"><button onclick="idx--;flipped=false;render()">← Previous</button><button onclick="idx++;flipped=false;render()">Next →</button></div></article>`;
    }
  } else if(mode==='exam'){
    if(qi>=quiz.length) h += `<article><h2>Score: ${score} / ${quiz.length}</h2><p>${quiz.length?Math.round(score/quiz.length*100):0}% correct</p>${scoreSummary("Study exam",selected<0?"Mixed":data[selected].name)}<button onclick="startQuiz()">New exam</button></article>`;
    else {
      let c=quiz[qi];
      h += `<article><span class="tag">Question ${qi+1} of ${quiz.length}</span><h3>Which explanation best matches: ${esc(c.t)}?</h3>${c.opts.map((o,i)=>`<button class="option" onclick="answer(${i})">${'ABCD'[i]}. ${esc(o.a)}</button>`).join('')}<div id="feedback"></div></article>`;
    }
  } else if(mode==='clinic'){
    h += '<p>Checklist mode is for study and rehearsal only.</p>';
    for(let c of p.filter(x=>/sequence|assessment|charting|insertion|prevention|planning|marking|calculation/i.test(x.t))) {
      h += `<article><h3>${esc(c.s)} · ${esc(c.t)}</h3>${c.a.split(/→|; /).map((a,i)=>a.trim()).filter(Boolean).map((a,i)=>`<label><input style="width:auto" type="checkbox" ${checks[c.id+'-'+i]?'checked':''} onchange="checks['${c.id}-${i}']=this.checked;save('ddm_checks',checks)"> ${esc(a)}</label>`).join('')}</article>`;
    }
  } else if(mode==='numbers'){
    h += `
      <div class="visual-grid">
        <article>
          <h3>Freeway space calculator</h3>
          <label>VDR (mm)<input type="number" id="vdr" value="70" oninput="calcVDO()"></label>
          <label>VDO (mm)<input type="number" id="vdo" value="67" oninput="calcVDO()"></label>
          <p id="calc">3 mm · within common teaching range</p>
        </article>
        <article>
          <h3>Pediatric local anesthesia calculator</h3>
          <label>Weight (kg)<input type="number" id="wtkg" value="20" oninput="calcLA()"></label>
          <label>Fictional age (years)<input id="age" type="number" value="6" oninput="calcLA()"></label><label>Concentration (%)<input id="pct" type="number" value="2" oninput="calcLA()"></label><label>Cartridge volume (mL)<input id="volume" type="number" value="1.8" step="0.1" oninput="calcLA()"></label><label>Instructor-specified exercise limit (mg/kg)<input id="limit" type="number" value="4.4" step="0.1" oninput="calcLA()"></label><label>Allergy status<select id="allergy" onchange="calcLA()"><option value="no">No known allergy (fictional exercise)</option><option value="yes">Known / suspected / unknown</option></select></label><p>Example: 2% lidocaine, 4.4 mg/kg conservative pediatric teaching limit. Age alone cannot establish dose. Articaine is not recommended under four years; verify labeling. <a href="https://www.aapd.org/research/oral-health-policies--recommendations/use-of-local-anesthesia-for-pediatric-dental-patients/" target="_blank" rel="noopener">AAPD guidance</a>.</p>
          <div id="laresult"></div>
        </article>
      </div>
      <article>
        <h3>Quick concentration recall</h3>
        <table>
          <tr><th>Percent</th><th>mg/mL</th></tr>
          <tr><td>1%</td><td>10 mg/mL</td></tr>
          <tr><td>2%</td><td>20 mg/mL</td></tr>
          <tr><td>3%</td><td>30 mg/mL</td></tr>
          <tr><td>4%</td><td>40 mg/mL</td></tr>
        </table>
      </article>`;
  } else if(mode==='visual'){
    if(selected<0){
      h += '<div class="grid">' + data.map((s,i)=>`<article><h3>${esc(s.name)}</h3><p>Open subject and switch to Visual Atlas for topic-specific diagrams.</p><button onclick="select(${i}); mode='visual'; render()">Open visuals →</button></article>`).join('') + '</div>';
    } else {
      const key = data[selected].name;
      h += pdfLibrary(); h += visuals[key] || '<article><p>No visuals yet for this subject.</p></article>';
      if(key==='Removable Partial Dentures'){
        h += `<article><h3>Major vs minor connectors — comparison</h3>
          <table>
            <tr><th>Feature</th><th>Major connector</th><th>Minor connector</th></tr>
            <tr><td>Main role</td><td>Unites parts across the arch</td><td>Links rests, clasps, bases, and retainers to the major connector</td></tr>
            <tr><td>Size / extent</td><td>Larger and arch-spanning</td><td>Smaller and localized</td></tr>
            <tr><td>Examples</td><td>Palatal strap, horseshoe, lingual bar, lingual plate</td><td>Rest connectors, clasp-arm connectors, denture-base mesh connectors</td></tr>
            <tr><td>Rigidity</td><td>Must be rigid</td><td>Should also be rigid to transfer forces properly</td></tr>
          </table></article>`;
      }
    }
   } else if(mode==='high'){
    h += pdfLibrary()+highYield();
  } else if(mode==='compare'){
    h += comparePage();
  } else if(mode==='sources'){
    h += pdfLibrary()+sourcePage();
  } else if(mode==='roots'){
    const roots = rootWords.filter(r => selected<0 || r.subject===data[selected].name).filter(r => !q || (r.term+' '+r.meaning+' '+r.subject).toLowerCase().includes(q));
    h += '<div class="grid">' + roots.map(r=>`<article><span class="tag">${esc(r.subject)}</span><h3>${esc(r.term)}</h3><p>${esc(r.meaning)}</p></article>`).join('') + '</div>';
    if(!roots.length) h += '<article><p>No matching root words.</p></article>';
  } else if(mode==='notes'){
    h += '<article><h3>Personal study notes</h3><p>Avoid entering patient identifiers.</p><textarea rows="14" id="note" oninput="save(\'ddm_notes\',this.value)">'+esc(get('ddm_notes',''))+'</textarea></article>';
  }

  $('content').innerHTML = h;
  if(mode==='numbers'){ calcVDO(); calcLA(); }
}

function calcVDO(){
  let x=Number($('vdr').value)-Number($('vdo').value);
  $('calc').textContent = x.toFixed(1)+' mm · '+(x>=2&&x<=4?'within common teaching range':'outside common teaching range; reassess clinically');
}


function highYield(){let out='<article><h3>Must know · Viva and practical exams</h3><p>Principles → clinical meaning → pioneer or mnemonic. Titles vary by textbook; use documented contributions.</p></article>'; const list=selected<0?data.map((s,i)=>i):[selected];out+= '<div class="grid">'+list.map(i=>`<article><span class="tag">${esc(data[i].name)}</span><h3>Principles</h3><p><b>${esc(principles[i][0])}</b></p><h3>Clinical application</h3><p>${esc(principles[i][1])}</p><h3>Pioneer / memory aid</h3><p>${esc(principles[i][2])}</p></article>`).join('')+'</div>';if(selected<0||selected===6||selected===10)out+='<article><h3>Fictional pediatric cases · 2% lidocaine</h3><p>Assumed weights are examples only. Use measured weight in real practice. Conservative teaching value 4.4 mg/kg; 1.8 mL cartridge = 36 mg.</p><table><tr><th>Age / assumed weight</th><th>Arithmetic ceiling</th><th>Cartridge equivalents</th></tr>'+[[4,16],[6,20],[8,25],[10,30]].map(([age,w])=>`<tr><td>${age} y / ${w} kg</td><td>${w} × 4.4 = ${(w*4.4).toFixed(1)} mg</td><td>${(Math.floor(w*4.4/36*100)/100).toFixed(2)}</td></tr>`).join('')+'</table><p>Six-year-old: 2% × 10 = 20 mg/mL → 20 × 1.8 = 36 mg/cartridge → 20 kg × 4.4 = 88 mg → 88 ÷ 36 = 2.44 theoretical equivalents. Not a recommended administered dose.</p><button onclick="mode=\'numbers\';render()">Open calculation exercise</button><details><summary>Known or suspected allergy?</summary><p>Do not calculate a substitute dose. Stop and seek appropriate medical/supervisor assessment; airway or circulatory symptoms require emergency response.</p></details></article>';return out;}
function comparePage(){return '<article><h3>High-yield comparisons</h3><table><tr><th>Concept</th><th>Contrast</th></tr>'+[['CD retention / support / stability','Lift / sink / slide'],['Major / minor connector','Cross-arch rigid unit / localized linking element'],['Palatal strap / palatal bar','Broad thin strap / narrow thicker bar'],['AP strap / horseshoe','Closed frame rigidity / less rigid U-shape'],['Lingual bar / plate','Requires functional depth / greater tooth coverage'],['Pulpotomy / pulpectomy','Coronal pulp / pulp chamber and canals'],['Gingivitis / periodontitis','Inflammation without / with periodontitis-associated attachment loss'],['Overjet / overbite','Horizontal / vertical overlap'],['Tip / torque','Mesiodistal / buccolingual'],['Sulfite sensitivity / LAST','Additive reaction / systemic toxicity']].map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')+'</table></article>';}
function sourcePage(){return `<article><h3>Source library · DentoGuide</h3><p><a href="https://dentoguide.pages.dev/" target="_blank" rel="noopener">Open DentoGuide website</a></p><p><b>Import status: not synchronized.</b> The external website could not be retrieved when this HTML was created. No DentoGuide material is represented as imported.</p><p>Import your own notes or material you are permitted to reuse. Select a subject, then choose a JSON or text file. JSON format: array of objects with title and explanation. Text format: one topic per line, separated by a vertical bar (Topic | Explanation).</p><label>Subject <select id="importSubject">${data.map((s,i)=>`<option value="${i}">${esc(s.name)}</option>`).join('')}</select></label><label>Local file <input id="importFile" type="file" accept=".json,.txt,.tsv"></label><button onclick="importCards()">Import study cards</button> <button onclick="exportCards()">Export imported cards</button><p id="importStatus" aria-live="polite">${imported.length} imported cards stored in this browser.</p><p class="muted">Import is manual and local, not an automatic external-site sync. Do not upload identifiable patient information.</p></article><div class="grid">${imported.map(c=>`<article><span class="tag">Imported · ${esc(data[c.i].name)}</span><h3>${esc(c.t)}</h3><p>${esc(c.a)}</p></article>`).join('')}</div>`;}
async function importCards(){const f=$('importFile').files[0],i=Number($('importSubject').value);if(!f){$('importStatus').textContent='Choose a file.';return;}try{const raw=await f.text();let rows;if(f.name.toLowerCase().endsWith('.json')){rows=JSON.parse(raw);if(!Array.isArray(rows))throw Error('Expected JSON array.');rows=rows.map(x=>({t:x.title||x.t,a:x.explanation||x.a}));}else rows=raw.split(/\r?\n/).map(l=>{let k=l.includes('|')?l.indexOf('|'):l.indexOf('\t');return k>0?{t:l.slice(0,k).trim(),a:l.slice(k+1).trim()}:null}).filter(Boolean);rows=rows.filter(x=>typeof x.t==='string'&&typeof x.a==='string'&&x.t.trim()&&x.a.trim());if(!rows.length)throw Error('No valid study cards found.');let added=0;for(const x of rows){if(!imported.some(c=>c.i===i&&c.t===x.t&&c.a===x.a)){imported.push({i,t:x.t,a:x.a});added++;}}save('ddm_import_v7',imported);render();$('importStatus').textContent=added+' new cards imported. Available in Study and Exam modes.';}catch(e){$('importStatus').textContent='Import failed: '+e.message;}}
function exportCards(){const blob=new Blob([JSON.stringify(imported.map(c=>({subject:data[c.i].name,title:c.t,explanation:c.a})),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='atlas-imported-cards.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}

$('search').oninput = e=>{ q=e.target.value.toLowerCase(); idx=0; render(); };
render();
