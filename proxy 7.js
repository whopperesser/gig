// proxy.js v3 – Hub mit Spiele-Tab (Snake + Block-Spiel), TikTok-Player und Web-Proxy
// Node 18+, für GitHub Codespaces
const http = require("http");
const fs = require("fs");
const path = require("path");
const GAMES_DIR = path.join(__dirname, "games");
try { fs.mkdirSync(GAMES_DIR, { recursive: true }); } catch {}
const BUILTIN = {
  "Schach.html": "<!doctype html><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,user-scalable=no\">\n<title>Schach</title>\n<style>:root{--w:min(96vw,70vh)}body{margin:0;background:#1b1b1b;color:#eee;font-family:sans-serif;text-align:center;touch-action:manipulation;user-select:none;-webkit-user-select:none}\n#bd{display:grid;grid-template-columns:repeat(8,1fr);width:var(--w);margin:8px auto;border:3px solid #444}\n.s{aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-size:calc(var(--w)/8*.78);position:relative;text-shadow:0 0 2px #000,0 0 2px #000,0 0 2px #000}\n.l{background:#e8d9b5}.d{background:#b58863}.sel{outline:4px solid #7c3aed;outline-offset:-4px}\n.mv::after{content:\"\";position:absolute;width:30%;height:30%;border-radius:50%;background:#0007}\nbutton{font-size:16px;padding:10px 14px;margin:4px;border:0;border-radius:8px;background:#7c3aed;color:#fff}#st{font-size:18px;margin-top:8px}</style>\n<div id=\"st\"></div><div id=\"bd\"></div>\n<button id=\"n\">Neustart</button><button id=\"m\">Gegen Computer</button>\n<small style=\"display:block;color:#999;margin-top:6px\">Ohne Rochade und en passant. Bauern werden automatisch zur Dame.</small>\n<script>\nvar B,turn,sel,over,vsAI=true;\nfunction gen(b,s){var r=[],W=s==='w';for(var i=0;i<64;i++){var p=b[i];if(!p||(p===p.toUpperCase())!==W)continue;var t=p.toLowerCase(),x=i%8,y=i>>3;\nif(t==='p'){var d=W?-1:1,st=W?6:1,y1=y+d;if(y1>=0&&y1<8){if(!b[y1*8+x]){r.push([i,y1*8+x]);if(y===st&&!b[(y+2*d)*8+x])r.push([i,(y+2*d)*8+x])}\n[-1,1].forEach(function(dx){var nx=x+dx;if(nx<0||nx>7)return;var q=b[y1*8+nx];if(q&&(q===q.toUpperCase())!==W)r.push([i,y1*8+nx])})}}\nelse{var K=[[1,0],[-1,0],[0,1],[0,-1]],D=[[1,1],[1,-1],[-1,1],[-1,-1]];\nvar dirs=t==='n'?[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]:t==='r'?K:t==='b'?D:K.concat(D),sl=t==='r'||t==='b'||t==='q';\ndirs.forEach(function(dd){var nx=x+dd[0],ny=y+dd[1];while(nx>=0&&nx<8&&ny>=0&&ny<8){var q=b[ny*8+nx];if(!q)r.push([i,ny*8+nx]);else{if((q===q.toUpperCase())!==W)r.push([i,ny*8+nx]);break}if(!sl)break;nx+=dd[0];ny+=dd[1]}})}}\nreturn r}\nfunction mk(b,m){var c=b.slice(),p=c[m[0]];c[m[1]]=p;c[m[0]]='';if(p==='P'&&m[1]<8)c[m[1]]='Q';if(p==='p'&&m[1]>55)c[m[1]]='q';return c}\nfunction chk(b,s){var ki=b.indexOf(s==='w'?'K':'k');return gen(b,s==='w'?'b':'w').some(function(m){return m[1]===ki})}\nfunction legal(b,s){return gen(b,s).filter(function(m){return!chk(mk(b,m),s)})}\nfunction val(b){var v={p:1,n:3,b:3,r:5,q:9,k:0},s=0;b.forEach(function(p){if(p)s+=(p===p.toUpperCase()?-1:1)*v[p.toLowerCase()]});return s}\nfunction ai(){var best=-1e9,pick=[];legal(B,'b').forEach(function(m){var nb=mk(B,m),rep=legal(nb,'w'),sc;\nif(!rep.length)sc=chk(nb,'w')?1e6:0;else{sc=1e9;rep.forEach(function(r){var v=val(mk(nb,r));if(v<sc)sc=v})}\nsc+=Math.random()*.3;if(sc>best){best=sc;pick=m}});return pick}\n/*UI*/\nvar G={K:'\u265a',Q:'\u265b',R:'\u265c',B:'\u265d',N:'\u265e',P:'\u265f'};\nfunction setup(){B=[];'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'.split('/').forEach(function(r){r.split('').forEach(function(c){if(/\\d/.test(c)){for(var i=0;i<+c;i++)B.push('')}else B.push(c)})});turn='w';sel=null;over=false;draw()}\nfunction draw(){var bd=document.getElementById('bd');bd.innerHTML='';var lm=sel!==null?legal(B,turn).filter(function(m){return m[0]===sel}):[];\nfor(var i=0;i<64;i++){var d=document.createElement('div');d.className='s '+((((i>>3)+i)%2)?'d':'l')+(i===sel?' sel':'')+(lm.some(function(m){return m[1]===i})?' mv':'');\nvar p=B[i];if(p){d.textContent=G[p.toUpperCase()]+'\\uFE0E';d.style.color=p===p.toUpperCase()?'#fff':'#111'}\nd.onclick=(function(i){return function(){click(i)}})(i);bd.appendChild(d)}status()}\nfunction status(){var ls=legal(B,turn),c=chk(B,turn),t=document.getElementById('st');\nif(!ls.length){over=true;t.textContent=c?'Schachmatt \u2013 '+(turn==='w'?'Schwarz':'Wei\u00df')+' gewinnt!':'Patt \u2013 Unentschieden'}\nelse t.textContent=(turn==='w'?'Wei\u00df':'Schwarz')+' ist am Zug'+(c?' \u2013 Schach!':'')}\nfunction click(i){if(over||(vsAI&&turn==='b'))return;var p=B[i];\nif(sel!==null){var m=legal(B,turn).filter(function(m){return m[0]===sel&&m[1]===i})[0];if(m){play(m);return}}\nsel=(p&&(p===p.toUpperCase())===(turn==='w'))?i:null;draw()}\nfunction play(m){B=mk(B,m);turn=turn==='w'?'b':'w';sel=null;draw();\nif(!over&&vsAI&&turn==='b')setTimeout(function(){var a=ai();if(a&&a.length)play(a)},350)}\ndocument.getElementById('n').onclick=setup;\ndocument.getElementById('m').onclick=function(){vsAI=!vsAI;this.textContent=vsAI?'Gegen Computer':'Zu zweit';setup()};\nsetup();\n</script>\n",
  "Aschenburg.html": "<!doctype html><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,user-scalable=no\"><title>Aschenburg</title>\n<style>html,body{margin:0;height:100%;overflow:hidden;background:#15110f;touch-action:none;user-select:none;-webkit-user-select:none}canvas{display:block}\n.b{position:fixed;bottom:16px;width:90px;height:90px;border-radius:50%;border:0;background:#fff3;color:#fff;font-size:16px}</style>\n<canvas id=\"c\"></canvas><button class=\"b\" id=\"A\" style=\"right:16px\">Schlag</button><button class=\"b\" id=\"R\" style=\"right:120px\">Rolle</button>\n<script>\nvar cv=document.getElementById('c'),x=cv.getContext('2d');function fit(){cv.width=innerWidth;cv.height=innerHeight}fit();onresize=fit;\nvar P,E,over,fx=0,fy=1;\nfunction init(){P={x:cv.width/2,y:cv.height/2,hp:100,st:100,roll:0,atk:0,tx:null,ty:null};E=[];\nfor(var i=0;i<3;i++)E.push({x:i%2?cv.width-40:40,y:80+i*130,hp:60,w:0,cd:1+i*.6});over=0}\ninit();\ncv.addEventListener('pointerdown',function(e){if(over){init();return}P.tx=e.clientX;P.ty=e.clientY});\ncv.addEventListener('pointermove',function(e){if(P.tx!==null){P.tx=e.clientX;P.ty=e.clientY}});\nonpointerup=function(){P.tx=null};\ndocument.getElementById('A').onpointerdown=function(e){e.stopPropagation();if(P.st>=25&&P.atk<=0){P.st-=25;P.atk=.25;E.forEach(function(m){if(Math.hypot(m.x-P.x,m.y-P.y)<75)m.hp-=30})}};\ndocument.getElementById('R').onpointerdown=function(e){e.stopPropagation();if(P.st>=30&&P.roll<=0){P.st-=30;P.roll=.35}};\nfunction step(d){if(over)return;\nvar sp=P.roll>0?420:150;if(P.tx!==null){var dx=P.tx-P.x,dy=P.ty-P.y,l=Math.hypot(dx,dy);if(l>8){fx=dx/l;fy=dy/l}if(l>8||P.roll>0){P.x+=fx*sp*d;P.y+=fy*sp*d}}else if(P.roll>0){P.x+=fx*sp*d;P.y+=fy*sp*d}\nP.roll-=d;P.atk-=d;if(P.roll<=0&&P.atk<=0)P.st=Math.min(100,P.st+22*d);\nE=E.filter(function(m){return m.hp>0});\nE.forEach(function(m){var dx=P.x-m.x,dy=P.y-m.y,l=Math.hypot(dx,dy);m.cd-=d;\nif(m.w>0){m.w-=d;if(m.w<=0){if(l<75&&P.roll<=0)P.hp-=20;m.cd=1.6}}\nelse if(l>55){m.x+=dx/l*60*d;m.y+=dy/l*60*d}else if(m.cd<=0)m.w=.6});\nif(P.hp<=0)over=1;if(!E.length)over=2}\nvar last=0;function loop(t){var d=Math.min(.05,(t-last)/1000);last=t;step(d);\nx.fillStyle='#1d1713';x.fillRect(0,0,cv.width,cv.height);x.font='44px serif';x.textAlign='center';\nE.forEach(function(m){if(m.w>0){x.fillStyle='#f33a';x.beginPath();x.arc(m.x,m.y-10,45,0,7);x.fill()}x.fillText('\ud83c\udf5f',m.x,m.y)});\nx.globalAlpha=P.roll>0?.5:1;x.fillText('\ud83c\udf57',P.x,P.y);x.globalAlpha=1;\nif(P.atk>0){x.strokeStyle='#fff';x.lineWidth=4;x.beginPath();x.arc(P.x,P.y-10,60,0,7);x.stroke()}\nx.fillStyle='#a22';x.fillRect(16,16,P.hp*2,14);x.fillStyle='#2a4';x.fillRect(16,36,P.st*2,10);\nif(over){x.fillStyle='#000a';x.fillRect(0,0,cv.width,cv.height);x.fillStyle=over==1?'#b11':'#e8c25a';x.font='bold 56px serif';\nx.fillText(over==1?'YOU DIED':'FEUERSTELLE ENTZ\u00dcNDET',cv.width/2,cv.height/2);x.font='20px sans-serif';x.fillStyle='#ddd';x.fillText('Tippe zum Neustart',cv.width/2,cv.height/2+40)}\nrequestAnimationFrame(loop)}requestAnimationFrame(loop);\n</script>\n",
  "Huzz-Klicker.html": "<!doctype html><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,user-scalable=no\"><title>Huzz-Klicker</title>\n<style>body{margin:0;background:#2b1b3a;color:#fff;font-family:sans-serif;text-align:center;touch-action:manipulation;user-select:none;-webkit-user-select:none}\n#n{font-size:150px;cursor:pointer;position:relative;display:inline-block;margin-top:16px}#n:active{transform:scale(.9)}\nbutton{font-size:17px;padding:12px;margin:5px;border:0;border-radius:8px;background:#7c3aed;color:#fff}button:disabled{opacity:.4}\n.f{position:absolute;left:50%;top:0;font:bold 20px sans-serif;color:#ffd54a;pointer-events:none;white-space:nowrap;animation:u .9s forwards}\n@keyframes u{to{transform:translate(-50%,-80px);opacity:0}}</style>\n<h2 id=\"s\"></h2><div>Ziel: 10.000.000 huss huss huss</div><div id=\"n\">\ud83c\udf57</div><p id=\"ps\"></p>\n<button id=\"a\"></button><button id=\"b\"></button>\n<script>\nvar h=0,pw=1,au=0,c1=25,c2=50,done=0,$=function(i){return document.getElementById(i)};\nfunction fmt(v){return Math.floor(v).toLocaleString('de-DE')}\nfunction ui(){$('s').textContent=fmt(h)+' huss';$('ps').textContent=fmt(pw)+' pro Klick \u00b7 '+fmt(au)+' pro Sekunde';\n$('a').textContent='Mehr Huss x2 ('+fmt(c1)+')';$('a').disabled=h<c1;$('b').textContent='Pommes-Helfer +5/s ('+fmt(c2)+')';$('b').disabled=h<c2;\nif(h>=1e7&&!done){done=1;$('s').textContent='\ud83c\udf89 GEWONNEN! 10 Millionen huss huss huss!'}}\n$('n').onclick=function(){if(done)return;h+=pw;var f=document.createElement('span');f.className='f';f.textContent='huss huss huss';$('n').appendChild(f);setTimeout(function(){f.remove()},900);ui()};\n$('a').onclick=function(){h-=c1;pw*=2;c1=Math.ceil(c1*2.2);ui()};\n$('b').onclick=function(){h-=c2;au+=5;c2=Math.ceil(c2*1.6);ui()};\nsetInterval(function(){if(!done){h+=au/10;ui()}},100);ui();\n</script>\n",
  "Jupiter-Incident.html": "<!doctype html><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,user-scalable=no\"><title>Jupiter Incident 2011</title>\n<style>body{margin:0;background:#0b0d1a;color:#cfe;font-family:monospace;text-align:center;touch-action:manipulation;user-select:none;-webkit-user-select:none}\n#j{font-size:130px;cursor:pointer;display:inline-block;margin-top:14px}#j:active{transform:scale(.92)}\nbutton{font-size:16px;padding:12px;margin:5px;border:0;border-radius:8px;background:#2563eb;color:#fff}button:disabled{opacity:.4}\n#l{text-align:left;max-width:560px;margin:10px auto;padding:10px;font-size:14px;height:30vh;overflow:auto;background:#000a;border-radius:8px}</style>\n<h2 id=\"k\"></h2><div>Mission Odyssey 9: 1.000 Keys abbauen</div><div id=\"j\">\ud83e\ude90</div><p id=\"p\"></p>\n<button id=\"a\"></button><button id=\"b\"></button><div id=\"l\"></div>\n<script>\nvar k=0,pw=1,au=0,c1=15,c2=40,m=0,win=0,$=function(i){return document.getElementById(i)};\nvar L=['Odyssey 9: Landung auf Jupiter-Orbit best\u00e4tigt.','O. Algo: Kies-Reserve bei 12 Prozent. Bitte antworten.','Odyssey 9: Notruf Nr. 3. Bohrkopf h\u00e4ngt fest.','O. Algo: Ich habe die Keys gez\u00e4hlt. Es sind nicht genug.','Odyssey 9: Notruf Nr. 7. Bitte Houston, h\u00f6rt ihr uns?','O. Algo: Weiter bohren. Weiter bohren. Weiter bohren.'];\nfunction ui(){$('k').textContent=Math.floor(k)+' Keys';$('p').textContent=pw+' pro Klick \u00b7 '+au+' pro Sekunde';\n$('a').textContent='Bohrkopf +1 ('+c1+')';$('a').disabled=k<c1;$('b').textContent='Drohne +2/s ('+c2+')';$('b').disabled=k<c2;\nif(k>=1000&&!win){win=1;log('Odyssey 9: MISSION ERF\u00dcLLT. 1.000 Keys im Lager. \ud83c\udf89')}}\nfunction log(s){var d=document.createElement('div');d.textContent='> '+s;$('l').appendChild(d);$('l').scrollTop=1e9}\n$('j').onclick=function(){k+=pw;if(k>=(m+1)*40&&m<L.length){log(L[m++])}ui()};\n$('a').onclick=function(){k-=c1;pw++;c1=Math.ceil(c1*1.5);ui()};\n$('b').onclick=function(){k-=c2;au+=2;c2=Math.ceil(c2*1.6);ui()};\nsetInterval(function(){k+=au/10;if(k>=(m+1)*40&&m<L.length)log(L[m++]);ui()},100);log('Odyssey 9: Systemstart. Keys abbauen.');ui();\n</script>\n",
  "Nugget-Rettung.html": "<!doctype html><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,user-scalable=no\"><title>Nugget-Rettung</title>\n<style>body{margin:0;background:#1a1410;color:#f3e6d0;font-family:Georgia,serif;padding:20px;max-width:620px;margin:auto}\np{font-size:20px;line-height:1.5}button{display:block;width:100%;font-size:18px;padding:14px;margin:10px 0;border:0;border-radius:8px;background:#b45309;color:#fff}</style>\n<p id=\"t\"></p><div id=\"o\"></div>\n<script>\nvar S={\nstart:{t:'\ud83c\udf57 Du bist ein kleines Chicken Nugget. Gestern Abend haben die Pommes-Menschen deine Frau Nuggetta entf\u00fchrt. Vor dir liegt die Stra\u00dfe zur Pommes-Festung.',o:[['Direkt zum Haupttor','tor'],['Heimlich durch den Ketchup-Graben','graben']]},\ntor:{t:'Am Tor stehen zwei Pommes-Wachen. Sie haben dich noch nicht bemerkt.',o:[['Frontal angreifen','tot'],['Mit einem Dip ablenken','dip']]},\ngraben:{t:'Der Ketchup-Graben ist klebrig, aber still. Am Ende f\u00fchrt eine Leiter nach oben und ein Rohr nach rechts.',o:[['Leiter hinauf','turm'],['Durch das Rohr','keller']]},\ndip:{t:'Die Wachen st\u00fcrzen sich auf den Dip. Du schl\u00fcpfst ins Innere der Festung.',o:[['Weiter nach oben','turm']]},\nkeller:{t:'Im Keller findest du eine knusprige R\u00fcstung aus Paniermehl. Sie ist stark, aber laut.',o:[['R\u00fcstung anlegen, ab nach oben','turm2']]},\nturm:{t:'Im Turm wartet der Pommes-K\u00f6nig. Hinter ihm sitzt Nuggetta in einem K\u00e4fig aus Spaghetti.',o:[['Ihn herausfordern','tot'],['Den K\u00e4fig heimlich \u00f6ffnen','ende']]},\nturm2:{t:'Mit der R\u00fcstung bist du fast unverwundbar. Der Pommes-K\u00f6nig l\u00e4sst dich passieren, bevor du auch nur k\u00e4mpfst.',o:[['Nuggetta befreien','ende']]},\ntot:{t:'Das war zu mutig. Die Pommes waren in der \u00dcberzahl. \u2620',o:[['Nochmal versuchen','start']]},\nende:{t:'\ud83d\udc9b Nuggetta ist frei! Gemeinsam flieht ihr in den Sonnenuntergang. ENDE.',o:[['Nochmal spielen','start']]}};\nfunction go(k){document.getElementById('t').textContent=S[k].t;var o=document.getElementById('o');o.innerHTML='';\nS[k].o.forEach(function(a){var b=document.createElement('button');b.textContent=a[0];b.onclick=function(){go(a[1])};o.appendChild(b)})}\ngo('start');\n</script>\n"
};
// Eingebaute Spiele + Dateien aus dem Ordner "games" (Datei im Ordner hat Vorrang)
const listGames = () => {
  let files = [];
  try { files = fs.readdirSync(GAMES_DIR).filter(f => /\.html?$/i.test(f)); } catch {}
  return [...new Set([...Object.keys(BUILTIN), ...files])].sort();
};
const PORT = process.env.PORT || 8080;

