// Native bridge queries only the fixed VRG inventory, without credentials.
const style = document.createElement('style');
style.textContent = `
[hidden]{display:none!important}
#stage#stage{padding:15vh 14vw 16vh!important}
#stage header{height:12vh;margin:0 0 2vh;align-items:center}
#stage .time{font-size:6vh;letter-spacing:-2px}#stage .date{font-size:1.6vh;margin-top:1vh}
#stage .grid{height:52vh;grid-template-rows:repeat(3,minmax(0,1fr));gap:1vh}
#stage .card{min-height:0;padding:1vh 1vw;border-radius:10px;overflow:hidden}
#stage .label{font-size:1.45vh;gap:4px}#stage .source{font-size:1vh;padding:3px 5px}
#stage .value{font-size:2.5vh;margin-top:.6vh;letter-spacing:-.4px}
#stage .change{font-size:1.3vh;margin-top:.4vh}#stage .sub{font-size:1vh;margin-top:.3vh}
#stage .periods{font-size:.9vh;margin-top:.4vh}#stage .periods span{padding:2px 0}
#stage .city{font-size:2.3vh}#stage .weather-temp{font-size:3.6vh}#stage .weather-text{font-size:1.5vh;max-width:22vw}
#stage .weather-sprite{width:5vw;height:7vh;font-size:5vh}
#stage .server-grid{gap:.8vh}#stage .server{padding:.8vh 1vw;font-size:1.7vh}#stage .server small{font-size:1.2vh;margin-top:.4vh}
#stage h2{font-size:2.4vh;margin:.5vh 0}#stage footer{bottom:13vh!important}
body::after{content:'';position:fixed;inset:0;background:url('vice-frame.png') center/100% 100% no-repeat;pointer-events:none;z-index:5}
#stage{padding:7vh 14vw 9vh!important} .time{font-size:clamp(35px,5vw,76px)}
.grid{gap:9px}.card{min-height:0;padding:10px 12px}.value{font-size:clamp(18px,2vw,32px);margin-top:10px}
.label{font-size:clamp(10px,1vw,17px)}.source{font-size:9px}.periods{font-size:9px}
header{margin-bottom:16px}.date{font-size:16px}.city{font-size:22px}.weather-text{font-size:14px}.weather-temp{font-size:32px}
.weather-sprite{background-image:none!important;display:grid;place-items:center;font-size:54px;width:68px;height:68px}
.server-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.server{padding:12px 16px;background:#15102bd9;border-left:3px solid #ffc28a;border-radius:8px;display:flex;justify-content:space-between;font-size:16px}.server small{display:block;color:#aab4c4;margin-top:5px;font-size:12px}.server.good{border-color:#6ce4bd}.server b{color:#6ce4bd}.server.unknown b{color:#ffc28a}#view-tabs{position:fixed;bottom:6vh;left:35%;right:35%;display:flex;justify-content:center;gap:12px;z-index:6}#view-tabs button{color:#fff;background:#221a3de6;border:1px solid #aa80be;border-radius:18px;padding:8px 18px;font-size:14px}#view-tabs button:focus{outline:2px solid #77eddb}footer{left:15vw!important;right:15vw!important;bottom:9vh!important;font-size:10px!important}
`;
document.head.appendChild(style);
const serverScreen = document.createElement('section');
serverScreen.hidden=true;serverScreen.innerHTML='<h2>Серверы VRG</h2><p style="color:#b4a9cc;font-size:12px">ICMP с телевизора · доступность узла, без проверки VPN-туннеля</p><div class="server-grid"></div><p id="server-time" style="font-size:12px;color:#b4a9cc">Ожидание замера…</p>';
document.getElementById('stage').appendChild(serverScreen);
const tabs=document.createElement('nav');tabs.id='view-tabs';tabs.innerHTML='<button>Рынки</button><button>Серверы VRG</button>';document.body.appendChild(tabs);
let page=0;
function showPage(n){page=n;document.querySelector('.grid').hidden=!!n;serverScreen.hidden=!n;}
tabs.children[0].onclick=()=>showPage(0);tabs.children[1].onclick=()=>showPage(1);
document.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){showPage(1-page);e.preventDefault();}});
setInterval(()=>showPage(1-page),45000);
function serversRefresh(){
 if(!window.VRGBridge)return;
 try{const data=JSON.parse(VRGBridge.snapshot());const grid=serverScreen.querySelector('.server-grid');grid.replaceChildren();data.servers.forEach(s=>{const card=document.createElement('div');card.className='server '+(s.ms!==null?'good':'unknown');const label=document.createElement('span');label.textContent=s.name;const sub=document.createElement('small');sub.textContent=s.host+' · '+s.protocol;label.appendChild(sub);const value=document.createElement('b');value.textContent=s.ms!==null?s.ms.toFixed(1)+' мс':'Нет ответа ICMP';card.append(label,value);grid.appendChild(card);});document.getElementById('server-time').textContent='Замер '+new Date(data.checkedAt).toLocaleTimeString('ru-RU');}catch(e){document.getElementById('server-time').textContent='Замер недоступен';}
}
const oldWeather=renderWeather;
renderWeather=function(w){oldWeather(w);const c=w.weather_code;document.getElementById('weather-sprite').textContent=c===0?'☀':c<=3?'☁':c>=95?'ϟ':c>=71&&c<=86?'❄':'☂';};
if(cache.weather)renderWeather(cache.weather);
setTimeout(serversRefresh,1500);setInterval(serversRefresh,60000);

