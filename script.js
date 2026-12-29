const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "apexjournal_trades_v1";
let trades = [];
try { trades = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); if (!Array.isArray(trades)) trades = []; } catch { trades = []; }

const money = n => (n < 0 ? "-$" + Math.abs(n).toFixed(2) : "$" + n.toFixed(2));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const outcome = t => Number(t.pnl) > 0 ? "win" : Number(t.pnl) < 0 ? "loss" : "be";
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(trades));
const dateFormat = d => d ? new Date(d + "T00:00:00").toLocaleDateString(undefined,{day:"2-digit",month:"short",year:"numeric"}) : "—";

function showToast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
function openModal(){ $("tradeModal").classList.add("open"); $("tradeModal").setAttribute("aria-hidden","false"); $("tradeForm").date.value=new Date().toISOString().slice(0,10); setTimeout(()=>$("tradeForm").instrument.focus(),50);}
function closeModal(){ $("tradeModal").classList.remove("open"); $("tradeModal").setAttribute("aria-hidden","true"); $("tradeForm").reset();}
["addTradeTop","addTradeList","emptyAdd"].forEach(id=>$(id).addEventListener("click",openModal));
$("closeModal").addEventListener("click",closeModal); $("cancelModal").addEventListener("click",closeModal);
$("tradeModal").addEventListener("click",e=>{if(e.target===$("tradeModal"))closeModal()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});

$("tradeForm").addEventListener("submit",e=>{
  e.preventDefault(); const f=new FormData(e.currentTarget);
  const trade={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),instrument:f.get("instrument").trim().toUpperCase(),direction:f.get("direction"),date:f.get("date"),pnl:Number(f.get("pnl")),entry:f.get("entry"),exit:f.get("exit"),rr:Number(f.get("rr")||0),strategy:f.get("strategy").trim(),notes:f.get("notes").trim()};
  if(!trade.instrument || !trade.date || !Number.isFinite(trade.pnl)){showToast("Please complete the required fields.");return;}
  trades.push(trade); save(); closeModal(); render(); showToast("Trade saved to your journal.");
});