const HOME = String.raw`<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hub</title>
<style>
  body{font-family:sans-serif;margin:0;background:#111;color:#eee}
  nav{display:flex;gap:6px;padding:10px;background:#1c1c1c;position:sticky;top:0;z-index:5}
  nav button{flex:1;padding:12px;font-size:16px;border:0;border-radius:8px;background:#333;color:#eee}
  nav button.on{background:#7c3aed}
  .p{display:none;padding:10px}
  input{padding:10px;font-size:16px;width:65%;border-radius:8px;border:0}
  .go{padding:10px 16px;font-size:16px;border:0;border-radius:8px;background:#7c3aed;color:#fff;margin-right:6px}
  iframe{width:100%;border:0;border-radius:8px;background:#000;margin-top:10px}
  .tall{height:80vh}
  small{color:#999;display:block;margin-top:8px}
</style>
<nav>
  <button id="b-games" onclick="show('games')">Spiele</button>
  <button id="b-bloxd" onclick="show('bloxd')">Bloxd</button>
  <button id="b-tiktok" onclick="show('tiktok')">TikTok</button>
  <button id="b-web" onclick="show('web')">Web</button>
</nav>

<div class="p" id="p-games">
  <button class="go" onclick="game('blocks')">Block-Welt</button>
  <button class="go" onclick="game('snake')">Snake</button>
  <a class="go" href="https://bloxd.io" target="_blank" rel="noopener" style="text-decoration:none;display:inline-block">Bloxd.io</a>
  <span id="mine"></span>
  <small id="nogames" style="display:none">Eigene Spiele: lege HTML-Dateien in den Ordner "games" im Codespace, dann erscheinen sie hier als Buttons.</small>
  <iframe id="gf" class="tall" allowfullscreen></iframe>
</div>

<div class="p" id="p-bloxd">
  <a class="go" href="https://bloxd.io" target="_blank" rel="noopener" style="text-decoration:none;display:inline-block">In neuem Tab öffnen</a>
  <small>Falls unten nichts erscheint, lässt Bloxd das Einbetten nicht zu. Dann nimm den Button.</small>
  <iframe id="bf" class="tall" allow="fullscreen; autoplay; pointer-lock; gamepad" allowfullscreen></iframe>
</div>

<div class="p" id="p-tiktok">
  <input id="tt" placeholder="Link zu einem TikTok-Video">
  <button class="go" onclick="tiktok()">Play</button>
  <small id="ttmsg">Nutze den vollen Link, der "/video/1234..." enthält (nicht vm.tiktok.com).</small>
  <iframe id="ttv" class="tall"></iframe>
</div>

<div class="p" id="p-web">
  <form action="/go">
    <input name="url" placeholder="Suchbegriff oder Adresse">
    <button class="go">Los</button>
  </form>
  <small>Ohne Adresse wird mit DuckDuckGo gesucht. Weiterblättern in den Ergebnissen geht nicht, dafür den Suchbegriff genauer machen.</small>
</div>

<script>
function show(id){
  ['games','bloxd','tiktok','web'].forEach(function(t){
    document.getElementById('p-'+t).style.display = (t===id) ? 'block' : 'none';
    document.getElementById('b-'+t).className = (t===id) ? 'on' : '';
  });
  if (id === 'bloxd') bloxdLoad();
}
function bloxdLoad(){
  var f = document.getElementById('bf');
  if (!f.getAttribute('src')) f.src = 'https://bloxd.io';
}
function game(n){ document.getElementById('gf').src = '/game/' + n; }
function tiktok(){
  var m = document.getElementById('tt').value.match(/video\/(\d+)/);
  var msg = document.getElementById('ttmsg');
  if(!m){ msg.textContent = 'Kein gültiger Link. Er muss "/video/" und eine Zahl enthalten.'; return; }
  msg.textContent = '';
  document.getElementById('ttv').src = 'https://www.tiktok.com/embed/v2/' + m[1];
}
fetch('/games.json').then(function(r){ return r.json(); }).then(function(list){
  var box = document.getElementById('mine');
  if (!list.length) document.getElementById('nogames').style.display = 'block';
  list.forEach(function(n){
    var b = document.createElement('button');
    b.className = 'go';
    b.textContent = n.replace(/\.html?$/i, '');
    b.onclick = function(){ document.getElementById('gf').src = '/g/' + encodeURIComponent(n); };
    box.appendChild(b);
  });
}).catch(function(){});
show('games'); game('blocks');
</script>`;

