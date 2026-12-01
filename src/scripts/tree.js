// The long links run through shared, narrow tracks between courses. Ordering
// each rank by its neighbours reduces crossings without moving nodes on click.
const astralViews = new WeakMap();
const stageNames = [
  'Elementary mathematics',
  'Secondary mathematics',
  'University foundations',
  'Further university mathematics',
  'Advanced topics'
];

function stageName(rank) {
  return stageNames[Math.floor(rank / 2)];
}

const astralSvgNS = 'http://www.w3.org/2000/svg';
let astralDiagram;
let astralSerial = 0;

function layoutAstralSubjects(subjects) {
  const width=1170, pad=23;
  const levels=1+Math.max(...subjects.map(s=>s.stage));
  const rows=Array.from({length:levels},()=>[]);
  const nodes=new Map(),edges=new Map();
  const seed=[
    ['counting'],
    ['measurement','ratios'],
    ['equations','data-chance'],
    ['functions'],
    ['calculus','proofs','linear'],
    ['number','algebra','discrete','real','multi'],
    ['rings','graphs','topology','several','complex','measure','probability'],
    ['commutative','galois','representation','algtop','differential','functional','fourier','random'],
    ['algnumber','alggeom','homology','liegroups','difftop','riemannian','analyticnumber','harmonic','stochastic'],
    ['homological','derham','elliptic']
  ];
  subjects.forEach(s=>{
    const loc=seed[s.stage]?.indexOf(s.id)??-1;
    const start=loc<0?.5:(loc+1)/(seed[s.stage].length+1);
    const v={id:s.id,stage:s.stage,s,anchor:start,p:start,in:[],out:[]};
    rows[v.stage].push(v);nodes.set(v.id,v);
  });
  for(const s of subjects)for(const req of s.prereqs){
    const src=nodes.get(req.id),dst=nodes.get(s.id);
    let prev=src;
    for(let k=src.stage+1;k<=s.stage;k++){
      const id=k===s.stage?s.id:src.id+'@'+k;
      if(!nodes.has(id)){
        const anchor=(src.anchor*2+dst.anchor)/3;
        const v={id,stage:k,anchor,p:anchor,in:[],out:[]};
        nodes.set(id,v);rows[k].push(v);
      }
      const to=nodes.get(id),key=prev.id+'>'+to.id;
      if(!edges.has(key)){
        const e={src:prev,dst:to,source:src.s.id,targets:[]};
        edges.set(key,e);prev.out.push(e);to.in.push(e);
      }
      edges.get(key).targets.push(s.id);
      prev=to;
    }
  }
  const segments=[...edges.values()];
  const subjectsPerRow=rows.map(row=>row.filter(node=>node.s).length);
  const rowY=[52];
  for(let i=1;i<levels;i++){
    // Few subjects need short connections. Give each new heading a clear line
    // above its subjects, and keep the original pitch for the denser rows.
    const sparse=subjectsPerRow[i-1]<=2 && subjectsPerRow[i]<=3;
    const newStage=stageName(i)!==stageName(i-1);
    rowY.push(rowY[i-1]+(sparse ? (newStage ? 114 : 96) : 129));
  }
  function spaceRow(row) {
    const rank=row[0].stage,n=subjectsPerRow[rank],tracks=row.length-n;
    const available=width-2*pad;
    const gap=rank<4 ? 16 : Math.min(24,Math.max(9,available/row.length*.105));
    const regular=Math.min(rank<4 ? 157 : 191,(available-gap*(row.length-1)-tracks*7)/n);
    // Keep the opening rows at their natural width. Spread the later rows
    // across the map as before, where there are more branches to follow.
    const natural=n*regular+tracks*7+(row.length-1)*gap;
    const stretch=rank<=4 || row.length===1 ? 0 : (available-natural)*Math.min(1,(n+1)/7);
    const actualGap=gap+stretch/Math.max(1,row.length-1);
    const used=natural+stretch;
    let x=(width-used)/2;
    for(let i=0;i<row.length;i++){
      const v=row[i],w=v.s?regular:7;
      v.x=x+w/2;v.p=v.x/width;v.y=rowY[rank];v.w=w;
      x+=w+actualGap;
    }
  }
  function score() {
    let cross=0,bend=0;
    for(const row of rows){
      const list=row.flatMap(v=>v.out);
      // One crossing is more conspicuous in a row with only two subjects.
      const crossingWeight=1/subjectsPerRow[row[0].stage];
      list.forEach((a,i)=>{
        bend+=Math.abs(a.src.p-a.dst.p);
        for(let j=0;j<i;j++){
          const b=list[j];
          if((a.src.p-b.src.p)*(a.dst.p-b.dst.p)<0)cross+=crossingWeight;
        }
      });
    }
    return cross*14+bend+Array.from(nodes.values()).reduce((a,v)=>a+.16*Math.abs(v.p-v.anchor),0);
  }
  rows.forEach(row=>{row.sort((a,b)=>a.anchor-b.anchor);spaceRow(row);});
  let best=score(), winner=rows.map(r=>r.slice());
  function record() {const s=score();if(s<best){best=s;winner=rows.map(r=>r.slice());}}
  for(let turn=0;turn<16;turn++){
    const down=turn%2===0;
    for(let j=0;j<rows.length;j++){
      const row=rows[down?j:rows.length-1-j], desired=new Map();
      for(const v of row){
        const adjacent=down?v.in.map(e=>e.src):v.out.map(e=>e.dst);
        desired.set(v,adjacent.length ? (adjacent.reduce((a,p)=>a+p.p,0)+.16*v.anchor+.12*v.p)/(adjacent.length+.28) : .74*v.p+.26*v.anchor);
      }
      row.sort((a,b)=>desired.get(a)-desired.get(b));spaceRow(row);
    }
    record();
  }
  rows.forEach((r,i)=>{r.splice(0,r.length,...winner[i]);spaceRow(r);});
  // An adjacent-swap pass removes avoidable crossings left by the sweeps.
  for(let pass=0;pass<4;pass++)for(const row of rows){
    for(let i=0;i<row.length-1;i++){
      const a=row[i],b=row[i+1];row[i]=b;row[i+1]=a;spaceRow(row);
      const candidate=score();
      if(candidate<best){best=candidate;} else {row[i]=a;row[i+1]=b;spaceRow(row);}
    }
  }
  const height=rows[levels-1][0].y+85;
  return {width,height,rows,nodes,segments};
}

