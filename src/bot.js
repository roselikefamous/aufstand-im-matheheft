/* ---------- KI: zeichnet mit denselben Regeln wie ein Mensch ---------- */
const KIB = (() => {
  const H = Math.hypot;
const dense=(p,close=1,j=0)=>{const o=[],q=close?[...p,p[0]]:p;for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],n=Math.max(2,H(b[0]-a[0],b[1]-a[1])/6|0);for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n+(Math.random()-.5)*j,a[1]+(b[1]-a[1])*k/n+(Math.random()-.5)*j])}o.push(q[q.length-1]);return o};
const reg=(n,r,a0=0)=>Array.from({length:n},(_,i)=>[Math.sin(a0+i*6.2832/n)*r,-Math.cos(a0+i*6.2832/n)*r]);
const SH={gleich:reg(3,50),recht:[[0,0],[0,80],[80,80]],speer:[[0,0],[130,18],[0,34]],drei:[[0,0],[110,10],[35,62]],quadrat:reg(4,50,.785),rechteck:[[0,0],[120,0],[120,55],[0,55]],raute:[[35,0],[70,60],[35,120],[0,60]],trapez:[[30,0],[85,0],[120,70],[0,70]],pfeil:[[0,0],[110,50],[0,100],[38,50]],fliege:[[0,0],[100,80],[100,0],[0,80]],fuenf:reg(5,55),stern:[0,2,4,1,3].map(i=>[Math.sin(i*1.2566)*60,-Math.cos(i*1.2566)*60]),sechs:reg(6,60),kreis:reg(40,50)};
function bot(M,s){const cx=M.W/2,cy=M.H/2,at=(p,x,y)=>dense(p.map(a=>[a[0]+x,a[1]+y]));const tryC=raw=>{const T=Math.random()<.4?1:0,a=R.aim(M,raw,T);if(a&&a.ok){R.commit(M,raw,T);return a}return null};
if(M.state==='play'){for(const f of [...M.figs])if(f.rage>=1&&Math.random()<s&&M.foes.some(e=>H(e.x-f.x,e.y-f.y)<150))R.sup(M,f.id);for(const o of [...M.items])if(o.k==='kugel'&&Math.random()<s*.5&&M.foes.length){const e=M.foes[Math.random()*M.foes.length|0];R.flick(M,o.id,e.x,e.y)}}
 if(M.foes.length&&s>.2){for(const w of M.words){const l=M.foes.filter(e=>e.w===w.id);if(l.length>2&&!w.left.length&&Math.random()<s*.6&&M.ink>25){tryC(dense([[l[0].x-20,l[0].y],[l[l.length-1].x+20,l[0].y+2]],0));return}}
  const f=M.foes.filter(e=>!e.w&&H(e.x-cx,e.y-cy)<260);let b=null,m=1;for(const e of f){const n=f.filter(o=>H(o.x-e.x,o.y-e.y)<48).length;if(n>m){m=n;b=e}}if(b&&Math.random()<s){tryC(at(reg(40,50),b.x,b.y));return}}
 for(const o of M.con)if(Math.random()<s*.7){tryC(at(reg(40,45),o.x,o.y));return}
 if(s>.4&&M.state==='play')for(const h of M.holes)if(!h.tape&&M.words.some(w=>w.h===h.id&&w.left.length>2)&&Math.random()<.4&&M.ink>40){tryC(at(reg(40,48),h.x,h.y));return}
 if(R.used(M)>=R.cap(M)&&M.figs.length>1&&s>.2&&Math.random()<.7){const g=[...M.figs].sort((a,b)=>a.L-b.L);R.join(M,[g[0].id],g[1+(Math.random()*(g.length-1)|0)].id)}
 const ks=['gleich','quadrat','fuenf','gleich','fuenf','stern'],k=ks[Math.random()*ks.length|0],h=M.holes[Math.random()*M.holes.length|0],a=s>.2&&h?Math.atan2(h.y-cy,h.x-cx)+(Math.random()-.5)*.7:Math.random()*6.28,r=80+Math.random()*70;tryC(at(SH[k],cx+Math.cos(a)*r-40,cy+Math.sin(a)*r-40))}

  // Duell-Entscheidungen: verteidigen, ausbilden, Wörter schicken. s ist das Können von 0 bis 1
  function duel(M, s, D) {
    D.t -= 1 / 60; if (D.t > 0) return; D.t = (2.9 - 1.9 * s) * (.7 + Math.random() * .6); const danger = M.foes.filter(e => H(e.x - M.W / 2, e.y - M.H / 2) < 280).length, home = M.figs.reduce((n, f) => n + f.L, 0);
    if (danger > 2 || home < 4 + M.wave * (1 + s) || Math.random() < .35) { if (M.ink > 32 || danger > 2) bot(M, .2 + s * .7); } if (M.tray.length > 12 && !R.buildable(M, 1).length) { R.craft(M, M.tray.slice(0, 5).join(''), Math.random() * 3 | 0); return; } const w = R.buildable(M, 3), need = 3 + Math.min(4, M.wave / 2 | 0) * s; if (w.length && (w[0].length >= need || M.tray.length > 12)) { R.craft(M, w[Math.random() < s ? 0 : Math.random() * w.length | 0], Math.random() * 3 | 0); return; }
    if (danger < 5 && M.ink > 38 - s * 16) { const k = Math.random() < .62 ? 'fuss' : ['flink', 'spuck', 'dick'][Math.random() * 3 | 0]; for (let i = 0; i < 1 + s * 2; i++) if (M.ink > 26) R.recruit(M, k); } if (M.ink > 120 && Math.random() < s) R.school(M);
  }
  return { bot, duel, dense, reg };
})();
