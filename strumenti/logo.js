// Genera il logo (favicon.svg, icona.png, anteprima.png): un ciclista in volata visto di lato,
// con proporzioni vere (misure in cm, y verso l'alto). Richiede Playwright: node strumenti/logo.js
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const RADICE=path.join(__dirname,'..'), F=path.join(RADICE,'fonts/');
const font=['barlow-condensed-latin-800-italic.woff2'].map(f=>`@font-face{font-family:T;src:url(data:font/woff2;base64,${fs.readFileSync(F+f).toString('base64')});font-weight:800;font-style:italic}`).join('');
const C={bg:'#2b1230',rosa:'#ff2e7e',rosa2:'#b81f5d',giallo:'#ffc93c',arancio:'#ff6b1a',crema:'#fff4e0',scuro:'#160c1b',
  pelle:'#e8ad84',pelle2:'#a87356',bib:'#5a4a86',bib2:'#3d3160',cerchio:'#59456a',gomma:'#cdbfd4'};
const n=v=>+v.toFixed(2), P=([x,y])=>`${n(x)} ${n(-y)}`;
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k], lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const linea=(pts,c,w,extra='')=>`<path d="M${pts.map(P).join(' L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const forma=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
const tondo=([x,y],r,fill,extra='')=>`<circle cx="${n(x)}" cy="${n(-y)}" r="${n(r)}" fill="${fill}" ${extra}/>`;
// segmento affusolato (coscia, polpaccio, braccio): l'inviluppo di due cerchi
function fuso(a,r1,b,r2,fill){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx),bt=Math.acos((r1-r2)/d);
  const q=(c,r,s)=>[c[0]+r*Math.cos(ang+s*bt),c[1]+r*Math.sin(ang+s*bt)];
  return forma(`M${P(q(a,r1,1))} L${P(q(b,r2,1))} L${P(q(b,r2,-1))} L${P(q(a,r1,-1))}Z`,fill)+tondo(a,r1,fill)+tondo(b,r2,fill);
}
// ginocchio o gomito fra due punti, date le lunghezze
function snodo(a,b,l1,l2,avanti){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.min(Math.hypot(dx,dy),l1+l2-.01),x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(l1*l1-x*x);
  const e=[dx/Math.hypot(dx,dy),dy/Math.hypot(dx,dy)],m=add(a,e,x),p=[-e[1],e[0]];
  const s=[add(m,p,h),add(m,p,-h)].sort((u,v)=>u[0]-v[0]); return avanti?s[1]:s[0];
}
const ASSE_P=[-40.4,7], ASSE_A=[58.6,7], MC=[0,0], ANCA=[-6,83], SPALLA=[36,94.5], PRESA=[57,47];
const PEDALE_V=[14.9,8.6], PEDALE_L=[-14.9,-8.6];

function ruota(c){
  let s=tondo(c,33,'none',`stroke="${C.gomma}" stroke-width="2.6"`)+tondo(c,28.6,'none',`stroke="${C.cerchio}" stroke-width="6"`)
       +tondo(c,25.4,'none',`stroke="${C.gomma}" stroke-width=".6" opacity=".6"`);
  for(let i=0;i<18;i++){const a=i*Math.PI/9+.12;s+=linea([c,add(c,[Math.cos(a),Math.sin(a)],25.4)],C.crema,.55,'opacity=".55"');}
  const arco=(a0,a1,col)=>{const p=a=>add(c,[Math.cos(a),Math.sin(a)],28.6);return forma(`M${P(p(a0))} A28.6 28.6 0 0 0 ${P(p(a1))}`,'none',`stroke="${col}" stroke-width="2.4"`)};
  return s+arco(1.9,2.9,C.giallo)+arco(5.0,6.0,C.giallo)+tondo(c,3,C.crema)+tondo(c,1.2,C.scuro);
}
function gamba(pedale,caviglia,lontana){
  const pelle=lontana?C.pelle2:C.pelle, bib=lontana?C.bib2:C.bib, calza=lontana?'#bfb2a6':C.crema, scarpa=lontana?'#c9bfb2':'#ffffff';
  const g=snodo(ANCA,caviglia,44.5,43,true), qd=add(lerp(ANCA,g,.45),[1.6,0]), polp=add(lerp(g,caviglia,.3),[-1.3,0]);
  const u=[pedale[0]-caviglia[0],pedale[1]-caviglia[1]],l=Math.hypot(...u),e=[u[0]/l,u[1]/l],nn=[-e[1],e[0]];
  const p=(base,a,b)=>add(add(base,e,a),nn,b);
  const sc=`M${P(p(caviglia,-4,.5))} C${P(p(caviglia,-2,4.5))} ${P(p(caviglia,2,4.5))} ${P(p(caviglia,5,3))} L${P(p(pedale,3,2.6))} Q${P(p(pedale,9,1))} ${P(p(pedale,8,-2))} L${P(p(pedale,-4,-2.6))} L${P(p(caviglia,-2,-4))}Z`;
  return fuso(ANCA,8.6,qd,7.8,pelle)+fuso(qd,7.8,g,5,pelle)+fuso(ANCA,8.9,qd,8.2,bib)+fuso(qd,8.2,lerp(ANCA,g,.74),6.6,bib)
    +fuso(g,4.9,polp,5.7,pelle)+fuso(polp,5.7,caviglia,2.7,pelle)+fuso(lerp(g,caviglia,.74),3.9,caviglia,3,calza)
    +forma(sc,scarpa,`stroke="${C.scuro}" stroke-width=".8"`)+linea([p(pedale,-4,-2.6),p(pedale,8,-2)],C.scuro,1.6)
    +linea([p(caviglia,2,2.6),p(pedale,0,1)],C.rosa,1.3);
}
function braccio(sp,presa,lontano){
  const pelle=lontano?C.pelle2:C.pelle, maglia=lontano?C.rosa2:C.rosa;
  const g=snodo(sp,presa,30,28,false);
  return fuso(sp,6.4,g,3.9,pelle)+fuso(sp,6.8,lerp(sp,g,.62),5,maglia)+linea([add(lerp(sp,g,.62),[-4,-2.6]),add(lerp(sp,g,.62),[3.4,3.6])],C.giallo,0)
    +fuso(g,4.1,presa,2.3,pelle)+fuso(lerp(g,presa,.9),3,add(presa,[1.6,-.8]),3.2,lontano?'#0e0712':C.scuro);
}
function telaio(){
  const sterzoA=[39,57.5], sterzoB=[43.6,42.5], nodo=[-14.8,50];
  let s=ruota(ASSE_P)+ruota(ASSE_A);
  // catena, corona e pignone
  s+=linea([[0,10.6],[ASSE_P[0],11.6]],C.gomma,1.1)+linea([[0,-10.6],[ASSE_P[0],2.4]],C.gomma,1.1)+tondo(ASSE_P,4.6,'none',`stroke="${C.gomma}" stroke-width="1.6"`);
  s+=tondo(MC,10.6,'none',`stroke="${C.gomma}" stroke-width="2.2" stroke-dasharray="1.6 1"`)+tondo(MC,8.4,C.cerchio,`stroke="${C.crema}" stroke-width=".8"`);
  s+=linea([ASSE_P,MC],C.crema,2.8)+linea([ASSE_P,[-13.4,45.5]],C.crema,2.3)+linea([MC,nodo],C.crema,4.2)+linea([nodo,[39.6,55.6]],C.crema,3.8)
    +linea([MC,[42.6,45]],C.crema,6.4)+linea([sterzoA,sterzoB],C.crema,7)
    +forma(`M${P(sterzoB)} C${P([47,31])} ${P([50.5,14])} ${P(ASSE_A)}`,'none',`stroke="${C.crema}" stroke-width="3.8" stroke-linecap="round"`)
    +linea([[9,9.2],[34,35.5]],C.rosa,2.6)+linea([nodo,[-20.4,69]],C.crema,2.6);
  // sella, attacco manubrio, curva e leva
  s+=forma(`M${P([-33,72.5])} C${P([-27,74.5])} ${P([-20,71])} ${P([-9,71.8])} Q${P([-7,70])} ${P([-10,69.4])} C${P([-20,68.5])} ${P([-28,69])} ${P([-33,72.5])}Z`,C.crema);
  s+=linea([[39.4,57.5],[50,60]],C.crema,3.6);
  s+=forma(`M${P([49,60])} L${P([55,60.4])} C${P([64,61])} ${P([66,50])} ${P([61,46.5])} C${P([58,44.5])} ${P([54,45])} ${P([50,46])}`,'none',`stroke="${C.crema}" stroke-width="2.6" stroke-linecap="round"`);
  s+=linea([[55.5,60.5],[60.5,63.5],[62,60]],C.crema,3)+linea([[61.5,59.5],[65,54],[64,49.5]],C.gomma,1.5);
  // pedivella vicina, pedali e borraccia
  s+=linea([MC,PEDALE_V],C.scuro,5.6)+linea([MC,PEDALE_V],C.gomma,3.2)+tondo(MC,3,C.crema,`stroke="${C.scuro}" stroke-width="1"`)+linea([add(PEDALE_V,[-4,0]),add(PEDALE_V,[4,0])],C.gomma,2.4);
  s+=linea([[17,23.5],[27,33.8]],C.giallo,6.6)+linea([[27.6,34.4],[29.4,36.2]],C.scuro,4);
  return s;
}
function testa(){
  const O=[51.5,99.5], q=(x,y)=>P(add(O,[x,y]));
  let s=fuso([38,93],6.4,[47,95.5],5,C.pelle);
  s+=forma(`M${q(-8,4)} C${q(-4,10)} ${q(5,9)} ${q(8,4)} Q${q(9.5,2)} ${q(9.4,.5)} L${q(12.6,-3)} Q${q(12,-4.4)} ${q(9.6,-4.2)} L${q(10,-5.6)} L${q(8.4,-6.4)} L${q(9.2,-8)} Q${q(9,-11)} ${q(5,-10.8)} Q${q(-2,-10)} ${q(-5,-6)} Q${q(-9,-2)} ${q(-8,4)}Z`,C.pelle);
  s+=forma(`M${q(10,-5.7)} L${q(6.6,-6.3)} L${q(9,-8)}Z`,C.scuro);
  s+=`<ellipse cx="${n(O[0]-2.4)}" cy="${n(-(O[1]-2.2))}" rx="1.8" ry="2.6" fill="${C.pelle2}"/>`;
  // occhiali avvolgenti
  s+=forma(`M${q(11,3.4)} Q${q(12,0)} ${q(9.8,-2)} Q${q(5,-3.2)} ${q(2,-.6)} Q${q(1,1.6)} ${q(2.6,3.2)} Q${q(7,4.4)} ${q(11,3.4)}Z`,C.scuro,`stroke="${C.crema}" stroke-width=".7"`);
  s+=linea([add(O,[4.5,2.4]),add(O,[9.5,1.8])],C.crema,.8,'opacity=".8"')+linea([add(O,[2.4,1.4]),add(O,[-2.4,-.4])],C.scuro,1.2);
  // cinturino e casco da strada: tondo, compatto, senza coda
  s+=linea([add(O,[-6,3]),add(O,[-1.5,-5]),add(O,[5,-10.6])],C.scuro,1.1)+linea([add(O,[1,5.4]),add(O,[-1.5,-5])],C.scuro,1.1);
  s+=forma(`M${q(11,5.2)} C${q(11,11)} ${q(5.5,14.6)} ${q(-1,14.6)} C${q(-7.8,14.6)} ${q(-11.8,10.4)} ${q(-11.4,4.8)} C${q(-11.2,2.6)} ${q(-9.6,1.4)} ${q(-7.6,1.8)} C${q(-5.4,2.4)} ${q(-4.4,4.4)} ${q(-1.6,5.2)} C${q(2.4,6.2)} ${q(7,6.2)} ${q(11,5.2)}Z`,C.giallo,`stroke="${C.scuro}" stroke-width="1"`);
  for(const d of [[[-5.4,11.8],[0,13.6],[5.6,11.4]],[[-8.6,8.4],[-3,11],[2.6,10]],[[2.6,7.8],[5.8,8.8],[8.4,7.8]],[[-8.8,5],[-6.6,6.8],[-3,7.6]]])
    s+=forma(`M${q(...d[0])} Q${q(...d[1])} ${q(...d[2])}`,'none',`stroke="${C.scuro}" stroke-width="1.7" stroke-linecap="round"`);
  return s+forma(`M${q(-11,3.8)} C${q(-6,3.6)} ${q(-1,7)} ${q(10.6,6.2)}`,'none',`stroke="${C.rosa}" stroke-width="1.3"`);
}
const TORSO=`M${P([-14.5,84])} C${P([-13,95])} ${P([2,101])} ${P([16,103.5])} C${P([28,106])} ${P([43,104])} ${P([45,96])} C${P([46,91])} ${P([42,87.5])} ${P([36,86])} C${P([26,84])} ${P([17,85])} ${P([10,82])} C${P([4,79])} ${P([3,75])} ${P([-3,74])} C${P([-11,73])} ${P([-15,77])} ${P([-14.5,84])}Z`;
function torso(id){
  return `<clipPath id="${id}"><path d="${TORSO}"/></clipPath>`+forma(TORSO,C.rosa)+`<g clip-path="url(#${id})">`
    +forma(`M${P([-30,115])} L${P([-3,115])} L${P([9,60])} L${P([-30,60])}Z`,C.bib)
    +linea([[6,88],[22,91],[37,90]],C.giallo,2.2)
    +forma(`M${P([3,101])} L${P([14,104])} L${P([16,96.5])} L${P([5,93.5])}Z`,C.crema)
    +'</g>';
}
const ciclista=(id='t')=>gamba(PEDALE_L,add(PEDALE_L,[-8.5,9.5]),true)+linea([MC,PEDALE_L],C.gomma,3)+linea([add(PEDALE_L,[-4,0]),add(PEDALE_L,[4,0])],C.gomma,2.4)
  +braccio(add(SPALLA,[3,1.5]),add(PRESA,[3.5,1]),true)+telaio()+torso(id)+gamba(PEDALE_V,add(PEDALE_V,[-10.5,6.5]),false)+testa()+braccio(SPALLA,PRESA,false);

const scie=l=>l.map(([x,y,w,h,c])=>`<path d="M${x} ${y}h${w}" stroke="${c}" stroke-width="${h}" stroke-linecap="round"/>`).join('');
const titolo=`<g font-family="T" font-style="italic" font-weight="800" font-size="92"><g fill="${C.rosa}" transform="translate(4 4)"><text x="36" y="128">FINAL</text><text x="36" y="212">SPRINT</text></g><g fill="${C.crema}"><text x="36" y="128">FINAL</text><text x="36" y="212">SPRINT</text></g><text x="40" y="254" font-size="23" letter-spacing="4" fill="${C.giallo}">THE CYCLING QUIZ</text></g>`;
const anteprima=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 315" width="1200" height="630"><rect width="600" height="315" fill="${C.bg}"/>${titolo}
<ellipse cx="440" cy="272" rx="132" ry="4" fill="${C.scuro}" opacity=".7"/>
${scie([[300,101,58,6,C.giallo],[281,123,86,6,C.rosa],[302,145,46,6,C.arancio]])}<g transform="translate(427 230) scale(1.42)">${ciclista()}</g></svg>`;
// Icona: testa con casco e spalle, ingrandite, per restare leggibile nella scheda.
const icona=(px)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" ${px?`width="${px}" height="${px}"`:''}><clipPath id="q"><rect width="64" height="64" rx="14"/></clipPath><g clip-path="url(#q)"><rect width="64" height="64" fill="${C.bg}"/>
${scie([[6,15,6,3.5,C.giallo],[3,22,9,3.5,C.rosa],[6,29,5,3.5,C.arancio]])}
<g transform="translate(-56 214) scale(1.8)">${testa()}${fuso([20,74],17,[38,90.5],8.6,C.rosa)}</g></g></svg>`;
(async()=>{
  fs.writeFileSync(path.join(RADICE,'favicon.svg'), icona()+'\n');
  const b=await chromium.launch(); const p=await b.newPage();
  const scatta=async(svg,w,h,nome)=>{await p.setViewportSize({width:w,height:h}); await p.setContent(`<style>${font}body{margin:0}svg{display:block}</style>${svg}`); await p.evaluate(()=>document.fonts.ready); await p.screenshot({path:path.join(RADICE,nome)});};
  await scatta(anteprima,1200,630,'anteprima.png');
  // l'icona per il telefono è quadrata: gli angoli li arrotonda il sistema
  await scatta(icona(180).replace('rx="14"','rx="0"'),180,180,'icona.png');
  await b.close();
})();
