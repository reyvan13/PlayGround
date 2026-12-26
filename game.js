const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const crew=[
 ['BR','Benjamin Rhodes','Pilote','Excellent',96],['JM','James Mitchell','Navigateur','Stable',88],['WC','William Cooper','Bombardier','Excellent',94],['TH','Thomas Hale','Opérateur radio','Stable',82],['LK','Louis Keller','Mit. avant','Vigilant',79],['DF','David Foster','Mit. latéral','Fatigué',72],['GP','George Pierce','Mit. dorsal','Excellent',91],['RA','Robert Adams','Mit. arrière','Stable',86]
];
let state={integrity:100,bombs:8,score:0,mission:false,credits:420};
$$('.nav').forEach(b=>b.onclick=()=>{if(state.mission)return; $$('.nav').forEach(n=>n.classList.remove('active'));b.classList.add('active');$$('.view').forEach(v=>v.classList.remove('active'));$('#'+b.dataset.view).classList.add('active')});
function renderCrew(){ $('#crewGrid').innerHTML=crew.map((c,i)=>`<article class="crew-card ${i===0?'pilot':''}"><div class="avatar">${c[0]}</div><span class="status">${c[3].toUpperCase()}</span><h3>${c[1]}</h3><small>${c[2].toUpperCase()}</small><div class="bar"><i style="width:${c[4]}%"></i></div></article>`).join('') } renderCrew();
function toast(t){let e=$('#toast');e.textContent=t;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),2200)}
$('#repair').onclick=()=>{if(state.integrity>=100)return toast('Appareil déjà opérationnel'); if(state.credits<120)return toast('Crédits insuffisants');state.credits-=120;state.integrity=100;$('#integrity').textContent='100%';toast('Entretien terminé')};

