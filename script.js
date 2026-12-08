const cv=document.getElementById('c'),x=cv.getContext('2d'),W=800,H=400,S=34,PX=140,G=.6,J=11;
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
let st='idle',dist=0,sc=0,best=0,speed=5,obs=[],next=700,h=0,v=0,last=0,deadAt=0;
try{best=+localStorage.getItem('mg-best')||0}catch(e){}

function start(){st='play';dist=0;sc=0;speed=5;obs=[];next=700;h=0;v=0}
function jump(){if(st!=='play'){if(st==='idle'||performance.now()-deadAt>400)start();return}if(h===0)v=J}
function cut(){if(v>4)v=4}

addEventListener('keydown',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault();if(!e.repeat)jump()}});
addEventListener('keyup',e=>{if(['Space','ArrowUp','KeyW'].includes(e.code))cut()});
cv.addEventListener('pointerdown',e=>{e.preventDefault();jump()});
addEventListener('pointerup',cut);

function spawn(){
  const r=Math.random(),mk=s=>({x:W+20,s,w:26+Math.random()*14,hh:30+Math.random()*16});
  if(r<.25){const w=26+Math.random()*14,hh=30+Math.random()*14;obs.push({x:W+20,s:0,w,hh},{x:W+20,s:1,w,hh})}
  else obs.push(mk(r<.62?0:1));
  next=dist+Math.max(240,speed*46)+Math.random()*120;
}
function hit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}

function update(dt){
  if(st!=='play')return;
  dist+=speed*dt;sc=Math.floor(dist/10);speed=Math.min(11,5+dist/4000);
  h+=v*dt;v-=G*dt;if(h<=0){h=0;v=0}
  if(dist>=next)spawn();
  const pr={x:PX+4,y:H-S-h+4,w:S-8,h:S-8},mr={x:PX+4,y:h+4,w:S-8,h:S-8};
  for(const o of obs){
    o.x-=speed*dt;
    const r={x:o.x+6,w:o.w-12,h:o.hh-8,y:o.s?0:H-o.hh+8};
    if(hit(o.s?mr:pr,r)){st='over';deadAt=performance.now();if(sc>best){best=sc;try{localStorage.setItem('mg-best',best)}catch(e){}}}
  }
  obs=obs.filter(o=>o.x>-60);
}

function tri(o){
  x.beginPath();
  if(o.s){x.moveTo(o.x,0);x.lineTo(o.x+o.w,0);x.lineTo(o.x+o.w/2,o.hh)}
  else{x.moveTo(o.x,H);x.lineTo(o.x+o.w,H);x.lineTo(o.x+o.w/2,H-o.hh)}
  x.closePath();x.fill();
}
function txt(t,y,sz,a=1){x.globalAlpha=a;x.font='700 '+sz+'px system-ui,sans-serif';x.textAlign='center';x.fillText(t,W/2,y);x.globalAlpha=1}

function draw(){
  const fg=css('--fg'),line=css('--line');
  x.fillStyle=css('--bg');x.fillRect(0,0,W,H);
  x.strokeStyle=line;x.lineWidth=2;x.setLineDash([8,8]);x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.stroke();x.setLineDash([]);
  const py=H-S-h,my=h;
  x.globalAlpha=.35;x.strokeStyle=fg;x.beginPath();x.moveTo(PX+S/2,py);x.lineTo(PX+S/2,my+S);x.stroke();x.globalAlpha=1;
  x.fillStyle=css('--ob');obs.forEach(tri);
  x.fillStyle=css('--p');x.fillRect(PX,py,S,S);
  x.fillStyle=css('--m');x.fillRect(PX,my,S,S);
  x.fillStyle=fg;x.textAlign='left';x.font='700 18px system-ui,sans-serif';x.fillText('Score '+sc,14,H/2-10);
  x.textAlign='right';x.fillText('Best '+best,W-14,H/2-10);
  if(st==='idle'){txt('Tap ya Space dabao',H/2-40,28);txt('Neela neeche, laal upar. Dono ek saath jump karte hain.',H/2+36,16,.7)}
  if(st==='over'){txt('Game Over: '+sc,H/2-34,32);txt('Dobara khelne ke liye tap ya Space',H/2+42,16,.7)}
}

function loop(t){const dt=Math.min(2.5,(t-last)/16.67||1);last=t;update(dt);draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);