// Equal 22px inset from the transparent frame aperture, independent of resolution.
const layoutStyle=document.createElement('style');
layoutStyle.textContent=`
#stage#stage{position:fixed;left:calc(12.5vw + 22px);right:calc(12.5vw + 22px);top:calc(12.3vh + 22px);bottom:calc(12.3vh + 22px);width:auto;height:auto;padding:0!important;transform:none!important;display:flex;flex-direction:column;gap:1.8vh}
#stage header{flex:0 0 11vh;height:auto;margin:0}#stage .grid{flex:1;min-height:0;height:auto;gap:.9vh}
#stage .card{padding:.9vh .9vw;position:relative}#stage footer{position:static;flex:0 0 2vh;font-size:1.05vh!important;align-items:center;color:#aab8ca}
#stage .quote-time{position:absolute;right:.9vw;top:3.7vh;font-size:.9vh;color:#c1b4cf;margin:0}
#stage .label>span:first-child{display:flex;align-items:center;gap:6px}.coin-icon{width:2.2vh;height:2.2vh;display:inline-grid;place-items:center;border:1px solid #ffffff50;border-radius:50%;font-size:1.5vh;color:#ffd2a6;flex:none}
.refresh-panel{flex:0 0 3vh;display:flex;gap:12px;align-items:center;font-size:1.1vh;color:#c5c6e2}.refresh-track{height:5px;border-radius:5px;background:#ffffff20;flex:1;overflow:hidden}.refresh-fill{height:100%;width:0;background:linear-gradient(90deg,#ffb69e,#dd86e9,#6ae9dd);border-radius:5px;transition:width 1s linear}
#view-tabs button[aria-current=true]{border-color:#82ebdc;background:#3a2854}#view-tabs button{padding:7px 16px}
`;
document.head.appendChild(layoutStyle);
const symbols=['₿','Ξ','◇','◎','✕','Ð','◈','₽','▥','▧','ϟ'];
document.querySelectorAll('.card .label>span:first-child').forEach((label,i)=>{const icon=document.createElement('i');icon.className='coin-icon';icon.textContent=symbols[i]||'◈';icon.style.fontStyle='normal';label.prepend(icon);});
const refreshPanel=document.createElement('div');refreshPanel.className='refresh-panel';refreshPanel.innerHTML='<span>↻ Следующее обновление</span><div class="refresh-track"><div class="refresh-fill"></div></div><span class="refresh-countdown"></span>';
document.getElementById('stage').appendChild(refreshPanel);
const refreshPeriod=900000;let refreshDeadline=Date.now()+refreshPeriod;
function renderRefreshProgress(){const now=Date.now();if(now>=refreshDeadline)refreshDeadline+=Math.ceil((now-refreshDeadline+1)/refreshPeriod)*refreshPeriod;const remain=Math.max(0,refreshDeadline-now);const seconds=Math.ceil(remain/1000);refreshPanel.querySelector('.refresh-countdown').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');refreshPanel.querySelector('.refresh-fill').style.width=((1-remain/refreshPeriod)*100)+'%';Array.from(tabs.children).forEach((button,i)=>button.setAttribute('aria-current',String(i===page)));}
renderRefreshProgress();setInterval(renderRefreshProgress,1000);
document.querySelector('footer>span:last-child').textContent='◉ Рынки · 15 мин / серверы · 1 мин';
