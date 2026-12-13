const knots=[60,90,65,54,80,78,68,108],hands=[4,10,16,24,45,6,18,28]
function hull(t){return {t,name:ships[t],hold:cap[t],rig:0,oak:0,hp:100,on:true}}
function syncFleet(){
 if(!s.navy){let v=hull(s.lv);v.name=s.lv?ships[s.lv]:'晨曦号';v.hold=Math.max(v.hold,s.c,load());s.navy=[v]}
 s.lv=s.navy[0].t;s.c=convoy().reduce((n,v)=>n+v.hold,0)
}
function convoy(){return s.navy.filter(v=>v.on)}
function pace(v){return Math.round(knots[v.t]*(1+.1*v.rig)*(v.hp<35?.7:1))}
function fleetSpeed(){return Math.min(...convoy().map(pace))}
function daily(v){return Math.ceil(hands[v.t]/4)+Math.floor(cap[v.t]/100)}
function upkeep(){return convoy().reduce((n,v)=>n+daily(v),0)}
function wear(n){for(let v of convoy())v.hp=Math.max(1,v.hp-Math.ceil(n*2/(1+v.oak)))}
function hullQuote(v){return Math.floor((cost[v.t]+v.rig*900+v.oak*600+(v.hold-cap[v.t])*35)*.65*(.3+.007*v.hp))}
function paintHull(t){return '<div class="hullPic" style="background-position:'+t%4*100/3+'% '+Math.floor(t/4)*100+'%"></div>'}
function stats(v){return v.hold+' 吨 · 航速 '+pace(v)+'<br>水手 '+hands[v.t]+' 人 · '+daily(v)+' 金/天'}
function dockView(shop=false,msg=''){
 if(sailing)return
 const btn=(label,i,a,disabled=false)=>'<button '+(disabled?'disabled':'')+' onclick="refit('+i+',&quot;'+a+'&quot;)">'+label+'</button>'
 dockSummary.textContent=ports[s.p]+' · '+regions[s.p][0]+'　现金 '+s.g+' 金　出航 '+convoy().length+'/5　货舱 '+load()+'/'+s.c+' 吨　航速 '+fleetSpeed()+'　水手 '+convoy().reduce((n,v)=>n+hands[v.t],0)+' 人　养护与水手费 '+upkeep()+' 金/天'
 dockMsg.textContent=shop?'本港可造 '+buildsAt(s.p)+'。其他港口船型见世界情报 → 港口行情。':msg||'水手自动配齐，停泊免维护。全队共享货舱，按最慢船航行。耐久低于 35 时航速降低 30%。'
 dockList.innerHTML=(shop?Array.from(regions[s.p][2],t=>hull(+t)):s.navy).map((v,i)=>{
 let repair=(100-v.hp)*4
 return '<section>'+paintHull(v.t)+'<strong></strong><small>'+(shop?'新船':(i?v.on?'同行':'停泊':'旗舰')+' · '+ships[v.t])+'</small><div>'+stats(v)+'</div>'+(shop?btn('购买 '+cost[v.t]+' 金',v.t,'buy',s.g<cost[v.t]):'<div>耐久 '+v.hp+' / 100 · 帆 '+v.rig+' · 船体 '+v.oak+'</div>'+btn('改名',i,'name')+(i?btn('设为旗舰',i,'lead',!v.on)+btn(v.on?'停泊':'编入',i,'toggle'):'')+'<hr>'+btn('扩舱 +20 吨 · 700',i,'hold',s.g<700)+btn('换帆 +10% · 900',i,'rig',v.rig>=3||s.g<900)+btn('加固减损 · 600',i,'oak',v.oak>=2||s.g<600)+btn('修复 · '+repair,i,'hp',!repair||s.g<repair)+(i?btn('出售 +'+hullQuote(v),i,'sell'):''))+'</section>'
 }).join('')
 Array.from(dockList.children).forEach((el,i)=>el.querySelector('strong').textContent=shop?ships[regions[s.p][2][i]]:s.navy[i].name)
 if(!drydock.open)drydock.showModal()
}
function refit(i,a){
 if(sailing)return
 let v=s.navy[i],msg='',fee=0
 if(a==='buy'){
  if(!shipyard(s.p,i))return
  if(s.g<cost[i]||!confirm('支付 '+cost[i]+' 金购买'+ships[i]+'？'))return
  fee=cost[i];v=hull(i);v.on=convoy().length<5;s.navy.push(v);msg=v.on?'新船已编入':'编组已满，新船已停泊'
 }else if(a==='name'){
  let name=prompt('船名（最多 12 字）',v.name)?.trim()
  if(!name)return
  v.name=Array.from(name).slice(0,12).join('')
 }else if(a==='lead'&&i&&v.on){s.navy.splice(i,1);s.navy.unshift(v)}
 else if(i&&(a==='toggle'||a==='sell')){
  if(v.on&&s.c-v.hold<load())return dockView(false,'剩余货舱不足，请先卸下 '+(load()-s.c+v.hold)+' 吨货物')
  if(a==='sell'){
   if(!confirm('出售 '+v.name+'，收取 '+hullQuote(v)+' 金？'))return
   fee=-hullQuote(v);s.navy.splice(i,1)
  }else{
   if(!v.on&&convoy().length>=5)return dockView(false,'编组已满，请先停泊其他船')
   v.on=!v.on
  }
 }else{
  fee={hold:700,rig:900,oak:600,hp:(100-v.hp)*4}[a]
  if(!fee||fee>s.g||a==='rig'&&v.rig>=3||a==='oak'&&v.oak>=2)return
  if(a==='hp')v.hp=100
  else v[a]+=a==='hold'?20:1
 }
 s.g-=fee;syncFleet()
 msg=(msg||v.name+' · '+({name:'已改名',lead:'担任旗舰',toggle:v.on?'已编入':'已停泊',sell:'已出售',hold:'已扩舱',rig:'已换帆',oak:'已加固',hp:'已修复'}[a]))+(fee?' · '+(-fee)+' 金':'')
 record(msg);draw();if(town.open)visit(tab);dockView(false,msg)
}
function fleetPanel(){
 const el=document.getElementById('flagPanel')
 if(!el)return
 el.innerHTML=paintHull(s.lv)+'<b></b><div>'+convoy().length+' 艘 · 航速 '+fleetSpeed()+'<br>最低耐久 '+Math.min(...convoy().map(v=>v.hp))+'%<br>维护 '+upkeep()+' 金/天</div><button onclick="dockView()">管理舰队</button>'
 el.querySelector('b').textContent=s.navy[0].name
}