function astralZoom(host,delta) {
  const v=astralViews.get(host);
  if(v&&delta) v.setScale(v.scale*Math.pow(1.20,delta));
}
function astralFit(host) {
  const v=astralViews.get(host);
  if(!v)return;
  v.setScale(Math.min(v.scroll.clientWidth/v.layout.width,v.scroll.clientHeight/v.layout.height));
  v.scroll.scrollTo({left:0,top:0,behavior:'instant'});
}
function astralLocate(host,id) {
  const v=astralViews.get(host),p=v?.layout.nodes.get(id);
  if(!v||!p?.s)return;
  const slow=!matchMedia('(prefers-reduced-motion: reduce)').matches && !host.closest('.motion-off');
  v.scroll.scrollTo({left:p.x*v.scale-v.scroll.clientWidth/2,top:p.y*v.scale-v.scroll.clientHeight*.46,behavior:slow?'smooth':'instant'});
}
function drawAstralTree(host,options) {
  let view=astralViews.get(host);
  if(!view){
    if(!astralDiagram)astralDiagram=layoutAstralSubjects(SUBJECTS);
    view=createAstralView(host,astralDiagram,options);
    astralViews.set(host,view);
  }
  view.paint(options);
}

function createAstralView(host,layout,initial) {
  const {width,height,rows,nodes,segments}=layout;
  const seq=++astralSerial;
  const key=name=>'at-'+seq+'-'+name;
  const html=(tag,cls)=>{const e=document.createElement(tag);if(cls)e.className=cls;return e;};
  const svg=(tag,attrs={})=>{const e=document.createElementNS(astralSvgNS,tag);for(const [k,val] of Object.entries(attrs))e.setAttribute(k,val);return e;};
  const rgb=branch=>BRANCH_COLORS[branch]||'#9dbfb0';
  const round=n=>+n.toFixed(2);
  const scroll=html('div','at-scroll'),space=html('div','at-space'),plane=html('div','at-plane');
  host.classList.add('at-host');
  scroll.tabIndex=0;
  scroll.setAttribute('role','region');scroll.setAttribute('aria-label','Mathematics prerequisite tree. Follow the arrows down. Scroll or drag to explore.');
  Object.assign(plane.style,{width:width+'px',height:height+'px'});
  const lines=svg('svg',{class:'at-lines',width,height,viewBox:'0 0 '+width+' '+height,'aria-hidden':'true',focusable:'false'});
  lines.innerHTML='<defs><radialGradient id="'+key('lens')+'" cx="35%" cy="20%" r="94%"><stop stop-color="#334654"/><stop offset=".42" stop-color="#172833"/><stop offset="1" stop-color="#0b141f"/></radialGradient><radialGradient id="'+key('sun')+'" cx="37%" cy="20%" r="90%"><stop stop-color="#705b36"/><stop offset=".48" stop-color="#392f23"/><stop offset="1" stop-color="#181c20"/></radialGradient></defs>';
  const wiring=svg('g',{class:'at-wiring'});
  lines.append(wiring);
  const registry=new Map(), wires=[];
  function wavePath(e){
    const {src:a,dst:b}=e;
    const slot=(edges,edge,prop)=>{const list=edges.slice().sort((i,j)=>i[prop].x-j[prop].x);return list.indexOf(edge)-(edges.length-1)/2;};
    const outer=21.5;
    const sx=a.s?a.x+Math.max(-8,Math.min(8,slot(a.out,e,'dst')*2.7)):a.x;
    const sy=a.y+51;
    const tx=b.s?b.x+Math.max(-12,Math.min(12,slot(b.in,e,'src')*4.8)):b.x;
    const ty=b.s?b.y-Math.sqrt(outer*outer-(tx-b.x)*(tx-b.x))-1:b.y-27;
    const bend=(ty-sy)*.38;
    const c1x=sx,c1y=sy+bend*1.35;
    const c2x=tx,c2y=ty-bend*1.35;
    const start=a.s?'M'+round(sx)+' '+round(a.y+Math.sqrt(outer*outer-(sx-a.x)*(sx-a.x)))+'V'+round(sy):'M'+round(sx)+' '+round(sy);
    return start+'C'+round(c1x)+' '+round(c1y)+' '+round(c2x)+' '+round(c2y)+' '+round(tx)+' '+round(ty);
  }
  for(const e of segments){
    const d=wavePath(e);
    const group=svg('g',{class:'at-edge','data-from':e.src.id,'data-to':e.dst.id});
    group.style.setProperty('--at-edge-color',rgb(nodes.get(e.targets[0]).s.branch));
    group.append(svg('path',{class:'at-path-back',d}),svg('path',{class:'at-path',d,pathLength:100}));
    if(e.dst.s){
      const p=svg('path',{d});group.append(p);wiring.append(group);
      const len=p.getTotalLength(), pos=p.getPointAtLength(len-5.8), tangent=p.getPointAtLength(len-5);
      const degrees=Math.atan2(tangent.y-pos.y,tangent.x-pos.x)*180/Math.PI;
      const arrow=svg('path',{class:'at-tip',d:'M-4 -2.1L.5 0L-4 2.1',transform:'translate('+round(pos.x)+' '+round(pos.y)+') rotate('+round(degrees)+')'});
      p.remove();group.append(arrow);
    }
    if(!e.dst.s){
      const x=e.dst.x,y=e.dst.y,pass='M'+round(x)+' '+round(y-27)+'V'+round(y+51);
      group.append(svg('path',{class:'at-path-back',d:pass}),svg('path',{class:'at-path',d:pass}));
    }
    const lum=svg('path',{class:'at-thread',d,pathLength:100});
    lum.style.animationDelay='-'+round((wires.length*1.17)%7)+'s';
    group.append(lum);wiring.append(group);wires.push({edge:e,group});
  }
  plane.append(lines);
  const marks=[];
  function makeButton(p) {
    const s=p.s,btn=html('button','at-node');
    btn.type='button';btn.dataset.subject=s.id;btn.style.setProperty('--at-color',rgb(s.branch));
    Object.assign(btn.style,{left:p.x+'px',top:(p.y-31)+'px',width:Math.min(p.w+8,177)+'px'});
    const badge=svg('svg',{class:'at-badge',viewBox:'-36 -36 72 72',width:62,height:62,'aria-hidden':'true',focusable:'false'});
    badge.innerHTML='<g class="at-aureole"><circle r="28.4"/><path d="M-32 0h3m58 0h3M0-32v3m0 58v3"/></g>'+
      '<path class="at-axis" d="M-29 0h8M21 0h8M0-29v8M0 21v8"/>'+
      '<path class="at-casing" d="M-8.8 -21.2H8.8L21.2 -8.8V8.8L8.8 21.2H-8.8L-21.2 8.8V-8.8Z" fill="url(#'+key('lens')+')"/>'+
      '<path class="at-casing-gold" d="M-8.8 -21.2H8.8L21.2 -8.8V8.8L8.8 21.2H-8.8L-21.2 8.8V-8.8Z" fill="url(#'+key('sun')+')"/>'+
      '<g class="at-facets"><path d="M-8.8 -20.4H8.8L19.6 -9.5 8 -14.8H-7.5L-17.5 -7.2Z"/><path d="M-20 1.8-14.9 7.7-7.5 16.2.6 20.6H-8.4L-20 9Z"/></g>'+
      '<g class="at-frame"><path d="M-16.5 -13.6A21.4 21.4 0 0 1 -4.5 -20.9M4.5 20.9A21.4 21.4 0 0 0 16.5 13.6"/><circle r="17.7"/></g>'+
      '<g class="at-glyph" transform="translate(-14.35,-14.35) scale(.897)">'+subjectGlyph(s.id)+'</g>'+
      '<g class="at-selected-garnish"><path class="at-dial" d="M-28 0 0 -28 28 0 0 28Z"/><path class="at-orbit" d="M-25.3 -9.2A27 27 0 0 1 -9.2 -25.3M9.2 -25.3A27 27 0 0 1 25.3 -9.2M25.3 9.2A27 27 0 0 1 9.2 25.3M-9.2 25.3A27 27 0 0 1 -25.3 9.2"/><path class="at-polar" d="M0 -34l2 5-2 2-2-2ZM34 0l-5 2-2-2 2-2ZM0 34l-2-5 2-2 2 2ZM-34 0l5-2 2 2-2 2Z"/></g>'+
      '<g class="at-check"><circle cx="18" cy="-17" r="6.8"/><path d="m14.7 -17 2.1 2.3 4.1-4.8"/></g>';
    const label=html('span','at-label');label.textContent=s.short||s.title;
    const spark=html('span','at-spark');spark.setAttribute('aria-hidden','true');
    btn.append(badge,label,spark);
    registry.set(s.id,btn);plane.append(btn);
  }
  rows.forEach((row,idx)=>{
    if(idx===0 || stageName(idx)!==stageName(idx-1)){
      const sign=html('div','at-rank at-rank-title');
      sign.setAttribute('role','heading');sign.setAttribute('aria-level','3');
      sign.textContent=stageName(idx);sign.style.top=(row[0].y-46)+'px';
      plane.append(sign);marks.push(sign);
    }
    row.filter(p=>p.s).forEach(makeButton);
  });
  space.append(plane);scroll.append(space);host.replaceChildren(scroll);
  // Give every course name its own clear patch in the wiring layer, including
  // the longer, wrapped titles. The illustrated sky remains visible beneath it.
  const mask=svg('mask',{id:key('labels'),maskUnits:'userSpaceOnUse',x:0,y:0,width,height});
  mask.append(svg('rect',{x:0,y:0,width,height,fill:'white'}));
  for(const [id,button] of registry){
    const p=nodes.get(id),label=button.querySelector('.at-label');
    const w=label.offsetWidth,h=label.offsetHeight;
    mask.append(svg('rect',{x:p.x-w/2-3,y:p.y-31+label.offsetTop-1.6,width:w+6,height:h+3.2,rx:4,fill:'black'}));
  }
  const headingMasks=marks.map(mark=>{
    const rect=svg('rect',{x:13,y:mark.offsetTop-2,width:mark.offsetWidth+10,height:mark.offsetHeight+5,rx:3,fill:'black'});
    mask.append(rect);
    return rect;
  });
  lines.querySelector('defs').append(mask);wiring.setAttribute('mask','url(#'+key('labels')+')');
  const v={scroll,space,plane,layout,options:initial,scale:1,baseline:1,userZoom:false,size:0,wasSelected:null};
  // Keep the stage visible while the reader pans to another branch.
  function positionHeadings(){
    const x=18+scroll.scrollLeft/v.scale;
    marks.forEach((mark,i)=>{
      mark.style.left=x+'px';
      headingMasks[i].setAttribute('x',x-5);
    });
  }
  scroll.addEventListener('scroll',positionHeadings,{passive:true});
  const resizePlane=scale=>{
    v.scale=scale;
    space.style.width=Math.max(scroll.clientWidth,Math.ceil(width*scale))+'px';
    space.style.height=Math.max(scroll.clientHeight,Math.ceil(height*scale))+'px';
    plane.style.left=Math.max(0,(scroll.clientWidth-width*scale)/2)+'px';
    plane.style.transform='scale('+scale+')';
  };
  v.setScale=(scale,center)=>{
    const old=v.scale,origin=center||{x:scroll.clientWidth/2,y:scroll.clientHeight/2};
    const oldMargin=parseFloat(plane.style.left)||0;
    const logicalX=(scroll.scrollLeft+origin.x-oldMargin)/old;
    const logicalY=(scroll.scrollTop+origin.y)/old;
    const lower=Math.min(.71,scroll.clientWidth/width,scroll.clientHeight/height);
    const next=Math.max(lower,Math.min(scale,2.4));
    v.userZoom=true;resizePlane(next);
    scroll.scrollLeft=logicalX*next+(parseFloat(plane.style.left)||0)-origin.x;
    scroll.scrollTop=logicalY*next-origin.y;
    positionHeadings();
  };
  function onResize() {
    const cw=scroll.clientWidth,ch=scroll.clientHeight;
    if(!cw||!ch)return;
    const old=v.scale;
    v.baseline=Math.max(.82,Math.min(cw/width,1.42));
    if(!v.userZoom)resizePlane(v.baseline);else resizePlane(v.scale);
    if(!v.size && width*v.scale>cw){
      const roots=rows[0].filter(p=>p.s);
      const left=Math.min(...roots.map(p=>p.x-p.w/2)),right=Math.max(...roots.map(p=>p.x+p.w/2));
      const first=nodes.get(initial.selected);
      const center=(right-left)*v.scale<=cw ? (left+right)/2 : first.x;
      scroll.scrollLeft=center*v.scale-cw/2;
    } else if(v.size&&old!==v.scale){scroll.scrollLeft*=v.scale/old;scroll.scrollTop*=v.scale/old;}
    positionHeadings();
    v.size=cw;
  }
  const observer=new ResizeObserver(onResize);observer.observe(scroll);onResize();
  function ancestry(id) {
    const set=new Set();
    function visit(key){const p=nodes.get(key);if(!p?.s||set.has(key))return;set.add(key);p.s.prereqs.forEach(q=>visit(q.id));}
    visit(id);return set;
  }
  v.paint=opts=>{
    v.options=opts;
    const {selected,learned}=opts,anc=ancestry(selected);
    for(const [id,button] of registry){
      const s=nodes.get(id).s,selectedNow=id===selected,done=learned.has(id),ready=s.prereqs.every(p=>learned.has(p.id));
      button.setAttribute('aria-pressed',String(selectedNow));
      button.setAttribute('aria-label',s.title+', '+(done?'learned':ready?'ready to study':'upcoming'));
      button.classList.toggle('at-selected',selectedNow);button.classList.toggle('at-upstream',!selectedNow&&anc.has(id));
      button.classList.toggle('at-learned',done);button.classList.toggle('at-ready',!done&&ready);
    }
    wires.forEach(({edge,group})=>group.classList.toggle('at-live',edge.targets.some(id=>anc.has(id))));
    if(selected&&v.wasSelected&&v.wasSelected!==selected){
      const btn=registry.get(selected);if(btn){btn.classList.remove('at-struck');void btn.offsetWidth;btn.classList.add('at-struck');}
    }
    v.wasSelected=selected;
  };
  plane.addEventListener('click',e=>{const btn=e.target.closest('button[data-subject]');if(btn) v.options.select(btn.dataset.subject);});
  // Arrow keys choose a neighbouring course in the direction of travel.
  plane.addEventListener('keydown',e=>{
    const btn=e.target.closest('button[data-subject]');
    if(!btn||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
    const p=nodes.get(btn.dataset.subject),horizontal=e.key==='ArrowLeft'||e.key==='ArrowRight',dir=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
    const candidates=horizontal ? rows[p.stage].filter(n=>n.s&&(n.x-p.x)*dir>1) : (rows[p.stage+dir]||[]).filter(n=>n.s);
    if(!candidates.length)return;
    e.preventDefault();candidates.sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));
    registry.get(candidates[0].id).focus();
  });
  let drag=null;
  scroll.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('button'))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,l:scroll.scrollLeft,t:scroll.scrollTop};
    scroll.setPointerCapture(e.pointerId);scroll.classList.add('at-dragging');e.preventDefault();
  });
  scroll.addEventListener('pointermove',e=>{if(drag&&drag.id===e.pointerId)scroll.scrollTo(drag.l+drag.x-e.clientX,drag.t+drag.y-e.clientY);});
  scroll.addEventListener('lostpointercapture',()=>{drag=null;scroll.classList.remove('at-dragging');});
  scroll.addEventListener('wheel',e=>{
    if(!e.ctrlKey)return;
    e.preventDefault();const r=scroll.getBoundingClientRect();
    v.setScale(v.scale*Math.exp(-e.deltaY*.003),{x:e.clientX-r.left,y:e.clientY-r.top});
  },{passive:false});
  return v;
}
