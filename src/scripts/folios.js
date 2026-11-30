const folioReader = (() => {
  const root = document.documentElement;
  const get = id => document.getElementById(id);
  const say = message => { get('announcement').textContent = message; };
  const store = (key,value) => {
    try { localStorage.setItem(key,value);return true; }
    catch { return false; }
  };
  const read = key => {
    try { return localStorage.getItem(key); }
    catch { return null; }
  };

  const key='math-atlas-codex-folios-v1',bookmarks=new Set();
  const folios=new Map(SUBJECTS.map((s,i)=>[s.id,{subject:s,number:i+1}]));
  try{
    const list=JSON.parse(read(key)||'[]');
    if(Array.isArray(list))list.filter(id=>folios.has(id)).forEach(id=>bookmarks.add(id));
  }catch{}
  let selected=null,turnTimer=null;
  const roman = value => {
    let n=value,label='';
    for(const [amount,mark] of [[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]){
      while(n>=amount){label+=mark;n-=amount;}
    }
    return label;
  };
  function showMark(){
    if(!selected)return;
    const mark=get('bookmark-toggle'),saved=bookmarks.has(selected.id);
    mark.setAttribute('aria-pressed',String(saved));
    mark.setAttribute('aria-label',(saved?'Remove bookmark from ':'Bookmark ')+selected.title);
    mark.title=saved?'Remove this bookmark':'Bookmark this folio';
    const count=get('bookmark-count');
    if(count)count.textContent=bookmarks.size;
    document.querySelectorAll('#tree-host [data-subject]').forEach(node=>{
      node.classList.toggle('at-bookmarked',bookmarks.has(node.dataset.subject));
    });
  }
  function fillIndex(){
    const list=get('bookmarked-folios');
    list.replaceChildren();
    if(!bookmarks.size){
      const explanation=document.createElement('p');
      explanation.textContent='Select the ribbon on a subject’s page to keep your place here.';
      list.append(explanation);
      return;
    }
    for(const [id,{subject,number}] of folios){
      if(!bookmarks.has(id))continue;
      const button=document.createElement('button');
      button.type='button';button.className='drow';button.dataset.open=id;
      const plate=document.createElementNS('http://www.w3.org/2000/svg','svg');
      plate.setAttribute('class','mini-glyph');plate.setAttribute('viewBox','0 0 32 32');
      plate.setAttribute('aria-hidden','true');plate.style.color=BRANCH_COLORS[subject.branch];
      plate.innerHTML=subjectGlyph(id);
      const text=document.createElement('span'),title=document.createElement('strong'),folio=document.createElement('small');
      title.textContent=subject.title;folio.textContent='Folio '+roman(number);
      text.append(title,folio);button.append(plate,text);
      list.append(button);
    }
  }
  get('bookmark-toggle').addEventListener('click',()=>{
    if(!selected)return;
    const add=!bookmarks.has(selected.id);
    if(add)bookmarks.add(selected.id);else bookmarks.delete(selected.id);
    const persisted=store(key,JSON.stringify([...bookmarks]));
    get('bookmark-storage-message').hidden=persisted;
    showMark();
    say(selected.title+(add?' bookmarked.':' removed from bookmarks.')+(persisted?'':' Saved for this session.'));
  });
  get('bookmarks-open').addEventListener('click',()=>{
    fillIndex();get('bookmarks-dialog').showModal();
  });
  function inspect(subject,changed){
    const previous=selected;
    selected=subject;
    const number=folios.get(subject.id).number;
    get('folio-number').textContent='Folio '+roman(number);
    for(const [button,target] of [[get('folio-prev'),SUBJECTS[number-2]],[get('folio-next'),SUBJECTS[number]]]){
      button.disabled=!target;
      if(target){
        button.dataset.inspect=target.id;
        button.title=button.getAttribute('aria-label')+' · '+target.title;
      }else delete button.dataset.inspect;
    }
    showMark();
    if(!previous||!changed||root.classList.contains('motion-off'))return;
    const page=get('subject-scroll');
    clearTimeout(turnTimer);page.classList.remove('page-turning');
    void page.offsetWidth;
    page.classList.add('page-turning');
    turnTimer=setTimeout(()=>page.classList.remove('page-turning'),600);
  }
  return {inspect};
})();
