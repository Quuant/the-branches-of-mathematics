const BRANCH_COLORS = {foundations:'#d2b579',algebra:'#ddab98',analysis:'#acbbc9',geometry:'#b4c29d',discrete:'#c5a6bf',probability:'#aeb2d0'};
(() => {
  'use strict';
  const get=id=>document.getElementById(id);
  const byId=new Map(SUBJECTS.map(s=>[s.id,s]));
  const branches={foundations:'Foundations',algebra:'Algebra & number theory',analysis:'Analysis',geometry:'Geometry & topology',discrete:'Discrete mathematics',probability:'Probability'};
  const starts={
    counting:'Compare groups, count objects and build up the four operations.',
    proofs:'Use examples, definitions and counterexamples to build an argument.',
    calculus:'Connect the slope of a graph with rates of change and accumulation.',
    linear:'Use coordinates to see what the solutions of simultaneous equations mean.'
  };
  const escape=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const normal=value=>value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[-–'’,]/g,' ').replace(/\s+/g,' ').trim();
  const ico=id=>'<svg class="ico" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
  const glyph=subject=>'<svg class="mini-glyph" style="color:'+BRANCH_COLORS[subject.branch]+'" aria-hidden="true" viewBox="0 0 32 32">'+subjectGlyph(subject.id)+'</svg>';
  const mobile=matchMedia('(max-width:850px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const progressKey='math-atlas-mastered-v2',motionKey='math-atlas-motion-paused';
  const learned=new Set(),back=[];
  let selected=SUBJECTS[0].id,inspected=null,wideOpen=true,stored=true,paused=false;
  try{
    const old=JSON.parse(localStorage.getItem(progressKey)||'[]');
    if(Array.isArray(old))old.filter(id=>byId.has(id)).forEach(id=>learned.add(id));
    paused=localStorage.getItem(motionKey)==='true';
  }catch{stored=false;}
  const quiet=()=>paused||reduced.matches;
  const announce=message=>{get('announcement').textContent=message;};
  function applyMotion(){
    document.documentElement.classList.toggle('motion-off',quiet());
    const b=get('motion-toggle');
    b.setAttribute('aria-pressed',String(quiet()));
    b.setAttribute('aria-label',reduced.matches?'Motion paused by device preference':paused?'Resume motion':'Pause motion');
    b.title=b.getAttribute('aria-label');
    b.disabled=reduced.matches;
    b.innerHTML=ico(quiet()?'play':'pause');
  }
  function entrance(element,from){
    if(!element||quiet()||!element.animate)return;
    element.getAnimations().filter(a=>a.id==='atlas-enter').forEach(a=>a.cancel());
    const animation=element.animate([{opacity:.42,transform:from},{opacity:1,transform:'translate(0,0)'}],{duration:280,easing:'cubic-bezier(.16,.76,.22,1)'});
    animation.id='atlas-enter';
  }
  function buttonRow(s,description){
    return '<button class="drow" type="button" data-open="'+s.id+'">'+glyph(s)+'<span><strong>'+escape(s.title)+'</strong><small>'+escape(description||stageName(s.stage))+'</small></span>'+ico('arrow')+'</button>';
  }
  function topicButton(id){
    return '<button class="topic-link" data-inspect="'+id+'">'+escape(byId.get(id).title)+' '+ico('arrow')+'</button>';
  }
  function placePanel(){
    const panel=get('subject-panel'),sheet=get('mobile-sheet'),dock=get('desktop-dock');
    if(mobile.matches){
      if(panel.parentElement!==sheet)sheet.append(panel);
      get('atlas').classList.remove('dock-closed');
      get('reopen').hidden=true;
    }else{
      if(sheet.open)sheet.close();
      if(panel.parentElement!==dock)dock.append(panel);
      get('atlas').classList.toggle('dock-closed',!wideOpen);
      get('reopen').hidden=wideOpen;
    }
  }
  function showPanel(focus=false){
    wideOpen=true;
    placePanel();
    if(mobile.matches){
      const sheet=get('mobile-sheet');
      if(!sheet.open)sheet.showModal();
    }
    if(focus)get('subject-title').focus({preventScroll:true});
  }
  function closePanel(){
    if(mobile.matches){
      if(get('mobile-sheet').open)get('mobile-sheet').close();
    }else{
      wideOpen=false;placePanel();get('reopen').focus({preventScroll:true});
    }
  }
  function drawTree(){
    drawAstralTree(get('tree-host'),{selected,learned,select:id=>inspect(id,{source:'tree'})});
  }
  function inspect(id,{source='link',history=true,reveal=true}={}){
    if(!byId.has(id))return;
    const changed=id!==selected,treeFocus=document.activeElement?.closest?.('#tree-host');
    if(changed&&history){back.push(selected);if(back.length>100)back.shift();}
    selected=id;
    if(reveal)showPanel(false);
    drawTree();
    drawPanel(changed);
    if(source!=='tree') requestAnimationFrame(()=>astralLocate(get('tree-host'),id));
    if(reveal && (source!=='tree'||mobile.matches||!treeFocus))get('subject-title').focus({preventScroll:true});
    if(changed){
      announce(byId.get(id).title+' selected. Subject details opened.');
    }
  }
  function drawPanel(change){
    const s=byId.get(selected),panel=get('subject-panel');
    panel.style.setProperty('--accent',BRANCH_COLORS[s.branch]);
    get('subject-stage').textContent=stageName(s.stage);
    get('subject-title').textContent=s.title;
    get('mobile-selected').textContent=s.title;
    get('essence').textContent=s.essence;
    get('subject-summary').textContent=s.summary;
    get('example-use').textContent=s.use;
    get('check-prompt').textContent=s.check||'';
    get('subject-check').hidden=!s.check;
    get('previous').hidden=!back.length;
    if(inspected!==s.id){
      const topics=get('subject-topics');
      topics.innerHTML=(s.topics||[]).map(topic=>
        '<details class="details-section"><summary>'+escape(topic.title)+'</summary><p>'+escape(topic.text)+'</p></details>'
      ).join('');
      topics.hidden=!s.topics?.length;
      renderVision(get('vision'),s.id);
      inspected=s.id;
    }
    const fixed=learned.has(s.id);
    get('prerequisites').innerHTML=s.prereqs.length ? s.prereqs.map(p=>{
      const parent=byId.get(p.id);
      const badge=learned.has(p.id)?'<span class="req-learned" aria-hidden="true">'+ico('check')+'</span>':'';
      return '<button type="button" class="req-link" data-inspect="'+p.id+'" style="--req-color:'+BRANCH_COLORS[parent.branch]+'" aria-label="'+escape(parent.title+(badge?', learned':''))+'" aria-describedby="why-'+p.id+'">'+
        '<span class="req-sigil">'+glyph(parent)+badge+'</span><span class="req-copy"><strong>'+escape(parent.title)+'</strong><span id="why-'+p.id+'">'+escape(p.why)+'</span></span>'+ico('arrow')+'</button>';
    }).join(''):'<p class="entry-note">You can start here.</p>';
    if(change||!get('deeper').children.length){
      get('more-notes').open=false;
      let inner='<h4>Learning goal</h4><p>'+escape(s.goal)+'</p><h4>Readiness check</h4><p>'+escape(s.ready)+'</p>';
      if(s.helpful?.length)inner+='<h4>Helpful background</h4><div class="topic-links">'+s.helpful.map(topicButton).join('')+'</div>';
      const next=SUBJECTS.filter(child=>child.prereqs.some(p=>p.id===s.id));
      if(next.length)inner+='<h4>Where this leads</h4><div class="topic-links">'+next.map(k=>topicButton(k.id)).join('')+'</div>';
      get('deeper').innerHTML=inner;
    }
    const learnedPrereqs=s.prereqs.filter(p=>learned.has(p.id)).length;
    get('state-text').textContent=s.prereqs.length ? learnedPrereqs+' of '+s.prereqs.length+' marked learned' : '';
    const mark=get('learn-toggle');
    mark.setAttribute('aria-pressed',String(fixed));mark.setAttribute('aria-label',(fixed?'Unmark ':'Mark ')+s.title+' as learned');
    mark.innerHTML=ico(fixed?'check':'plus')+(fixed?'Learned':'Mark as learned');
    if(change)get('subject-scroll').scrollTop=0;
    subjectReader.inspect(s,change);
  }
  function drawProgress(){
    get('nav-count').textContent=learned.size;
    get('progress-summary').textContent=learned.size+' of '+SUBJECTS.length+' subjects marked as learned.';
    get('progress-bar').max=SUBJECTS.length;get('progress-bar').value=learned.size;
    const learnedRows=SUBJECTS.filter(s=>learned.has(s.id));
    const ready=SUBJECTS.filter(s=>!learned.has(s.id)&&s.prereqs.every(p=>learned.has(p.id)));
    get('progress-list').innerHTML=(learnedRows.length?'<h3>Learned</h3>'+learnedRows.map(s=>buttonRow(s)).join(''):'')+(ready.length?'<h3>Ready to study</h3>'+ready.map(s=>buttonRow(s)).join(''):'');
    get('storage-info').textContent=stored?'Saved in this browser.':'Saved for this session only.';
  }
  function search(){
    const query=normal(get('search-input').value.trim());
    const words=query.split(/\s+/).filter(Boolean);
    const matches=SUBJECTS.map(s=>{
      const name=normal(s.title+' '+(s.short||''));
      const topics=(s.topics||[]).map(topic=>topic.title+' '+topic.text).join(' ');
      const index=normal([s.search,s.essence,s.summary,s.use,topics,branches[s.branch],stageName(s.stage)].filter(Boolean).join(' '));
      if(!words.every(w=>name.includes(w)||index.includes(w)))return null;
      return {s,rank:name.startsWith(query)?0:name.includes(query)?1:words.every(w=>name.includes(w))?2:3};
    }).filter(Boolean).sort((a,b)=>a.rank-b.rank||a.s.stage-b.s.stage||a.s.title.localeCompare(b.s.title));
    get('search-info').textContent=matches.length+' subject'+(matches.length===1?'':'s')+(query?' found':'');
    get('search-results').innerHTML=matches.length?matches.map(({s})=>buttonRow(s)).join(''):'<p class="empty-result">No subjects match. Try a shorter name or another mathematical term.</p>';
    get('search-results').scrollTop=0;
  }
  function openSearch(){
    const d=get('search-dialog');if(d.open)return;
    get('search-input').value='';search();d.showModal();get('search-input').focus();
  }
  function learn(){
    const add=!learned.has(selected);
    if(add)learned.add(selected);else learned.delete(selected);
    try{localStorage.setItem(progressKey,JSON.stringify([...learned]));stored=true;}catch{stored=false;}
    drawTree();drawPanel(false);drawProgress();
    if(add)entrance(get('learn-toggle'),'scale(.92)');
    announce(byId.get(selected).title+(add?' marked as learned.':' removed from learned subjects.'));
  }
  get('learn-toggle').addEventListener('click',learn);
  get('previous').addEventListener('click',()=>{if(back.length)inspect(back.pop(),{history:false});});
  get('panel-close').addEventListener('click',closePanel);
  get('reopen').addEventListener('click',()=>{showPanel(true);entrance(get('subject-panel'),'translateX(12px)');});
  get('mobile-panel-open').addEventListener('click',()=>showPanel(true));
  get('zoom-in').addEventListener('click',()=>astralZoom(get('tree-host'),1));
  get('zoom-out').addEventListener('click',()=>astralZoom(get('tree-host'),-1));
  get('fit').addEventListener('click',()=>astralFit(get('tree-host')));
  get('locate').addEventListener('click',()=>astralLocate(get('tree-host'),selected));
  get('motion-toggle').addEventListener('click',()=>{
    paused=!paused;applyMotion();try{localStorage.setItem(motionKey,String(paused));}catch{}
    announce(paused?'Motion paused.':'Motion resumed.');
  });
  get('search-open').addEventListener('click',openSearch);
  get('guide-open').addEventListener('click',()=>get('guide').showModal());
  get('progress-open').addEventListener('click',()=>{drawProgress();get('progress-dialog').showModal();});
  get('search-input').addEventListener('input',search);
  get('search-dialog').addEventListener('keydown',e=>{
    const choices=[...get('search-results').querySelectorAll('button')],idx=choices.indexOf(document.activeElement);
    if(!choices.length)return;
    if(e.key==='ArrowDown'){e.preventDefault();choices[Math.min(idx+1,choices.length-1)].focus();}
    else if(e.key==='ArrowUp'&&idx>=0){e.preventDefault();(idx?choices[idx-1]:get('search-input')).focus();}
    else if(e.key==='Enter'&&document.activeElement===get('search-input')){e.preventDefault();choices[0].click();}
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!document.querySelector('dialog[open]')&&!['INPUT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();openSearch();}
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-inspect],button[data-open],button[data-close]');
    if(!b)return;
    if(b.dataset.inspect){inspect(b.dataset.inspect);return;}
    const dialog=b.closest('dialog');
    if(dialog?.open)dialog.close();
    if(b.dataset.open)inspect(b.dataset.open);
  });
  document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  }));
  mobile.addEventListener('change',()=>{placePanel();drawTree();});
  reduced.addEventListener('change',applyMotion);
  get('tree-metadata').textContent=SUBJECTS.length+' subjects';
  get('start-list').innerHTML=SUBJECTS.filter(s=>!s.prereqs.length).map(s=>buttonRow(s,starts[s.id])).join('');
  get('university-list').innerHTML=['proofs','linear','calculus'].map(id=>buttonRow(byId.get(id),starts[id])).join('');
  applyMotion();placePanel();drawTree();drawPanel(true);drawProgress();
})();