// ---------- Spiel 1: Block-Welt (2D, abbauen und bauen) ----------
const BLOCKS = String.raw`<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<style>
  html,body{margin:0;height:100%;overflow:hidden;background:#78b7ff;touch-action:none;user-select:none;-webkit-user-select:none}
  canvas{display:block}
  .b{position:fixed;bottom:14px;width:72px;height:72px;border-radius:50%;border:0;background:#0007;color:#fff;font-size:28px;touch-action:none}
  #hb{position:fixed;top:8px;left:50%;transform:translateX(-50%);display:flex;gap:6px}
  #hb div{width:44px;height:44px;border:3px solid #fff7;border-radius:8px}
  #hb div.s{border-color:#fff;box-shadow:0 0 0 2px #0006}
  #t{position:fixed;top:60px;width:100%;text-align:center;color:#fff;font:14px sans-serif;text-shadow:0 1px 3px #000;pointer-events:none}
</style>
<canvas id="c"></canvas>
<div id="hb"></div>
<div id="t">Tippe auf einen Block zum Abbauen, auf freie Fläche zum Bauen</div>
<button class="b" id="L" style="left:14px">◀</button>
<button class="b" id="R" style="left:98px">▶</button>
<button class="b" id="J" style="right:14px">▲</button>
<script>
var cv = document.getElementById('c'), x = cv.getContext('2d');
function fit(){ cv.width = innerWidth; cv.height = innerHeight; }
fit(); onresize = fit;

var W = 240, H = 90, T = 32;
var COL = [null, '#4caf50', '#8d6e63', '#9e9e9e', '#6d4c41', '#e6d58a'];
var m = [], gh = [];
for (var i = 0; i < W; i++){
  m[i] = [];
  var h = 38 + Math.round(Math.sin(i/9)*4 + Math.sin(i/3.7)*1.5);
  gh[i] = h;
  for (var j = 0; j < H; j++){
    m[i][j] = j < h ? 0 : j == h ? 1 : j < h+4 ? 2 : 3;
  }
}
for (var i = 6; i < W-6; i += 11){
  for (var k = 1; k <= 4; k++) m[i][gh[i]-k] = 4;
  m[i][gh[i]-5] = 1;
}

function S(i, j){
  if (i < 0 || i >= W || j >= H) return true;
  if (j < 0) return false;
  return m[i][j] > 0;
}

var pw = .7, ph = 1.8;
var px = W/2, py = gh[W/2|0] - 3, vx = 0, vy = 0, og = false;
function hit(a, b){
  for (var i = Math.floor(a); i <= Math.floor(a+pw); i++)
    for (var j = Math.floor(b); j <= Math.floor(b+ph); j++)
      if (S(i, j)) return true;
  return false;
}

var key = {L:0, R:0, J:0};
function bind(id, k){
  var e = document.getElementById(id);
  e.addEventListener('pointerdown', function(ev){ key[k] = 1; ev.preventDefault(); });
  ['pointerup','pointerleave','pointercancel'].forEach(function(n){
    e.addEventListener(n, function(){ key[k] = 0; });
  });
}
bind('L','L'); bind('R','R'); bind('J','J');
onkeydown = function(e){
  var k = e.key;
  if (k=='a'||k=='ArrowLeft') key.L = 1;
  if (k=='d'||k=='ArrowRight') key.R = 1;
  if (k=='w'||k==' '||k=='ArrowUp') key.J = 1;
};
onkeyup = function(e){
  var k = e.key;
  if (k=='a'||k=='ArrowLeft') key.L = 0;
  if (k=='d'||k=='ArrowRight') key.R = 0;
  if (k=='w'||k==' '||k=='ArrowUp') key.J = 0;
};

var sel = 1, hb = document.getElementById('hb');
for (var n = 1; n <= 5; n++){
  (function(n){
    var d = document.createElement('div');
    d.style.background = COL[n];
    d.onpointerdown = function(ev){ sel = n; draw(); ev.stopPropagation(); };
    hb.appendChild(d);
  })(n);
}
function draw(){
  for (var n = 0; n < 5; n++) hb.children[n].className = (n+1 == sel) ? 's' : '';
}
draw();

var camx = 0, camy = 0;
cv.addEventListener('pointerdown', function(e){
  var tx = Math.floor((e.clientX + camx) / T), ty = Math.floor((e.clientY + camy) / T);
  if (tx < 0 || tx >= W || ty < 0 || ty >= H) return;
  var dx = tx + .5 - (px + pw/2), dy = ty + .5 - (py + ph/2);
  if (dx*dx + dy*dy > 36) return;
  if (m[tx][ty] > 0){ m[tx][ty] = 0; }
  else {
    m[tx][ty] = sel;
    if (hit(px, py)) m[tx][ty] = 0;
  }
});

var dt = 1/60;
function step(){
  vx = (key.R - key.L) * 5;
  vy += 30 * dt;
  if (key.J && og) vy = -11;
  px += vx * dt; if (hit(px, py)) px -= vx * dt;
  py += vy * dt; og = false;
  if (hit(px, py)){ py -= vy * dt; if (vy > 0) og = true; vy = 0; }
}
function render(){
  x.fillStyle = '#78b7ff'; x.fillRect(0, 0, cv.width, cv.height);
  camx = px*T + pw*T/2 - cv.width/2;
  camy = py*T + ph*T/2 - cv.height/2;
  var i0 = Math.max(0, Math.floor(camx/T)), i1 = Math.min(W-1, Math.ceil((camx+cv.width)/T));
  var j0 = Math.max(0, Math.floor(camy/T)), j1 = Math.min(H-1, Math.ceil((camy+cv.height)/T));
  for (var i = i0; i <= i1; i++)
    for (var j = j0; j <= j1; j++){
      var b = m[i][j];
      if (b){ x.fillStyle = COL[b]; x.fillRect(i*T - camx, j*T - camy, T-1, T-1); }
    }
  x.fillStyle = '#e53935';
  x.fillRect(px*T - camx, py*T - camy, pw*T, ph*T);
}
function loop(){ step(); render(); requestAnimationFrame(loop); }
loop();
</script>`;