function renderRows(list, target, includePrice=false){
  target.innerHTML=list.map(t=>`<tr>
    <td class="instrument">${esc(t.instrument)}</td><td class="direction">${esc(t.direction)}</td><td>${dateFormat(t.date)}</td>
    ${includePrice?`<td>${t.entry?esc(t.entry):"—"}</td><td>${t.exit?esc(t.exit):"—"}</td>`:""}
    <td class="result ${Number(t.pnl)>0?"positive":Number(t.pnl)<0?"negative":"muted"}">${money(Number(t.pnl))}</td>
    ${includePrice?`<td>${Number(t.rr)?Number(t.rr).toFixed(2)+"R":"—"}</td><td><button class="delete-btn" data-delete="${esc(t.id)}" aria-label="Delete trade">×</button></td>`:`<td class="muted">${esc(t.strategy||t.notes||"—").slice(0,38)}</td>`}
  </tr>`).join("");
}
function drawChart(sorted){
  const canvas=$("equityChart"), ctx=canvas.getContext("2d"), rect=canvas.getBoundingClientRect(), dpr=window.devicePixelRatio||1;
  canvas.width=Math.max(1,rect.width*dpr);canvas.height=Math.max(1,rect.height*dpr);ctx.scale(dpr,dpr);
  const w=rect.width,h=rect.height,p={l:12,r:12,t:15,b:25};
  ctx.clearRect(0,0,w,h);ctx.font="10px DM Sans";ctx.strokeStyle="#26354e";ctx.fillStyle="#71819a";ctx.lineWidth=1;
  for(let i=0;i<4;i++){let y=p.t+(h-p.t-p.b)*i/3;ctx.beginPath();ctx.moveTo(p.l,y);ctx.lineTo(w-p.r,y);ctx.stroke();}
  if(!sorted.length){$("chartEmpty").style.display="flex";return;}
  $("chartEmpty").style.display="none";
  let cumulative=0;const vals=[0,...sorted.map(t=>{cumulative+=Number(t.pnl);return cumulative;})];
  let min=Math.min(0,...vals),max=Math.max(0,...vals);if(min===max){min-=1;max+=1;}
  const x=i=>p.l+(w-p.l-p.r)*i/(vals.length-1), y=v=>p.t+(h-p.t-p.b)*(max-v)/(max-min);
  ctx.beginPath();vals.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.lineTo(x(vals.length-1),h-p.b);ctx.lineTo(x(0),h-p.b);ctx.closePath();ctx.fillStyle="rgba(111,145,255,.12)";ctx.fill();
  ctx.beginPath();vals.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));ctx.strokeStyle="#8ba7ff";ctx.lineWidth=2.5;ctx.stroke();
  ctx.fillStyle="#8291aa";ctx.fillText(money(max),p.l,p.t+2);ctx.fillText(money(min),p.l,h-4);
}
function render(){
  const count=trades.length,wins=trades.filter(t=>outcome(t)==="win").length,losses=trades.filter(t=>outcome(t)==="loss").length,be=count-wins-losses;
  const pnl=trades.reduce((s,t)=>s+Number(t.pnl),0),rr=trades.filter(t=>Number(t.rr)>0);
  $("netPnl").textContent=money(pnl);$("netPnl").className=pnl>0?"positive":pnl<0?"negative":"";
  $("winRate").textContent=(count?wins/count*100:0).toFixed(1)+"%";$("winCaption").textContent=`${wins} wins · ${losses} losses`;
  $("totalTrades").textContent=count;$("avgRR").textContent=(rr.length?rr.reduce((s,t)=>s+Number(t.rr),0)/rr.length:0).toFixed(2)+"R";
  $("donutTotal").textContent=count;$("legendWins").textContent=wins;$("legendLosses").textContent=losses;$("legendBE").textContent=be;
  const pct=count?wins/count*100:0,lp=count?losses/count*100:0;
  $("outcomeDonut").style.background=`conic-gradient(#38d6a0 0 ${pct}%, #ff7185 ${pct}% ${pct+lp}%, #68768d ${pct+lp}% 100%)`;
  const sorted=[...trades].sort((a,b)=>a.date.localeCompare(b.date));drawChart(sorted);
  const recent=[...trades].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
  renderRows(recent,$("recentBody"));$("recentEmpty").classList.toggle("show",!count);
  const grossProfit=trades.filter(t=>Number(t.pnl)>0).reduce((s,t)=>s+Number(t.pnl),0),grossLoss=Math.abs(trades.filter(t=>Number(t.pnl)<0).reduce((s,t)=>s+Number(t.pnl),0));
  $("bestTrade").textContent=money(count?Math.max(...trades.map(t=>Number(t.pnl))):0);$("worstTrade").textContent=money(count?Math.min(...trades.map(t=>Number(t.pnl))):0);
  $("profitFactor").textContent=grossLoss? (grossProfit/grossLoss).toFixed(2):grossProfit?"∞":"—";$("avgResult").textContent=money(count?pnl/count:0);
  renderTradeList();
}
function renderTradeList(){
  const q=$("searchTrades").value.toLowerCase(),filter=$("resultFilter").value;
  const list=[...trades].sort((a,b)=>b.date.localeCompare(a.date)).filter(t=>(t.instrument.toLowerCase().includes(q)||(t.notes||"").toLowerCase().includes(q)||(t.strategy||"").toLowerCase().includes(q))&&(filter==="all"||outcome(t)===filter));
  renderRows(list,$("tradesBody"),true);$("tradesEmpty").classList.toggle("show",!list.length);
}
$("tradesBody").addEventListener("click",e=>{const id=e.target.dataset.delete;if(!id)return;if(confirm("Delete this trade from your journal?")){trades=trades.filter(t=>t.id!==id);save();render();showToast("Trade deleted.");}});
$("searchTrades").addEventListener("input",renderTradeList);$("resultFilter").addEventListener("change",renderTradeList);
document.querySelectorAll(".nav-link").forEach(btn=>btn.addEventListener("click",()=>switchView(btn.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(btn=>btn.addEventListener("click",()=>switchView(btn.dataset.goto)));
function switchView(view){
  document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active-view"));
  $(view+"View").classList.add("active-view");$("pageTitle").textContent=({overview:"Overview",trades:"Trade history",analytics:"Analytics"})[view];
  $("sidebar").classList.remove("open");if(view==="overview")setTimeout(()=>drawChart([...trades].sort((a,b)=>a.date.localeCompare(b.date))),20);
}
$("menuBtn").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
$("dateChip").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short",year:"numeric"});
$("todayLabel").textContent=new Date().toLocaleDateString(undefined,{month:"long",year:"numeric"}).toUpperCase()+" · TRADING WORKSPACE";
window.addEventListener("resize",()=>{if($("overviewView").classList.contains("active-view"))drawChart([...trades].sort((a,b)=>a.date.localeCompare(b.date)))});
render();