const sky=$('#sky'),sx=sky.getContext('2d');let clouds=[];for(let i=0;i<30;i++)clouds.push({x:Math.random()*1200,y:Math.random()*700,r:30+Math.random()*100});
function drawSky(){let w=sky.width=innerWidth,h=sky.height=innerHeight;let g=sx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#758e9b');g.addColorStop(.65,'#bdbea8');g.addColorStop(1,'#686d5d');sx.fillStyle=g;sx.fillRect(0,0,w,h);sx.fillStyle='rgba(224,224,205,.28)';clouds.forEach(c=>{sx.beginPath();sx.ellipse(c.x,c.y,c.r,c.r*.28,0,0,7);sx.fill();c.x-=.12;if(c.x<-150)c.x=w+150});requestAnimationFrame(drawSky)}drawSky();

const mc=$('#missionCanvas'),ctx=mc.getContext('2d');let keys={},player={x:.5,y:.56},bombs=[],targets=[],particles=[],tick=0,progress=0,flak=0,ended=false;
addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLower]='false');
$$('[data-action]').forEach(b=>{const a=b.dataset.action;const on=()=>keys[a]=true,off=()=>keys[a]=false;b.onpointerdown=e=>{e.preventCapture?.();on()};b.onpointerup=off;b.onpointercancel=off;b.onpointerleave=off});
$('#start').onclick=()=>{startMission()};
function startMission(){state.mission=true;ended=false;progress=0;tick=0;flak=0;state.bombs=8;bombs=[];targets=[];particles=[];player={x:.5,y:.56};for(let i=0;i<5;i++)targets.push({x:.18+i*.16,y:.34+(i%2)*.12,r:24});$$('.view').forEach(v=>v.classList.remove('active'));$('#game').classList.add('active');$('#bombCount').textContent=state.bombs;$('#phase').textContent='APPROCHE';toast('Mission commencée — maintenez la formation')};
$('#bomb').onclick=()=>dropBomb();
function dropBomb(){if(!state.mission||ended)return;if(state.bombs<=0)return toast('Plus de bombes');state.bombs--;$('#bombCount').textContent=state.bombs;bombs.push({x:player.x,y:player.y,v:0});toast('Bombes largées')}
function resize(){mc.width=mc.clientWidth;mc.height=mc.clientHeight}addEventListener('resize',resize);resize();
function gameLoop(){if(state.mission&&!ended){tick++;progress=Math.min(100,progress+.025);let speed=.006;if(keys.arrowleft||keys.a||keys.left)player.x-=speed;if(keys.arrowright||keys.d||keys.right)player.x+=speed;if(keys.arrowup||keys.w||keys.up)player.y-=speed;if(keys.arrowdown||keys.s||keys.down)player.y+=speed;player.x=Math.max(.08,Math.min(.92,player.x));player.y=Math.max(.15,Math.min(.82,player.y));if(keys[' ']){keys[' ']=false;dropBomb()}drawMission()}requestAnimationFrame(gameLoop)}gameLoop();
function drawMission(){let w=mc.width,h=mc.height;ctx.clearRect(0,0,w,h);let g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#6f8794');g.addColorStop(.7,'#b4b69f');g.addColorStop(1,'#5f6757');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.fillStyle='rgba(235,232,207,.45)';for(let i=0;i<12;i++){let x=((i*173-tick*.25)% (w+200))-100,y=100+(i*67)%240;ctx.beginPath();ctx.ellipse(x,y,45+i%3*15,12,0,0,7);ctx.fill()}// terrain
ctx.fillStyle='#5d6657';ctx.beginPath();ctx.moveTo(0,h*.75);for(let i=0;i<=10;i++)ctx.lineTo(i*w/10,h*(.62+(i%3)*.08));ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();ctx.strokeStyle='rgba(210,205,170,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(w*.05,h*.72);ctx.bezierCurveTo(w*.3,h*.55,w*.55,h*.66,w*.95,h*.45);ctx.stroke();
// formation
for(let i=-2;i<=2;i++){let x=(player.x+i*.025)*w,y=(player.y+(i%2)*.025)*h;drawPlane(ctx,x,y,12+(i===0?5:0),i===0?'#252e29':'#5b665c')}
// targets
ctx.fillStyle='#c8b38b';targets.forEach(t=>{let y=t.y*h+ticking(tick)*2,x=t.x*w+progress*w*.01;if(progress>35){ctx.fillStyle='#252d27';ctx.fillRect(x-18,y-5,36,10);ctx.fillStyle='#a64032';ctx.beginPath();ctx.arc(x,y,Math.abs(t.r*(.15+.1*Math.sin(tick*.05))),0,7);ctx.fill()}});
// bombs
bombs.forEach((b,i)=>{b.v+=.0012;b.y+=b.v;ctx.fillStyle='#1d2421';ctx.beginPath();ctx.ellipse(b.x*w,b.y*h,5,14,0,0,7);ctx.fill();targets.forEach(t=>{if(Math.abs(b.x-t.x)<.04&&Math.abs(b.y-t.y)<.06){t.r=0;b.y=2;particles.push({x:t.x,y:t.y,n:25});state.score+=100}})});bombs=bombs.filter(b=>b.y<1.1);
// flak
if(tick%110<20){ctx.strokeStyle='rgba(225,220,175,.7)';for(let i=0;i<3;i++){let x=((tick*3+i*190)%w),y=180+(i*90)%260;ctx.beginPath();ctx.arc(x,y,12+(tick%110)*.6,0,7);ctx.stroke()}}
particles.forEach(p=>{for(let i=0;i<p.n;i++){ctx.fillStyle=`rgba(230,${100+Math.random()*90},50,.8)`;ctx.beginPath();ctx.arc(p.x*w+(Math.random()-5)*60,p.y*h+(Math.random()-5)*40,4+Math.random()*8,0,7);ctx.fill()}p.n-=.8});particles=particles.filter(p=>p.n>0);
// hud and phases
$('#hudAlt').text=undefined;if(progress>25)$('#phase').textContent='ZONE DE CIBLE';if(progress>75)$('#phase').textContent='REPLI';$('#sight').style.left=(player.x*100)+'%';$('#sight').style.top=(player.y*100+8)+'%';
if(progress>=100){endMission()}}
function ticking(n){return Math.sin(n*.02)}
function drawPlane(c,x,y,s,color){c.save();c.translate(x,y);c.rotate(-.1);c.fillStyle=color;c.beginPath();c.ellipse(0,0,s*1.7,s*.38,0,0,7);c.fill();c.beginPath();c.moveTo(-s*.2,-s*.8);c.lineTo(s*.2,-s*.8);c.lineTo(s*.5,s*.2);c.lineTo(-s*.5,s*.2);c.fill();c.beginPath();c.moveTo(-s*2.2,-s*.15);c.lineTo(-s*.5,-s*.15);c.lineTo(-s*.5,s*.15);c.lineTo(-s*2.2,s*.15);c.fill();c.restore()}
function endMission(){if(ended)return;ended=true;state.mission=false;let success=state.score>=200;state.credits+=success?180:70;if(success)toast('Mission réussie · 180 crédits gagnés');else toast('Mission terminée · objectifs insuffisants');setTimeout(()=>{$$('.nav').forEach(n=>n.classList.remove('active'));$('.nav[data-view=brief]').classList.add('active');$$('.view').forEach(v=>v.classList.remove('active'));$('#brief').classList.add('active')},1800)}