// ---------- Spiel 2: Snake ----------
const SNAKE = String.raw`<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<style>
  html,body{margin:0;height:100%;background:#111;color:#fff;font-family:sans-serif;text-align:center;touch-action:none}
  canvas{background:#222;margin-top:8px;max-width:96vw;max-height:80vh;border-radius:8px}
</style>
<div id="s">Punkte: 0 – wische oder nutze die Pfeiltasten</div>
<canvas id="c" width="400" height="400"></canvas>
<script>
var c = document.getElementById('c'), x = c.getContext('2d'), N = 20, Z = 20;
var sn, d, nd, f, sc;
function reset(){
  sn = [{x:10, y:10}]; d = nd = {x:1, y:0}; sc = 0;
  document.getElementById('s').textContent = 'Punkte: 0 – wische oder nutze die Pfeiltasten';
  food();
}
function food(){
  do { f = {x: Math.floor(Math.random()*N), y: Math.floor(Math.random()*N)}; }
  while (sn.some(function(p){ return p.x == f.x && p.y == f.y; }));
}
function tick(){
  d = nd;
  var h = {x: (sn[0].x + d.x + N) % N, y: (sn[0].y + d.y + N) % N};
  if (sn.some(function(p){ return p.x == h.x && p.y == h.y; })){ reset(); return; }
  sn.unshift(h);
  if (h.x == f.x && h.y == f.y){ sc++; food(); document.getElementById('s').textContent = 'Punkte: ' + sc; }
  else sn.pop();
  draw();
}
function draw(){
  x.clearRect(0, 0, 400, 400);
  x.fillStyle = '#f44'; x.fillRect(f.x*Z, f.y*Z, Z-1, Z-1);
  x.fillStyle = '#4f4';
  sn.forEach(function(p){ x.fillRect(p.x*Z, p.y*Z, Z-1, Z-1); });
}
function dir(a, b){
  if (a && d.x == 0) nd = {x:a, y:0};
  if (b && d.y == 0) nd = {x:0, y:b};
}
onkeydown = function(e){
  if (e.key == 'ArrowLeft'  || e.key == 'a') dir(-1, 0);
  if (e.key == 'ArrowRight' || e.key == 'd') dir(1, 0);
  if (e.key == 'ArrowUp'    || e.key == 'w') dir(0, -1);
  if (e.key == 'ArrowDown'  || e.key == 's') dir(0, 1);
};
var sx, sy;
document.addEventListener('pointerdown', function(e){ sx = e.clientX; sy = e.clientY; });
document.addEventListener('pointerup', function(e){
  var dx = e.clientX - sx, dy = e.clientY - sy;
  if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
  if (Math.abs(dx) > Math.abs(dy)) dir(dx > 0 ? 1 : -1, 0);
  else dir(0, dy > 0 ? 1 : -1);
});
reset(); draw();
setInterval(tick, 120);
</script>`;

