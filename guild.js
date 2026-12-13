// 商会账户与旗舰分账。每次推进一天，先处理市场恢复，再交割，最后采购。
function company(){return s.guild??={open:false,name:'晨曦商会',money:0,profit:0,stores:{},fleet:[],book:[],rivals:[]}}
const skippers=['罗莎','马丁','恩里克'], capacity=[12,20,30],hireFees=[850,2400,5400]
function entry(t){let a=company().book;a.unshift('第 '+s.d+' 天　'+t);a.length=Math.min(60,a.length)}
function discount(i,p){return +sp[p]===i?(s.guild?.stores[p]?.level||0)*.04:0}
function pressure(p,i,n){let id=p+'-'+i;s.press[id]=Math.min(.45,(s.press[id]||0)+n/500)}
function quote(a,b,id){
 const i=+sp[a],d=Math.max(2,Math.ceil(distant(a,b)?distance(a,b)/75:routes[a][b].reduce((v,q,k,r)=>k?v+Math.hypot(q[0]-r[k-1][0],q[1]-r[k-1][1]):0,0)/75))
 const buy=price(i,a),fee=d*(6+id*3)+8
 const n=Math.min(capacity[id],Math.max(0,Math.floor((company().money-fee)/buy)))
 const sale=Math.floor(price(i,b,s.d+d)*.90*(1-Math.max(0,(s.press[b+'-'+i]||0)-d*.04)))
 const risk=hazard(a,b);return {i,d,n,fee,buy,risk,total:n*buy+fee,net:Math.round(n*sale*(1-risk*.002))-n*buy-fee}
}
function dispatch(f){
 if(!f.on||f.job)return
 let q=quote(f.at,f.next,f.id)
 if(!q.n||q.net<=0){f.wait=q.n?'预计亏损，等候行情':'周转金不足';return}
 const g=company()
 g.money-=q.total
 f.job={...q,due:s.d+q.d}
 entry(skippers[f.id]+' → '+ports[f.next]+'　'+goods[q.i]+q.n+' 吨 · 采购 '+(q.total-q.fee)+'，运费 '+q.fee)
}
function advanceDay(n){
 const g=company()
 for(let day=0;day<n;day++){
  s.d++;worldDay()
  for(let k in s.press)s.press[k]=Math.max(0,s.press[k]-.04)

  if(s.d%3===0){
   g.rivals=['金狮商行','白鹭商行'].map((name,j)=>{
    const a=(s.d*5+j*7)%ports.length,i=+sp[a]
    let b=ports.reduce((best,_,p)=>sell(i,p)>sell(i,best)?p:best,a)
    turnover(b,70*sell(i,b),j+1);pressure(b,i,70)
    return name+'在'+ports[b]+'抛售'+goods[i]+'，收购价承压'
   })
  }
  for(const f of g.fleet){
   const q=f.job
   if(!q||q.due>s.d)continue
   let income=q.n*Math.floor(price(q.i,f.next)*.90*(1-(s.press[f.next+'-'+q.i]||0)))
   if(Math.random()*100<(q.risk??hazard(f.at,f.next))){
    income=Math.floor(income*.8);entry(skippers[f.id]+'遇上海盗，损失两成回款')
   }
   turnover(f.next,income)
   const net=income-q.total
   pressure(f.next,q.i,q.n)
   g.money+=income;g.profit+=net;f.gain+=net;f.trips++
   entry(skippers[f.id]+' 抵达'+ports[f.next]+' · 回款 '+income+'，净利 '+net)
   ;[f.at,f.next]=[f.next,f.at];f.job=null
  }
  g.fleet.forEach(dispatch)
 }
}
let page=0,tip=''
function companyView(i=0){
 if(sailing)return
 page=i;tip=''
 if(!hall.open)hall.showModal()
 paintGuild()
}
function changeGuild(t){
 tip=t;draw(t);if(town.open)visit(tab);paintGuild()
}
function establish(){
 if(company().open||s.g<1200)return
 let g=company();g.open=true;g.name=gname.value.trim().slice(0,12)||g.name
 g.money=900;s.g-=1200;entry('登记费 300 金，首笔注资 900 金')
 changeGuild('已成立。先雇船长，再选目的港开航。')
}
function fundsMove(n){
 let g=company()
 if(n>s.g||-n>g.money)return
 s.g-=n;g.money+=n;entry(n>0?'注资 '+n:'提取 '+(-n));changeGuild('转账完成')
}
function hire(){
 const g=company(),id=g.fleet.length
 if(id>=3||s.g<hireFees[id])return
 s.g-=hireFees[id]
 g.fleet.push({id,at:s.p,next:(s.p+1)%ports.length,on:false,job:null,trips:0,gain:0})
 entry('旗舰支付 '+hireFees[id]+' 金，签下'+skippers[id]+'及商船')
 changeGuild('选择目的港后即可派船。')
}
function flip(id){
 let f=company().fleet[id];f.on=!f.on;dispatch(f)
 changeGuild(f.on?'已开启自动贸易':f.job?'到港售货后停航':'已停航')
}
function invest(){
 let g=company(),b=g.stores[s.p],l=b?.level||0,c=600*(l+1)
 if(l>=3||s.g<c)return
 s.g-=c
 g.stores[s.p]??={level:0,h:goods.map(()=>0),avg:goods.map(()=>0)}
 g.stores[s.p].level++;let r=globe().ports[s.p];r.wealth=Math.min(100,r.wealth+4);bulletin("投资",ports[s.p]+"仓库扩建，繁荣度提升。");entry('旗舰投资'+ports[s.p]+' '+c+' 金')
 changeGuild('本港仓库和特产折扣已升级')
}
function moveStock(i,put){
 let b=company().stores[s.p],from=put?s:b,to=put?b:s
 let room=put?100*b.level-b.h.reduce((a,v)=>a+v,0):s.c-load()
 let n=Math.min(from.h[i],room,+stockQty.value)
 if(!n)return
 to.avg[i]=(to.h[i]*to.avg[i]+n*from.avg[i])/(to.h[i]+n)
 from.h[i]-=n;to.h[i]+=n;stockBatch=stockQty.value
 changeGuild((put?'已入库 ':'已取出 ')+goods[i]+n+' 吨')
}
let stockBatch='10'
function paintGuild(){
 const g=company(),l=g.fleet.length,b=g.stores[s.p],level=b?.level||0
 const btn=(t,fn,off=false)=>'<button '+(off?'disabled':'')+' onclick="'+fn+'">'+t+'</button>'
 guildName.textContent=g.open?g.name:'商会大厅'
 guildBalance.textContent='第 '+s.d+' 天　旗舰 '+s.g+' 金　周转金 '+g.money+'　累计航运净利 '+g.profit
 guildTip.textContent=tip
 if(!g.open){guildBody.innerHTML='<h3>在'+ports[s.p]+'登记你的第一家商会</h3><p>登记费 300 金，另从旗舰转入 900 金作为周转金。首位船长与商船另需 850 金。<br>自动航线用周转金购买两港特产，随游戏时间推进。货价会波动，可能亏损。</p><input id="gname" maxlength="12" value="晨曦商会">'+btn('成立商会 · 1200 金','establish()',s.g<1200);return}
 let html='<nav>'+['商船队','港口仓库','商会账本'].map((a,i)=>btn(a,'companyView('+i+')',i===page)).join('')+'</nav>'
 if(page===0){
 html+='<p>每航次购买当地特产，运费含薪金。预计亏损或资金不足时自动等待。各船共用周转金。</p>'
 g.fleet.forEach(f=>{
 let q=f.job||quote(f.at,f.next,f.id),id=f.id
 html+='<section><header><b>'+(id+1)+' · '+skippers[id]+' · '+capacity[id]+' 吨 · 风险 '+(q.risk??hazard(f.at,f.next))+'%</b><span>'+ports[f.at]+' ⇄ '+(f.job||f.on?ports[f.next]:'<select onchange="company().fleet['+id+'].next=+this.value;changeGuild(\'航线已保存\')">'+ports.map((p,j)=>j===f.at?'':'<option value="'+j+'" '+(j===f.next?'selected':'')+'>'+p+'</option>').join('')+'</select>')+'</span><span>已跑 '+f.trips+' 趟 · 净利 '+f.gain+' 金</span>'+btn(f.on?(f.job?'到港停航':'停航'):(f.job?'恢复往返':'开始往返'),'flip('+id+')')+'</header>'+
 (f.job?'在途 · '+goods[q.i]+q.n+' 吨，已付 '+q.total+' 金，剩 '+(q.due-s.d)+' 天'+(f.on?'':'，到港后停航'):(f.on?f.wait+' · ':'')+goods[q.i]+q.n+' 吨 → '+goods[+sp[f.next]]+'返程 · 单程 '+q.d+' 天 · '+(q.n?'预付 '+q.total+' 金，预计净利 '+q.net+' 金':'请先注资'))+'</section>'
 })
 if(l<3)html+=btn('雇用'+skippers[l]+'及 '+capacity[l]+' 吨商船 · '+hireFees[l]+' 金','hire()',s.g<hireFees[l])
 html+='<hr>'+btn('注资 500','fundsMove(500)',s.g<500)+btn('取回 500','fundsMove(-500)',g.money<500)+btn('等待一天','advanceDay(1);changeGuild(\'已推进一天\')')+'　'+(g.rivals[0]||'暂无同行消息')
 }else if(page===1){
 html+='<h3>'+ports[s.p]+' · '+level+' 级　'+goods[+sp[s.p]]+'进价优惠 '+level*4+'%</h3>'+btn(level?'升级仓库 · '+600*(level+1)+' 金':'买下仓库 · 600 金','invest()',level===3||s.g<600)
 if(b)html+='　已用 '+b.h.reduce((a,v)=>a+v,0)+' / '+level*100+' 吨　<select id="stockQty">'+[1,10,50,99999].map(n=>'<option value="'+n+'" '+(n==stockBatch?'selected':'')+'>'+(n===99999?'全部':n+' 吨')+'</option>').join('')+'</select>'+goods.map((a,i)=>s.h[i]+b.h[i]?'<header>'+a+'　旗舰 '+s.h[i]+' 吨　仓库 '+b.h[i]+' 吨 '+btn('入库','moveStock('+i+',true)',!s.h[i]||b.h.reduce((a,v)=>a+v,0)>=100*level)+btn('取货','moveStock('+i+',false)',!b.h[i]||load()>=s.c)+'</header>':'').join('')
 html+='<p>每级增加 100 吨仓容和 4% 特产进价优惠，最高三级。旗舰亲自到港存取，自动商船独立进货。</p>'+Object.entries(g.stores).map(([p,v])=>ports[p]+' · '+v.level+'级 · '+v.h.reduce((a,v)=>a+v,0)+' 吨').join('　')
 }else html+='<h3>同行动态</h3>'+g.rivals.join('<br>')+'<h3>最近 60 笔 · 航运净利只计已售批次</h3>'+g.book.join('<br>')
 guildBody.innerHTML=html
}
function fleetMarkers(){
 document.querySelector('#merchantShips')?.remove()
 const g=s.guild
 if(!g?.open)return
 let markers=''
 for(let f of g.fleet){
  if(!f.job)continue
  if(!worldwide&&distant(f.at,f.next))continue
  let r=worldwide?oceanRoute(f.at,f.next):routes[f.at][f.next],fraction=1-(f.job.due-s.d)/f.job.d
  let path=document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('d','M'+r.join(' L'))
  const p=path.getPointAtLength(path.getTotalLength()*fraction)
  markers+='<g transform="translate('+p.x+' '+(p.y-22*f.id)+')"><title>'+skippers[f.id]+' → '+ports[f.next]+' · 还需 '+(f.job.due-s.d)+' 天</title><circle r="10" fill="#092533" stroke="#7ff9d3" stroke-width="2"/><text y="5" style="font: bold 14px Georgia;stroke:none;fill:#96ffe5">'+(f.id+1)+'</text></g>'
 }
 pins.insertAdjacentHTML('beforebegin','<g id="merchantShips" pointer-events="none">'+markers+'</g>')
}
