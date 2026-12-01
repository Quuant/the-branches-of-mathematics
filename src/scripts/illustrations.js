// Each subject has its own moving mathematical example. Coordinates are in a
// fixed drawing plane so that labels and diagrams scale together on small screens.
const mathVisions = (() => {
  const W=330,H=164,TAU=2*Math.PI;
  const ink={
    main:'#a0c6d6',secondary:'#ef9d7e',highlight:'#f6ca7d',rose:'#deb1bc',cool:'#a0c8ab',
    muted:'#c8b59b',letters:'#f2e5c9',ground:'#30251e',form:'#46433c',light:'#fff1c8'
  };
  const {main:A,secondary:B,highlight:G,rose:P,cool:Q,muted:M}=ink;
  let construction=2,cachedSculpture=null;
  const captions={},scenes={};
  const add=(id,caption,paint)=>{captions[id]=caption;scenes[id]=paint;};
  const fract=x=>x-Math.floor(x), wave=t=>(1-Math.cos(t*TAU))/2;
  const mix=(a,b,t)=>a+(b-a)*t;
  function rgba(c,a){const h=parseInt(c.substring(1),16);return 'rgba('+((h>>16)&255)+','+((h>>8)&255)+','+(h&255)+','+a+')';}
  function path(c,ps,stroke,w=1,fill=null,close=false){
    if(!ps.length)return;
    c.beginPath();c.moveTo(...ps[0]);for(let k=1;k<ps.length;k++)c.lineTo(...ps[k]);
    if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}
  }
  function circle(c,x,y,r,color,fill=null,w=1){
    c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill();}
    if(color){c.lineWidth=w;c.strokeStyle=color;c.stroke();}
  }
  function glow(c,x,y,r=3,color=G){
    circle(c,x,y,r+1.2,rgba(color,.80),ink.ground,.9);
    circle(c,x,y,r*.79,null,color);
    circle(c,x-r*.22,y-r*.27,r*.23,null,'#fff5cf');
  }
  function arrow(c,a,b,color=A,w=1.5,size=5){
    path(c,[a,b],color,w);const q=Math.atan2(b[1]-a[1],b[0]-a[0]);
    path(c,[[b[0]-size*Math.cos(q-.46),b[1]-size*Math.sin(q-.46)],b,[b[0]-size*Math.cos(q+.46),b[1]-size*Math.sin(q+.46)]],color,w);
  }
  function text(c,x,y,str,colour=M,size=10,align='left',serif=false){
    c.font=(serif?'italic ':'')+size+'px Georgia, serif';
    c.fillStyle=colour;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y);
  }
  function sample(fn,lo,hi,n=90){return Array.from({length:n+1},(_,i)=>fn(mix(lo,hi,i/n)));}
  const polar=(x,y,r,a)=>[x+r*Math.cos(a),y-r*Math.sin(a)];
  function axes(c,x,y,rx,ry){arrow(c,[x-rx,y],[x+rx,y],rgba(M,.53),.8,4);arrow(c,[x,y+ry],[x,y-ry],rgba(M,.53),.8,4);}
  function makeBackdrop(){
    const sheet=document.createElement('canvas');sheet.width=W*2;sheet.height=H*2;
    const c=sheet.getContext('2d');c.scale(2,2);
    const grad=c.createLinearGradient(0,0,W,H), tones=['#392a21','#30251f','#241c19'];
    tones.forEach((v,i)=>grad.addColorStop(i*.5,v));c.fillStyle=grad;c.fillRect(0,0,W,H);
    const candle=c.createRadialGradient(64,23,5,84,38,199);
    candle.addColorStop(0,'rgba(215,160,91,.12)');candle.addColorStop(1,'rgba(215,160,91,0)');
    c.fillStyle=candle;c.fillRect(0,0,W,H);
    for(let i=0;i<2200;i++){
      const x=fract(Math.sin(i*17.73+1.3)*6536)*W,y=fract(Math.sin(i*82.23+.6)*4901)*H;
      const len=.4+2.7*fract(Math.sin(i*21.05+9)*7465);
      path(c,[[x,y],[x+len,y+(i%3-1)*.52]],i%2?'rgba(234,197,137,.065)':'rgba(9,6,6,.10)',.6);
    }
    c.save();c.strokeStyle='rgba(218,182,124,.17)';c.lineWidth=.6;
    for(const [x,y,r,a,b] of [[-12,31,96,-.8,1.2],[11,4,125,.55,1.30],[319,136,68,2.1,5.1]]){
      c.beginPath();c.arc(x,y,r,a,b);c.stroke();
    }
    c.restore();
    for(const [x,y,sx,sy] of [[7,7,1,1],[W-7,7,-1,1],[7,H-7,1,-1],[W-7,H-7,-1,-1]]){
      path(c,[[x+13*sx,y],[x,y],[x,y+13*sy]],rgba(G,.68),.85);
      path(c,[[x+7*sx,y+2.5*sy],[x+2.5*sx,y+2.5*sy],[x+2.5*sx,y+7*sy]],rgba(B,.52),.65);
      circle(c,x+4.4*sx,y+4.4*sy,.63,null,rgba(G,.62));
    }
    return sheet;
  }
  const backdrop=makeBackdrop();
  function bg(c){c.drawImage(backdrop,0,0,W,H);}
  // Project the saddle, its path and its tangent plane using one orthographic camera.
  function makeSculpture(){
    const z=(u,v)=>.35*u*u-.40*v*v+.23*u*v;
    const theta=37*Math.PI/180,ct=Math.cos(theta),st=Math.sin(theta);
    const tilt=.75,cp=Math.cos(tilt),sp=Math.sin(tilt),R=1.38;
    const normAngle=-50*Math.PI/180,sideLight=Math.sin(normAngle)*.88,frontLight=.24+.08*Math.cos(normAngle);
    const light=[sideLight*ct+frontLight*st,-sideLight*st+frontLight*ct,.83],lightLen=Math.hypot(...light);
    function raw(u,v,h){return [ct*u-st*v,sp*(st*u+ct*v)-cp*h];}
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    for(let i=0;i<=28;i++)for(let j=0;j<=28;j++){
      const u=mix(-R,R,i/28),v=mix(-R,R,j/28),[x,y]=raw(u,v,z(u,v));
      minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
    }
    const scale=Math.min(286/(maxX-minX),136/(maxY-minY)),midX=(minX+maxX)/2,midY=(minY+maxY)/2;
    function project(u,v,h){const [x,y]=raw(u,v,h);return [165+(x-midX)*scale,80+(y-midY)*scale];}
    const depth=(u,v,h)=>cp*(st*u+ct*v)+sp*h;
    const p=(u,v)=>project(u,v,z(u,v));
    const stone=(u,v)=>{const a=-.70*u-.23*v,b=.80*v-.23*u;
      const illumination=(a*light[0]+b*light[1]+light[2])/(Math.hypot(a,b,1)*lightLen);
      return Math.max(.045,Math.min(.99,.16+.83*Math.max(0,illumination)));
    };
    const tint=(a,b,q)=>'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],q))).join(',')+')';
    const cells=[],n=32;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const u=-R+2*R*i/n,v=-R+2*R*j/n,s=2*R/n;
      const q=stone(u+s/2,v+s/2);
      const grain=.016*Math.sin(u*8+3*Math.sin(v*4))+.012*Math.sin(u*19-v*7);
      const fill=tint([43,43,47],[96,110,111],q+grain);
      const ps=[p(u,v),p(u+s,v),p(u+s,v+s),p(u,v+s)];
      const lines=[];
      if(i%4===0)lines.push([ps[0],ps[3]]);if(j%4===0)lines.push([ps[0],ps[1]]);
      const hatch=q<.72&&(i+j)%2===0?[ps[3],ps[1]]:null;
      cells.push({depth:depth(u+s/2,v+s/2,z(u+s/2,v+s/2)),ps,fill,lines,hatch});
    }
    for(let i=0;i<n;i++){
      const a=mix(-R,R,i/n),b=mix(-R,R,(i+1)/n);
      for(const [u1,v1,u2,v2] of [[a,-R,b,-R],[a,R,b,R],[-R,a,-R,b],[R,a,R,b]]){
        const thickness=.047,h1=z(u1,v1),h2=z(u2,v2);
        const ps=[p(u1,v1),p(u2,v2),project(u2,v2,h2-thickness),project(u1,v1,h1-thickness)];
        cells.push({depth:depth((u1+u2)/2,(v1+v2)/2,(h1+h2-thickness)/2),ps,fill:'#a79371',lines:[]});
      }
    }
    const plate=document.createElement('canvas');plate.width=3*W;plate.height=3*H;
    const dc=plate.getContext('2d');dc.scale(3,3);dc.lineJoin='round';
    cells.sort((a,b)=>a.depth-b.depth);
    for(const cell of cells){
      path(dc,cell.ps,cell.fill,.43,cell.fill,true);
      for(const line of cell.lines)path(dc,line,'rgba(235,222,184,.79)',.65);
      if(cell.hatch)path(dc,cell.hatch,'rgba(199,195,169,.48)',.41);
    }
    return {plate,z,p,project};
  }
  function surface(c,t){
    if(!cachedSculpture)cachedSculpture=makeSculpture();
    const {plate,z,p,project}=cachedSculpture;
    c.drawImage(plate,0,0,W,H);
    if(construction===0)return;
    const curve=s=>[-.34+.58*Math.cos(s),.11+.4*Math.sin(s)];
    const trail=sample(s=>p(...curve(s)),0,TAU,110);
    path(c,trail,'#4e392d',2.75);
    path(c,trail,B,1.35);
    const a=TAU*(.37+t/12),[u,v]=curve(a),h=z(u,v);
    if(construction===1){glow(c,...p(u,v),2.65,B);return;}
    const plane=(du,dv)=>project(u+du,v+dv,h+(.70*u+.23*v)*du+(-.8*v+.23*u)*dv);
    const r=.51,vertices=[plane(-r,-r),plane(r,-r),plane(r,r),plane(-r,r)];
    const enamel=c.createLinearGradient(...vertices[0],...vertices[2]);
    enamel.addColorStop(0,'rgba(100,61,23,.88)');
    enamel.addColorStop(.42,'rgba(212,152,69,.81)');
    enamel.addColorStop(1,'rgba(119,75,31,.85)');
    c.save();c.shadowColor='#f7b755';c.shadowBlur=5.5;
    path(c,vertices,'#f7d184',1.25,enamel,true);
    c.restore();
    for(const k of [-.255,0,.255]){
      const rule=rgba('#f9d99c',k===0?.83:.55);
      path(c,[plane(-r,k),plane(r,k)],rule,.65);
      path(c,[plane(k,-r),plane(k,r)],rule,.65);
    }
    const vectorColour='#fff0c8';
    const tip=plane(-.43*Math.sin(a),.29*Math.cos(a));
    arrow(c,p(u,v),tip,'#52381d',3.35,4.2);
    arrow(c,p(u,v),tip,vectorColour,1.75,4.2);
    circle(c,...p(u,v),2.3,vectorColour,ink.light,.85);
    path(c,[plane(r,-r),[252,29],[314,29]],rgba(G,.82),.75);
    c.fillStyle='#33271f';c.fillRect(251,10,64,15);
    text(c,312,17.5,'tangent plane',G,10,'right',true);
  }
  const stagesOfFigure=[
    'A curved surface can be described by two local coordinates. The ruled lines follow those coordinates.',
    'The marked point follows a path on the curved surface.',
    'The gold plane touches the surface at the marked point. The path’s instantaneous velocity lies in this plane.'
  ];
  add('differential',stagesOfFigure[2],surface);

  add('counting','A quarter turn rearranges the same twelve counters from three rows of four to four rows of three.',(c,t)=>{
    const turn=Math.min(1,Math.max(0,2*wave(t/9)-.5));
    const angle=turn*Math.PI/2, step=22;
    for(let row=0;row<3;row++){
      for(let col=0;col<4;col++){
        const x=(col-1.5)*step,y=(row-1)*step,colour=[A,G,B][row];
        const cx=91+x*Math.cos(angle)-y*Math.sin(angle);
        const cy=82+x*Math.sin(angle)+y*Math.cos(angle);
        circle(c,cx,cy,7.3,colour,rgba(colour,.45),1.4);
      }
    }
    text(c,172,57,'3 rows of 4',turn===0?G:M,16);
    text(c,172,80,'4 rows of 3',turn===1?G:M,16);
    text(c,172,113,'12 counters',ink.letters,20);
  });
  add('measurement','Four copies of the small rectangle fit inside the one with doubled side lengths.',(c,t)=>{
    const highlighted=Math.floor(fract(t/8)*4);
    const grid=(x,y,cols,rows,large)=>{
      const step=18;
      for(let row=0;row<rows;row++){
        for(let col=0;col<cols;col++){
          const block=Math.floor(col/3)+2*Math.floor(row/2);
          const opacity=(!large||block===highlighted) ? .48 : .12;
          c.fillStyle=rgba(G,opacity);
          c.fillRect(x+step*col,y+step*row,step,step);
          c.strokeStyle=rgba(M,.53);c.lineWidth=.65;c.strokeRect(x+step*col,y+step*row,step,step);
        }
      }
      c.strokeStyle=G;c.lineWidth=1.5;c.strokeRect(x,y,cols*step,rows*step);
      text(c,x+cols*step/2,y-13,String(cols),G,14,'center');
      text(c,x-11,y+rows*step/2,String(rows),G,14,'center');
    };
    grid(47,64,3,2,false);grid(178,46,6,4,true);
    arrow(c,[120,82],[150,82],M,1.3);
    text(c,74,139,'6 square units',ink.letters,13,'center');
    text(c,232,139,'24 square units',ink.letters,13,'center');
  });
  add('ratios','As the batch grows, each part of concentrate still pairs with three parts of water.',(c,t)=>{
    const batches=1+Math.floor(fract(t/9)*3);
    const amounts=[['Concentrate',batches,G],['Water',3*batches,A]];
    amounts.forEach(([label,parts,colour],row)=>{
      const y=42+row*41;
      text(c,20,y+10,label,ink.letters,14);
      for(let i=0;i<parts;i++){
        c.fillStyle=rgba(colour,.35);c.fillRect(108+i*19,y,17,20);
        c.strokeStyle=colour;c.lineWidth=1;c.strokeRect(108+i*19,y,17,20);
      }
      text(c,113+parts*19,y+10,String(parts),colour,15);
    });
    const concentrate=batches===1?'1 part':batches+' parts';
    text(c,165,137,concentrate+' concentrate in '+(4*batches)+' parts total',G,15,'center');
  });
  add('equations','The lines meet at (6, 16), where both fares cost 16 for a distance of 6.',(c,t)=>{
    const distance=Math.round(10*wave(t/12+.28));
    const first=x=>4+2*x,second=x=>10+x;
    const point=(x,y)=>[38+15*x,126-4*y];
    arrow(c,point(0,0),point(10.7,0),M,1);arrow(c,point(0,0),point(0,25),M,1);
    text(c,36,16,'Fare',M,11,'center');text(c,116,148,'Distance',M,11,'center');
    for(const y of [10,20]){
      path(c,[point(0,y),point(10,y)],rgba(M,.23),.7);
      text(c,30,point(0,y)[1],String(y),M,10,'right');
    }
    for(const x of [0,6,10])text(c,point(x,0)[0],136,String(x),M,10,'center');
    path(c,[point(0,first(0)),point(10,first(10))],A,1.8);
    path(c,[point(0,second(0)),point(10,second(10))],B,1.8);
    const a=point(distance,first(distance)),b=point(distance,second(distance));
    path(c,[point(distance,0),[a[0],Math.min(a[1],b[1])]],rgba(G,.66),1);
    glow(c,...a,2.8,A);glow(c,...b,2.8,B);
    if(distance===6)circle(c,...a,6,G,null,1);
    text(c,213,50,'x = '+distance,G,17);
    text(c,213,77,'4 + 2x = '+first(distance),A,15);
    text(c,213,99,'10 + x = '+second(distance),B,15);
  });
  add('functions','The marked point on the circle stays level with the point tracing the sine curve.',(c,t)=>{
    const angle=TAU*fract(t/10+.125),radius=40;
    const wheel=polar(64,78,radius,angle);
    const graph=a=>[133+157*a/TAU,78-radius*Math.sin(a)];
    axes(c,64,78,46,47);circle(c,64,78,radius,rgba(A,.78),null,1.5);
    path(c,[[64,78],wheel],A,1.7);
    arrow(c,[128,78],[304,78],M,.9);arrow(c,[133,125],[133,29],M,.9);
    path(c,sample(graph,0,TAU),rgba(A,.36),1.2);
    path(c,sample(graph,0,angle),A,2);
    c.save();c.setLineDash([2,4]);path(c,[wheel,graph(angle)],rgba(G,.7),.9);c.restore();
    glow(c,...wheel,2.8,G);glow(c,...graph(angle),2.8,G);
    text(c,64,140,'Unit circle',ink.letters,13,'center');
    text(c,133,140,'0',M,11,'center');text(c,211.5,140,'½ turn',M,11,'center');text(c,290,140,'1 turn',M,11,'center');
    text(c,211,19,'Height',ink.letters,13,'center');
  });
  add('data-chance','When the strips have equal widths, the gold section shows which route had the higher proportion of delays.',(c,t)=>{
    const stretch=Math.min(1,Math.max(0,2*wave(t/9)-.5));
    const routes=[['A',3,10],['B',4,20]];
    routes.forEach(([name,delayed,total],row)=>{
      const x=88,y=38+row*66,step=mix(10,200/total,stretch);
      text(c,22,y+9,'Route '+name,ink.letters,14);
      for(let i=0;i<total;i++){
        c.fillStyle=i<delayed?rgba(G,.76):rgba(A,.24);c.fillRect(x+i*step,y,step,18);
        c.strokeStyle=i<delayed?G:A;c.lineWidth=.7;c.strokeRect(x+i*step,y,step,18);
      }
      text(c,x,y+34,delayed+' of '+total+' delayed ('+(100*delayed/total)+'%)',M,13);
    });
  });

  add('proofs','Each new square needs one more L-shaped border, made of the next odd number of tiles.',(c,t)=>{
    const n=1+Math.floor(fract(t/9+.40)*5), step=21,x0=45,y0=133;
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      const k=Math.max(i,j)+1,col=[A,Q,B,P,G][k-1];
      c.fillStyle=rgba(col,k===n?.8:k<n?.35:.04);c.fillRect(x0+i*step,y0-(j+1)*step,step-1.6,step-1.6);
      c.strokeStyle=rgba(col,k<=n?.67:.14);c.lineWidth=.55;c.strokeRect(x0+i*step,y0-(j+1)*step,step-1.6,step-1.6);
    }
    text(c,230,62,(2*n-1)+' new tiles',[A,Q,B,P,G][n-1],17,'center',true);
    text(c,230,95,(n-1)+'² + '+(2*n-1)+' = '+n+'²',ink.letters,18,'center',true);
  });
  add('calculus','The moving tangent line shows the slope of the curve at the point of contact.',(c,t)=>{
    const f=x=>.62*Math.sin(1.5*x)+.13*x*x-.25,df=x=>.93*Math.cos(1.5*x)+.26*x;
    const proj=(x,y)=>[164+56*x,99-43*y];axes(c,164,99,141,59);
    path(c,sample(x=>proj(x,f(x)),-2.36,2.4),A,2);
    const x=mix(-1.97,1.94,wave(t/8+.15));path(c,[proj(x-.85,f(x)-.85*df(x)),proj(x+.85,f(x)+.85*df(x))],G,1.7);
    glow(c,...proj(x,f(x)),3,G);text(c,25,24,'slope = '+df(x).toFixed(2),G,12);
  });
  add('linear','A shear carries every grid square into a parallelogram and keeps parallel lines parallel.',(c,t)=>{
    const shear=.95*Math.sin(.53*t+.6),p=(x,y)=>[164+25*(x+shear*y),85-25*y];
    for(let i=-3;i<=3;i++)path(c,[p(i,-2.25),p(i,2.25)],rgba(A,.32),.8);
    for(let j=-2;j<=2;j++)path(c,[p(-3,j),p(3,j)],rgba(B,.48),.8);
    path(c,[p(0,0),p(1,0),p(1,1),p(0,1)],A,1,rgba(A,.26),true);
    arrow(c,p(0,0),p(1,0),G,2.5);arrow(c,p(0,0),p(0,1),A,2.5);glow(c,...p(0,0),2.4);
    text(c,20,20,'(x, y) ↦ (x + ky, y)',M,13,'left',true);text(c,310,143,'k = '+shear.toFixed(2),A,11,'right');
  });
  add('number','Adding three modulo seven visits every residue before returning to zero.',(c,t)=>{
    const p=i=>polar(165,82,55,Math.PI/2-i*TAU/7),f=fract(t/9+.31)*7,k=Math.floor(f),walk=i=>(i*3)%7;
    circle(c,165,82,55,rgba(Q,.38));for(let i=0;i<7;i++)path(c,[p(walk(i)),p(walk(i+1))],i<k?rgba(A,.7):rgba(A,.19),1.3);
    for(let i=0;i<7;i++){const [x,y]=p(i),z=polar(165,82,70,Math.PI/2-i*TAU/7);circle(c,x,y,3,null,A);text(c,...z,String(i),M,11,'center');}
    const a=p(walk(k)),b=p(walk(k+1));glow(c,mix(a[0],b[0],f-k),mix(a[1],b[1],f-k),3.7,G);
    text(c,26,34,'+3',G,19,'left',true);text(c,26,54,'mod 7',M,11);
  });
  add('discrete','Two neighbouring counts add to the entry beneath them in Pascal’s triangle.',(c,t)=>{
    const rows=[[1]];for(let i=1;i<=5;i++){const a=rows[i-1];rows.push(Array.from({length:i+1},(_,j)=>(a[j-1]||0)+(a[j]||0)));}
    const r=2+Math.floor(fract(t/9+.3)*4),j=1+Math.floor(fract(t/3.5)*Math.max(1,r-1)),p=(i,k)=>[165+35*(k-i/2),22+i*23];
    for(let i=1;i<6;i++)for(let k=0;k<=i;k++)for(const parent of [k-1,k])if(parent>=0&&parent<i)path(c,[p(i-1,parent),p(i,k)],i===r&&k===j?G:rgba(B,.2),i===r&&k===j?1.3:.7);
    rows.forEach((v,i)=>v.forEach((num,k)=>{const a=p(i,k),active=(i===r&&k===j)||(i===r-1&&(k===j||k===j-1));circle(c,...a,9.3,active?G:rgba(A,.35),ink.ground,.8);text(c,...a,String(num),active?G:ink.letters,10,'center');}));
  });
  add('algebra','Three successive one-third turns carry a marked equilateral triangle back to its starting position.',(c,t)=>{
    const phase=fract(t/9)*3,k=Math.floor(phase),a=(k+wave(Math.min(1,(phase-k)*1.6)/2))*TAU/3;
    const vertices=b=>Array.from({length:3},(_,j)=>polar(165,85,56,Math.PI/2+j*TAU/3+b));
    circle(c,165,85,56,rgba(B,.35));path(c,vertices(0),rgba(B,.7),1,null,true);
    path(c,vertices(a),A,1.9,rgba(A,.13),true);vertices(a).forEach((p,i)=>glow(c,...p,i===0?3.9:2.1,i===0?G:A));
    text(c,25,29,'r³ = e',G,18,'left',true);
  });
  add('real','Beyond a sufficiently large index, every point of the sequence 1/n stays inside the chosen error band.',(c,t)=>{
    const eps=.1+.20*wave(t/8+.2),px=n=>27+15*n,py=y=>126-96*y;
    c.fillStyle=rgba(A,.16);c.fillRect(23,py(eps),278,py(0)-py(eps));path(c,[[23,py(eps)],[301,py(eps)]],A,1);
    axes(c,31,126,0,52);arrow(c,[22,126],[304,126],M,.9);for(let n=1;n<=18;n++)circle(c,px(n),py(1/n),2.7,null,1/n<eps?A:B);
    text(c,298,py(eps)-9,'ε = '+eps.toFixed(2),A,11,'right');text(c,26,23,'aₙ = 1/n',B,16,'left',true);
  });
  add('multi','The gradient points uphill, perpendicular to the contour of constant height.',(c,t)=>{
    const p=(x,y)=>[167+48*x,81-48*y],a=.5*t+.3;
    for(let i=1;i<=6;i++){const r=.18+i*.22;path(c,sample(th=>p(1.55*r*Math.cos(th),.8*r*Math.sin(th)),0,TAU,100),i===4?A:rgba(Q,.35),i===4?1.7:.8);}
    const r=1.06,x=1.55*r*Math.cos(a),y=.8*r*Math.sin(a),v=[x/(1.55*1.55),y/(.8*.8)],len=Math.hypot(...v);
    glow(c,...p(x,y),2.7,G);arrow(c,p(x,y),p(x+.59*v[0]/len,y+.59*v[1]/len),G,1.9);
    text(c,22,22,'∇f',G,19,'left',true);
  });
  add('graphs','A breadth-first search reaches vertices in layers of increasing distance from its starting point.',(c,t)=>{
    const nodes=[[40,84],[97,42],[95,128],[159,24],[158,79],[162,138],[223,52],[228,110],[289,83]];
    const edges=[[0,1],[0,2],[1,3],[1,4],[2,4],[2,5],[3,6],[4,6],[4,7],[5,7],[6,8],[7,8]],dist=[0,1,1,2,2,2,3,3,4],u=fract(t/7+.48)*5;
    for(const [a,b] of edges){path(c,[nodes[a],nodes[b]],dist[b]<=u?rgba(A,.85):rgba(B,.32),1.7);if(dist[a]<=u&&dist[b]>u){const f=u-dist[a];glow(c,mix(nodes[a][0],nodes[b][0],f),mix(nodes[a][1],nodes[b][1],f),2.2,G);}}
    nodes.forEach((p,i)=>{circle(c,...p,5.4,dist[i]<=u?A:B,dist[i]<=u?ink.form:ink.ground);if(dist[i]===Math.floor(u))circle(c,...p,8.5,G);});
  });
  add('rings','Doubling permutes the residues modulo seven, so multiplication by two can be undone.',(c,t)=>{
    const k=Math.floor(fract(t/7+.26)*7),p=(side,i)=>[side?216:111,23+i*19];
    for(let i=0;i<7;i++){const a=p(0,i),b=p(1,2*i%7);path(c,[a,b],i===k?G:rgba(A,.35),i===k?2:.8);circle(c,...a,2.7,null,i===k?G:A);circle(c,...b,2.7,null,i===k?G:B);text(c,a[0]-13,a[1],String(i),M,11,'right');text(c,b[0]+13,b[1],String(2*i%7),M,11);}
    text(c,33,66,'×2',G,22,'left',true);text(c,32,89,'mod 7',M,11);
  });
  add('topology','A loop can change shape continuously while keeping its single connected piece.',(c,t)=>{
    const f=wave(t/9+.22),p=a=>{const r=49*(1+f*(.27*Math.cos(3*a)+.11*Math.sin(2*a)));return [165+(1+.52*f)*r*Math.cos(a),80-r*Math.sin(a)];};
    circle(c,165,80,49,rgba(B,.4),null,.8);path(c,sample(p,0,TAU,140),A,2,rgba(A,.11),true);
    [0,1,2,3].forEach(i=>glow(c,...p(.65+i*TAU/4),2.5,i===0?G:B));text(c,24,24,'S¹',G,18,'left',true);
  });
  add('complex','Squaring a number on the unit circle doubles its angle.',(c,t)=>{
    const a=.48*t+.55;[89,238].forEach((x,i)=>{axes(c,x,82,56,54);circle(c,x,82,43,rgba(M,.52));const angle=(i?2:1)*a,p=polar(x,82,43,angle);path(c,sample(v=>polar(x,82,14,v),0,angle%TAU,45),i?G:A,1.5);arrow(c,[x,82],p,i?G:A,1.8);glow(c,...p,2.7,i?G:A);text(c,x,144,i?'z²':'z',i?G:A,17,'center',true);});arrow(c,[147,80],[179,80],M,1.1);
  });
  add('measure','Rounding a curve’s height down to finer steps gives simple functions that approach it from below.',(c,t)=>{
    const n=[2,4,8,16][Math.floor(fract(t/10+.25)*4)],p=(x,y)=>[35+259*x,127-88*y],f=x=>.12+.85*Math.sin(Math.PI*x);
    const steps=sample(x=>p(x,Math.floor(f(x)*n)/n),0,1,500);
    path(c,[p(0,0),...steps,p(1,0)],rgba(B,.87),1.35,rgba(B,.22),true);path(c,sample(x=>p(x,f(x)),0,1),A,1.8);path(c,[p(0,0),p(1,0)],M,.8);text(c,26,22,'step height  1/'+n,G,12);
  });
  add('several','Magnifying a small neighbourhood makes a differentiable map look increasingly like its linear part.',(c,t)=>{
    const scale=.12+.88*wave(t/11+.22),p=(u,v,curve)=>[164+44*(u+.3*v),84-29*(v+.16*u+(curve?.37*scale*u*u:0))];
    for(let i=-2;i<=2;i++){path(c,[p(i,-1.7,0),p(i,1.7,0)],rgba(B,.45),.8);path(c,sample(v=>p(i,v,1),-1.7,1.7),rgba(A,.60),1);}
    for(let j=-2;j<=2;j++){path(c,[p(-2,j,0),p(2,j,0)],rgba(B,.55),.9);path(c,sample(u=>p(u,j,1),-2,2),A,1.4);}
    glow(c,...p(0,0,1),2.7,G);text(c,23,20,'map',A,11);text(c,56,20,'linear part',B,11);
  });
  add('probability','The shaded area under a probability density is the chance of a value falling below the moving threshold.',(c,t)=>{
    const p=(x,y)=>[164+36*x,132-235*y],f=x=>Math.exp(-x*x/2)/Math.sqrt(TAU),a=mix(-1.55,1.55,wave(t/9+.24));path(c,[p(-4,0),...sample(x=>p(x,f(x)),-4,a),p(a,0)],null,1,rgba(A,.30),true);
    path(c,sample(x=>p(x,f(x)),-4,4),A,2);path(c,[p(-4,0),p(4,0)],M,.7);path(c,[p(a,0),p(a,f(a))],G,1.2);glow(c,...p(a,f(a)),2.6,G);text(c,30,22,'P(X ≤ a)',G,16,'left',true);
  });
  add('galois','Complex conjugation fixes the real roots of x⁴ − 1 and exchanges its two imaginary roots.',(c,t)=>{
    const x=164,y=81,r=52;axes(c,x,y,103,63);circle(c,x,y,r,rgba(B,.48));
    const f=Math.tanh(2.4*Math.cos(t*.75)) / Math.tanh(2.4);
    path(c,[[x,y-r],[x,y+r]],rgba(A,.4),1.2);
    [[r,0,'1'],[-r,0,'−1'],[0,-r,'i'],[0,r,'−i']].forEach(([dx,dy,s])=>{circle(c,x+dx,y+dy,4.2,rgba(M,.8));text(c,x+dx+10,y+dy-4,s,M,13);});
    glow(c,x+r,y,2.4,B);glow(c,x-r,y,2.4,B);glow(c,x,y-r*f,3.8,A);glow(c,x,y+r*f,3.4,G);
    text(c,23,22,'z ↦ z̄',G,17,'left',true);
  });
  add('algnumber','Multiplication by 1 + i rotates the Gaussian integer lattice by 45° and scales lengths by √2.',(c,t)=>{
    const q=wave(t/8+.15),o=[165,84],p=(x,y)=>[o[0]+x*17,o[1]-y*17],a=Math.PI/4*q,s=Math.pow(2,q/2);
    axes(c,...o,120,67);
    for(let i=-6;i<=6;i++)for(let j=-3;j<=3;j++)circle(c,...p(i,j),1,null,rgba(M,.55));
    const rot=(x,y)=>p(s*(x*Math.cos(a)-y*Math.sin(a)),s*(x*Math.sin(a)+y*Math.cos(a)));
    for(let i=-2;i<=2;i++){path(c,[rot(i,-2),rot(i,2)],rgba(A,.55),.9);path(c,[rot(-2,i),rot(2,i)],rgba(A,.55),.9);}
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)circle(c,...rot(i,j),2,null,A);
    arrow(c,o,rot(2,0),G,1.9);glow(c,...rot(2,0),2.6,G);text(c,22,22,'ℤ[i]',G,18,'left',true);
  });
  add('algtop','A loop winding around a missing point cannot contract to a point without crossing the hole.',(c,t)=>{
    const q=wave(t/8+.16),p=a=>{const r=(43-18*q)*(1+.18*Math.cos(3*a+.3)*(1-q));return [165+(1.75-.38*q)*r*Math.cos(a),83+r*Math.sin(a)];};
    path(c,sample(p,0,TAU,120),B,2,rgba(B,.09),true);
    for(const k of [.1,.45,.8]){const a=k*TAU;arrow(c,p(a),p(a+.15),A,1.6,4);}
    circle(c,165,83,4.9,G,ink.ground,1.3);text(c,165,147,'punctured plane',M,11,'center');
  });
  add('functional','The positive and negative signed areas of sin(x)cos(x) cancel, making the two functions orthogonal.',(c,t)=>{
    const p=(x,y)=>[28+x/TAU*274,86-43*y],f=x=>Math.sin(x)*Math.cos(x);
    for(let k=0;k<4;k++){const a=k*Math.PI/2,b=a+Math.PI/2;path(c,[p(a,0),...sample(x=>p(x,f(x)),a,b,28),p(b,0)],null,1,rgba(k%2===0?A:B,.38),true);}
    path(c,sample(x=>p(x,Math.sin(x)),0,TAU,120),rgba(A,.61),1.1);path(c,sample(x=>p(x,Math.cos(x)),0,TAU,120),rgba(B,.75),1.1);
    path(c,[p(0,0),p(TAU,0)],M,.8);path(c,sample(x=>p(x,f(x)),0,TAU,120),G,1.7);const a=fract(t/8+.18)*TAU;glow(c,...p(a,f(a)),2.4,G);
    text(c,165,144,'⟨sin, cos⟩ = 0',G,15,'center',true);
  });
  add('random','A random variable turns interval lengths in a uniform sample space into the probabilities of its three outcomes.',(c,t)=>{
    const cuts=[0,.22,.61,1],colors=[A,B,G],x=u=>33+264*u;
    for(let k=0;k<3;k++){
      const a=cuts[k],b=cuts[k+1],m=(a+b)/2,y=116-83*(b-a),col=colors[k];
      path(c,[[x(a),40],[x(b),40]],col,6);path(c,[[x(a),46],[x(m),y],[x(b),46]],null,1,rgba(col,.10),true);
      c.fillStyle=rgba(col,.5);c.fillRect(x(m)-9,y,18,124-y);path(c,[[x(m)-9,y],[x(m)+9,y]],col,1.4);text(c,x(m),139,String(k),M,11,'center');
    }
    const u=fract(t/8+.31),k=u<cuts[1]?0:u<cuts[2]?1:2;glow(c,x(u),40,3.1,colors[k]);text(c,25,18,'uniform sample space',M,10);text(c,298,140,'X',G,14,'right',true);
  });
  add('commutative','Adding y to the ideal generated by x shrinks its common zero set from a line to the origin.',(c,t)=>{
    axes(c,165,84,119,60);
    for(let i=-4;i<=4;i++)path(c,[[165+i*23,29],[165+i*23,139]],rgba(M,.13),.8);
    for(let j=-2;j<=2;j++)path(c,[[53,84+j*22],[277,84+j*22]],rgba(M,.13),.8);
    path(c,[[165,29],[165,139]],A,2.4);const q=wave(t/6+.19);
    path(c,[[55,84],[275,84]],rgba(B,.15+.8*q),1.8);glow(c,165,84,2.5+2*q,G);text(c,184,30,'x = 0',A,12);text(c,273,100,'y = 0',B,12,'right');text(c,24,24,'(x) ⊂ (x, y)',G,16,'left',true);
  });
  add('representation','The same quarter-turn acts as a symmetry of a square and as the linear map (x, y) ↦ (−y, x).',(c,t)=>{
    const q=fract(t/8+.12)*4,i=Math.floor(q),phase=q-i,a=(i+(1-Math.cos(Math.PI*Math.min(1,phase*1.6)))/2)*Math.PI/2;
    const x=154,y=83,r=51,sq=b=>Array.from({length:4},(_,j)=>polar(x,y,r,b+Math.PI/4+j*TAU/4));
    axes(c,x,y,109,66);path(c,sq(0),rgba(B,.52),1,null,true);path(c,sq(a),A,1.6,rgba(A,.12),true);
    const v=sq(a)[0];arrow(c,[x,y],v,G,2);glow(c,...v,2.6,G);text(c,250,57,'0     −1',B,14,'center');text(c,250,81,'1       0',B,14,'center');
    path(c,[[227,43],[221,43],[221,93],[227,93]],M,1);path(c,[[274,43],[280,43],[280,93],[274,93]],M,1);
  });
  add('fourier','Adding odd sine harmonics builds a square wave, one frequency at a time.',(c,t)=>{
    const n=1+Math.floor(fract(t/9+.31)*8),p=(x,y)=>[26+278*x/TAU,83-35*y],f=x=>{let v=0;for(let j=0;j<n;j++){const h=2*j+1;v+=Math.sin(h*x)/h;}return 4*v/Math.PI;};
    path(c,[p(0,1),p(Math.PI,1),p(Math.PI,-1),p(TAU,-1)],rgba(B,.65),1.05);path(c,[p(0,0),p(TAU,0)],rgba(M,.5),.8);
    path(c,sample(x=>p(x,f(x)),0,TAU,300),A,2);text(c,25,22,n+(n===1?' harmonic':' harmonics'),G,12);text(c,300,142,'sin x + ⅓ sin 3x + …',M,12,'right',true);
  });
  add('alggeom','The real solutions of y² = x³ − x trace two separate pieces of one algebraic curve.',(c,t)=>{
    const p=(x,y)=>[140+56*x,84-33*y],f=x=>Math.sqrt(Math.max(0,x*x*x-x));
    axes(c,140,84,116,67);
    for(const [a,b] of [[-1,0],[1,1.84]])for(const sign of [-1,1])path(c,sample(x=>p(x,sign*f(x)),a,b,130),A,1.8);
    const x=-.5+.48*Math.sin(t*.78);path(c,[p(x,-f(x)),p(x,f(x))],rgba(G,.6),1);glow(c,...p(x,f(x)),2.7,G);glow(c,...p(x,-f(x)),2.7,G);
    text(c,24,23,'y² = x³ − x',B,17,'left',true);
  });
  add('riemannian','On a round sphere, the shorter great-circle arc gives the shortest path between two non-antipodal points.',(c,t)=>{
    const cx=164,cy=82,r=63,tilt=.43;
    const proj=([x,y,z])=>[cx+r*x,cy-r*(z*Math.cos(tilt)-y*Math.sin(tilt)),y*Math.cos(tilt)+z*Math.sin(tilt)];
    const sph=(a,b)=>[Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a),Math.sin(b)];
    const grad=c.createRadialGradient(cx-22,cy-27,3,cx,cy,r*1.18);
    grad.addColorStop(0,'#6c7776');grad.addColorStop(.64,'#495559');grad.addColorStop(1,'#302f30');circle(c,cx,cy,r,rgba(G,.8),grad,1);
    const lines=rgba('#e6d9ba',.67);
    function front(fn){let chunk=[];for(let j=0;j<=130;j++){const p=proj(fn(j/130));if(p[2]>=0)chunk.push(p.slice(0,2));else if(chunk.length){path(c,chunk,lines,.72);chunk=[];}}path(c,chunk,lines,.72);}
    for(let j=-3;j<=3;j++)front(s=>sph(TAU*s,j*Math.PI/8));
    for(let j=0;j<12;j++)front(s=>sph(j*TAU/12,-Math.PI/2+Math.PI*s));
    const u=sph(2.50,.38),v=sph(.50,.07),angle=Math.acos(u.reduce((s,n,i)=>s+n*v[i],0));
    const arc=s=>proj(u.map((n,i)=>(Math.sin((1-s)*angle)*n+Math.sin(s*angle)*v[i])/Math.sin(angle))).slice(0,2);
    path(c,sample(arc,0,1),B,2);circle(c,...arc(0),2.2,null,B);circle(c,...arc(1),2.2,null,B);
    const moving=arc(wave(t/8+.22));circle(c,...moving,4,B,'#efd288',1.25);
  });
  add('difftop','At a critical level, two separate loops touch and reconnect into a single loop.',(c,t)=>{
    const p=(x,y)=>[165+60*x,81-36*y];
    function levels(h,col,w){const a=Math.sqrt(Math.max(0,1-Math.sqrt(h))),b=Math.sqrt(1+Math.sqrt(h));
      const intervals=a>0?[[-b,-a],[a,b]]:[[-b,b]];
      for(const [lo,hi] of intervals){const points=sample(q=>{const x=mix(lo,hi,(1-Math.cos(q*Math.PI))/2);return [x,Math.sqrt(Math.max(0,h-(x*x-1)**2))];},0,1,80);
        path(c,[...points.map(([x,y])=>p(x,y)),...points.slice().reverse().map(([x,y])=>p(x,-y))],col,w,null,true);}
    }
    [.22,.52,.82,1,1.23,1.62].forEach(h=>levels(h,rgba(B,.26),.8));const h=.25+1.35*wave(t/9+.14);levels(h,A,2.2);glow(c,165,81,1.9,G);
    text(c,24,23,'level = '+h.toFixed(2),G,12);text(c,303,145,'critical level 1',M,11,'right');
  });
  add('liegroups','An infinitesimal rotation gives a tangent arrow at every point of the circle.',(c,t)=>{
    const cx=163,cy=82,r=51,a=.55*t+.7,p=b=>polar(cx,cy,r,b);
    circle(c,cx,cy,r,rgba(A,.8),rgba(A,.05),1.3);
    for(let i=0;i<12;i++){const b=i*TAU/12,s=p(b);arrow(c,s,[s[0]-10*Math.sin(b),s[1]-10*Math.cos(b)],rgba(B,.64),1,3);}
    const q=p(a);path(c,[[cx,cy],q],A,1.5);arrow(c,q,[q[0]-34*Math.sin(a),q[1]-34*Math.cos(a)],G,2,6);glow(c,...q,3.1,G);
    text(c,21,24,'SO(2)',B,17,'left',true);
  });
  add('homology','The inner loop is a cycle, but no collection of the displayed faces fills the hole it surrounds.',(c,t)=>{
    const p=(j,r)=>polar(165,84,r,Math.PI/2+j*TAU/6),a=30,b=64;
    for(let j=0;j<6;j++){
      path(c,[p(j,a),p(j,b),p(j+1,b)],rgba(A,.60),1,rgba(A,.15),true);
      path(c,[p(j,a),p(j+1,a),p(j+1,b)],rgba(A,.60),1,rgba(B,.20),true);
    }
    const ring=Array.from({length:6},(_,j)=>p(j,a));path(c,ring,G,2,null,true);
    const h=fract(t/7+.13)*6,k=Math.floor(h),v=p(k,a),w=p(k+1,a);glow(c,mix(v[0],w[0],h-k),mix(v[1],w[1],h-k),3,G);
  });
  add('harmonic','A narrower Gaussian pulse has a broader Fourier transform, spreading its energy across more frequencies.',(c,t)=>{
    const a=.48+1.55*wave(t/9+.18),f=(x,k)=>Math.exp(-k*x*x);
    for(const [i,cx,param,name,col] of [[0,84,a,'position',A],[1,247,1/a,'frequency',B]]){
      const p=(x,y)=>[cx+x*21,120-69*y],curve=sample(x=>p(x,f(x,param)),-3,3);
      path(c,[p(-3,0),...curve,p(3,0)],null,1,rgba(col,.18),true);path(c,curve,col,1.8);path(c,[p(-3,0),p(3,0)],rgba(M,.7),.8);text(c,cx,139,name,col,11,'center');
    }
    arrow(c,[151,83],[179,83],G,1.4);text(c,165,22,'normalised profiles',M,10,'center');
  });
  add('stochastic','Customers arrive at random times in this sample path of a Poisson counting process.',(c,t)=>{
    const arrivals=[.42,.97,2.41,2.64,3.88,5.04,5.22,5.91,7.45],p=(x,y)=>[33+x*33,129-10*y],u=fract(t/9+.58)*8;
    let ps=[p(0,0)],n=0;for(const x of arrivals)if(x<=u){ps.push(p(x,n));n++;ps.push(p(x,n));}ps.push(p(u,n));
    arrow(c,p(0,0),p(8.27,0),M,.8);arrow(c,p(0,0),p(0,10.4),M,.8);
    path(c,ps,A,1.8);for(let i=0;i<n;i++)circle(c,...p(arrivals[i],i+1),2.1,null,G);glow(c,...p(u,n),2.9,G);
    text(c,23,21,'arrivals',M,11);text(c,296,145,'time',M,11,'right');
  });
  add('analyticnumber','At s = 2, the sum over integers and the product over primes converge to the same value of ζ(s).',(c,t)=>{
    const p=(x,y)=>[30+13.4*(x-1),128-(y-1)*147],pr=[2,3,5,7,11,13,17,19],top=Math.PI*Math.PI/6;let sum=0,product=1;const l=[],r=[];
    for(let n=1;n<=21;n++){sum+=1/(n*n);if(pr.includes(n))product/=1-1/(n*n);l.push(p(n,sum));r.push(p(n,product));}
    path(c,[p(1,top),p(21,top)],rgba(G,.8),.9);path(c,l,A,1.7);path(c,r,B,1.7);
    const k=1+Math.floor(fract(t/9+.3)*19);glow(c,...l[k],2.7,A);glow(c,...r[k],2.7,B);
    text(c,310,p(1,top)[1]-10,'ζ(2) = π²/6',G,13,'right',true);text(c,38,144,'integer sum',A,11);text(c,284,144,'prime product',B,11,'right');
  });
  add('homological','The horizontal axis is both the image of the first map and the kernel of projection onto the vertical coordinate.',(c,t)=>{
    const v=Math.sin(t*.72+.5),src=[48,82-31*v],mid=[165+39*v,82],end=[281,82];
    path(c,[[48,44],[48,120]],rgba(A,.8),1.3);axes(c,165,82,47,38);path(c,[[124,82],[206,82]],A,2);
    path(c,[[281,44],[281,120]],rgba(B,.7),1.3);arrow(c,[72,82],[107,82],M,1,4);arrow(c,[221,82],[255,82],M,1,4);
    glow(c,...src,2.9,G);glow(c,...mid,3,G);glow(c,...end,3.2,G);text(c,48,141,'t',M,14,'center',true);text(c,165,141,'(t, 0)',A,14,'center',true);text(c,281,141,'0',B,14,'center',true);
  });
  add('derham','This closed one-form has nonzero circulation around the missing origin, so it has no global potential.',(c,t)=>{
    const cx=164,cy=81;
    for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++){
      const x=25*i,y=25*j,rr=x*x+y*y;if(rr<10)continue;
      const s=Math.min(12/Math.sqrt(rr),440/rr);arrow(c,[cx+x,cy-y],[cx+x-y*s,cy-y-x*s],rgba(B,.5),1,3);
    }
    circle(c,cx,cy,40,A,null,1.8);circle(c,cx,cy,4.2,G,ink.ground,1.1);const a=t*.66+.5,p=polar(cx,cy,40,a);glow(c,...p,3,G);
    text(c,25,22,'∮ ω = 2π',G,16,'left',true);
  });
  add('elliptic','For a harmonic function, the value at the centre equals the average of its values around any circle inside the domain.',(c,t)=>{
    const rgb=v=>{const q=Math.min(1,Math.abs(v)/2);return v>=0?rgba(A,.07+.63*q):rgba(B,.07+.63*q);};
    const p=(x,y)=>[163+x*49,82-y*44],f=(x,y)=>x*x-y*y;
    for(let i=-9;i<9;i++)for(let j=-5;j<5;j++){const x=i*.28,y=j*.28,a=p(x,y+.28);c.fillStyle=rgb(f(x+.14,y+.14));c.fillRect(a[0],a[1],13.8,12.4);}
    const x=.35,y=.13,rad=.94;path(c,sample(a=>p(x+rad*Math.cos(a),y+rad*Math.sin(a)),0,TAU,100),G,1.4);
    for(let k=0;k<8;k++){const a=t*.21+k*TAU/8,xx=x+rad*Math.cos(a),yy=y+rad*Math.sin(a);circle(c,...p(xx,yy),2.6,ink.letters,f(xx,yy)>0?A:B,.8);}
    glow(c,...p(x,y),2.6,G);text(c,23,20,'Δu = 0',G,16,'left',true);
  });

  const cycleSeconds={
    counting:9,measurement:8,ratios:9,equations:12,functions:10,'data-chance':9,
    proofs:9,calculus:8,linear:TAU/.53,number:9,discrete:9,algebra:9,real:8,multi:TAU/.5,
    graphs:7,rings:7,topology:9,complex:TAU/.48,measure:10,several:11,probability:9,
    galois:TAU/.75,algnumber:8,algtop:8,differential:12,functional:8,random:8,
    commutative:6,representation:8,fourier:9,alggeom:TAU/.78,riemannian:8,difftop:9,
    liegroups:TAU/.55,homology:7,harmonic:9,stochastic:9,analyticnumber:9,
    homological:TAU/.72,derham:TAU/.66,elliptic:TAU/.21
  };
  let live=null;
  function show(host,id){
    if(live?.host===host&&live.id===id&&host.contains(live.figure))return;
    if(live)live.stop();
    const draw=scenes[id];
    if(!draw){host.replaceChildren();return;}
    const controls=document.getElementById('edition-feature');
    if(controls){controls.replaceChildren();controls.hidden=id!=='differential';}
    const figure=document.createElement('figure'),canvas=document.createElement('canvas'),cap=document.createElement('figcaption'),hint=document.createElement('span');
    figure.className='math-vision';figure.dataset.topic=id;
    const subjectName=(typeof SUBJECTS!=='undefined'?SUBJECTS.find(subject=>subject.id===id)?.title:null)||id;
    canvas.tabIndex=0;canvas.setAttribute('role','slider');canvas.setAttribute('aria-label',subjectName+' illustration, animation position');
    canvas.setAttribute('aria-description','Drag horizontally or use the left and right arrow keys to explore the diagram. Home returns to the start.');
    canvas.setAttribute('aria-valuemin','0');canvas.setAttribute('aria-valuemax','100');canvas.setAttribute('aria-orientation','horizontal');
    canvas.setAttribute('aria-describedby','math-vision-caption');canvas.width=660;canvas.height=328;
    hint.className='mv-hint';hint.textContent='Drag to explore';hint.setAttribute('aria-hidden','true');
    const caption=document.createTextNode(id==='differential'?stagesOfFigure[construction]:captions[id]);
    cap.id='math-vision-caption';cap.append(caption,hint);
    figure.append(canvas,cap);host.replaceChildren(figure);
    const c=canvas.getContext('2d');if(!c)return;
    const duration=1000*cycleSeconds[id];
    let ticks=0,previous=0,raf=0,visible=true,drag=null;
    const prefer=matchMedia('(prefers-reduced-motion: reduce)');
    const paused=()=>prefer.matches||!!host.closest('.motion-off')||document.hidden||!visible||drag?.active;
    function paint(){
      const pixelWidth=Math.max(330,Math.min(990,Math.round((canvas.getBoundingClientRect().width||330)*Math.min(devicePixelRatio||1,2))));
      if(canvas.width!==pixelWidth){canvas.width=pixelWidth;canvas.height=Math.round(pixelWidth*H/W);}
      c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.lineCap='round';c.lineJoin='round';bg(c);
      c.save();draw(c,ticks/1000);c.restore();
      const percent=String(Math.round(fract(ticks/duration)*100));
      if(canvas.getAttribute('aria-valuenow')!==percent)canvas.setAttribute('aria-valuenow',percent);
    }
    if(controls && id==='differential'){
      const group=document.createElement('fieldset');
      group.className='mv-construction';group.setAttribute('aria-label','Diagram layers');
      const buttons=['Surface','Path','Tangent plane'].map((title,index)=>{
        const button=document.createElement('button');button.type='button';button.textContent=title;
        button.setAttribute('aria-pressed',String(construction===index));
        button.addEventListener('click',()=>{
          construction=index;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
          caption.textContent=stagesOfFigure[index];paint();
        });
        group.append(button);return button;
      });
      controls.append(group);
    }
    function frame(ms){
      raf=0;if(!host.isConnected||!host.contains(figure)){if(live?.figure===figure)live.stop();return;}
      if(paused()){previous=0;return;}
      if(!previous)previous=ms;
      if(ms-previous>=38){ticks+=Math.min(90,ms-previous);previous=ms;paint();}
      raf=requestAnimationFrame(frame);
    }
    function refresh(){cancelAnimationFrame(raf);raf=0;previous=0;if(!paused())raf=requestAnimationFrame(frame);}
    function seek(ms){ticks=((ms%duration)+duration)%duration;previous=0;paint();}
    canvas.addEventListener('keydown',e=>{
      let next=ticks;
      const stepFraction=({counting:1/4,measurement:1/4,ratios:1/3,functions:1/8,'data-chance':1/4,proofs:1/5,discrete:1/4,rings:1/7,measure:1/4,fourier:1/8,graphs:1/5})[id]||.035;
      const step=duration*(e.shiftKey?Math.max(.15,stepFraction):stepFraction);
      if(e.key==='ArrowRight'||e.key==='ArrowUp')next+=step;
      else if(e.key==='ArrowLeft'||e.key==='ArrowDown')next-=step;
      else if(e.key==='PageUp')next+=duration*.15;
      else if(e.key==='PageDown')next-=duration*.15;
      else if(e.key==='Home')next=0;
      else if(e.key==='End')next=duration-1;
      else return;
      e.preventDefault();seek(next);
    });
    canvas.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:ticks,active:false};
    });
    canvas.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId)return;
      if(e.pointerType==='mouse'&&e.buttons===0){endDrag(e);return;}
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.active){
        if(Math.abs(dy)>7&&Math.abs(dy)>Math.abs(dx)){drag=null;return;}
        if(Math.abs(dx)<4||Math.abs(dx)<Math.abs(dy))return;
        drag.active=true;figure.classList.add('mv-scrubbing');refresh();
        try{canvas.setPointerCapture(e.pointerId);}catch{/* Synthetic pointer events have no capture target. */}
      }
      e.preventDefault();
      seek(drag.start+duration*dx/Math.max(1,canvas.getBoundingClientRect().width));
    });
    function endDrag(e){
      if(!drag||e.pointerId!==drag.id)return;
      drag=null;figure.classList.remove('mv-scrubbing');
      if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
      refresh();
    }
    canvas.addEventListener('pointerup',endDrag);
    canvas.addEventListener('pointercancel',endDrag);
    canvas.addEventListener('lostpointercapture',endDrag);
    canvas.addEventListener('pointerleave',e=>{if(drag&&!drag.active)endDrag(e);});
    const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;refresh();});
    io.observe(figure);
    const resize=new ResizeObserver(()=>paint());resize.observe(figure);
    const observer=new MutationObserver(refresh);
    for(let node=host;node;node=node.parentElement)observer.observe(node,{attributes:true,attributeFilter:['class']});
    prefer.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);
    function stop(){io.disconnect();resize.disconnect();observer.disconnect();cancelAnimationFrame(raf);prefer.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);live=null;}
    live={host,id,figure,stop};paint();refresh();
  }
  return {show};
})();

function renderVision(host,id){mathVisions.show(host,id);}