const errPage = (msg) => `<!doctype html><meta charset="utf-8">
<body style="font-family:sans-serif;max-width:500px;margin:60px auto;padding:0 16px">
<h3>Fehler</h3><p>${msg}</p><p><a href="/">Zurück</a></p></body>`;

const toProxy = (u, base) => {
  try { return "/go?url=" + encodeURIComponent(new URL(u, base).href); }
  catch { return u; }
};

http.createServer(async (req, res) => {
  const q = new URL(req.url, "http://localhost");

  if (q.pathname === "/games.json") {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    return res.end(JSON.stringify(listGames()));
  }

  if (q.pathname.startsWith("/g/")) {
    let name = "";
    try { name = path.basename(decodeURIComponent(q.pathname.slice(3))); } catch {}
    if (!name || !listGames().includes(name)) { res.statusCode = 404; return res.end("Spiel nicht gefunden"); }
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    const fp = path.join(GAMES_DIR, name);
    return res.end(fs.existsSync(fp) ? fs.readFileSync(fp) : BUILTIN[name]);
  }

  if (q.pathname === "/game/blocks" || q.pathname === "/game/snake") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.end(q.pathname === "/game/blocks" ? BLOCKS : SNAKE);
  }

  if (q.pathname !== "/go") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.end(HOME);
  }

  let target = (q.searchParams.get("url") || "").trim();
  if (!target) { res.statusCode = 302; res.setHeader("Location", "/"); return res.end(); }
  // Adresse oder Suchbegriff? Alles, was keine Adresse ist, wird gesucht (DuckDuckGo, ohne JavaScript)
  const looksUrl = /^(https?:\/\/\S+|[^\s\/]+\.[a-z]{2,}(:\d+)?(\/\S*)?)$/i.test(target);
  if (!looksUrl) target = "https://html.duckduckgo.com/html/?q=" + encodeURIComponent(target);
  else if (!/^https?:\/\//i.test(target)) target = "https://" + target;

  try {
    const r = await fetch(target, {
      headers: {
        "user-agent": req.headers["user-agent"] || "Mozilla/5.0",
        "accept-language": req.headers["accept-language"] || "de",
      },
    });
    const type = r.headers.get("content-type") || "";
    res.statusCode = r.status;
    res.setHeader("Content-Type", type);

    if (type.includes("text/html")) {
      let html = await r.text();
      html = html.replace(/(href|src|action)=("|')(.*?)\2/gi, (m, a, qt, v) =>
        /^(#|javascript:|data:|mailto:)/i.test(v) ? m : `${a}=${qt}${toProxy(v, r.url)}${qt}`
      );
      res.end(html);
    } else {
      res.end(Buffer.from(await r.arrayBuffer()));
    }
  } catch (e) {
    res.statusCode = 502;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(errPage("Fehler: " + e.message));
  }
}).listen(PORT, "0.0.0.0", () => console.log("Läuft auf Port " + PORT));
