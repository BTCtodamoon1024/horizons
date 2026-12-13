// 架空的贸易势力与港口。按游戏日更新，读取行情不会推进时间。
const flags=['葡萄牙','西班牙','英格兰','法兰西','北海同盟','意大利诸邦','马格里布','东地中海']
const crown=[0,0,0,1,1,2,3,3,4,4,3,5,5,5,0,6,7,1,0,6,1,7,5,7]
const powers=['金狮商行','白鹭商行']
const bounded=(v,a,b)=>Math.max(a,Math.min(v,b))
function globe(){
 if(s.world){
 while(s.world.ports.length<ports.length)s.world.ports.push(newPort(s.world.ports.length))
 return s.world
 }
 let w=s.world={epoch:s.d,news:[],sales:[],events:[],ties:[],ports:ports.map((_,p)=>newPort(p))}
 bulletin('海关','62 港开始登记贸易额，商会榜统计近 30 日的成交金额。')
 issue(1,0);issue(4,1);issue(14,2);relations(0,1,'通商',14);relations(2,3,'交战',10)
 return w
}
function bulletin(kind,msg){let t=globe().news;t.unshift({day:s.d,kind,msg});if(t.length>48)t.pop()}
function relations(a,b,state,n){
 let w=globe()
 w.ties=w.ties.filter(t=>![a,b].includes(t.a)&&![a,b].includes(t.b))
 w.ties.push({a,b,state,end:s.d+n})
 bulletin('外交',flags[a]+'与'+flags[b]+(state==='交战'?'开战，双方非特产价格上浮 18%，航线风险增加。':'签订商约，双方特产价格降低 8%，航线风险下降。'))
}
function issue(p,k){
 const w=globe(),e={p,k,end:s.d+8}
 w.events=w.events.filter(a=>a.p!==p);w.events.push(e)
 bulletin(['丰收','饥荒','海盗','庆典'][k],ports[p]+['丰收，'+goods[+sp[p]]+' 价格降低 25%。','粮食短缺，砂糖和橄榄油涨价 55%。','外海发现海盗，进出风险增加 22 个百分点。','举办集市，葡萄酒和丝绸涨价 35%。'][k])
}
function treaty(p,d=s.d){return globe().ties.find(t=>t.end>d&&[t.a,t.b].includes(crown[p]))?.state||'中立'}
function shock(p,d=s.d){return globe().events.find(e=>e.p===p&&e.end>d)?.k}
function economic(i,p,d){
 const k=shock(p,d),local=+sp[p]===i,rel=treaty(p,d)
 let m=local?1:1+(globe().ports[p].wealth-60)/500
 if(k===0&&local)m*=.75
 if(k===1&&[1,3].includes(i))m*=1.55
 if(k===3&&[0,6].includes(i))m*=1.35
 if(rel==='交战'&&!local)m*=1.18
 if(rel==='通商'&&local)m*=.92
 return m
}
function hazard(a,b){
 if(a===b)return 0
 return Math.max(...[a,b].map(p=>bounded(6+(shock(p)===2?22:0)+(treaty(p)==='交战'?12:treaty(p)==='通商'?-3:0)-(s.guild?.stores[p]?.level||0)*2,1,40)))
}
function turnover(p,v,who=0){
 let w=globe(),row=w.sales.at(-1)
 if(!row||row.day!==s.d){row={day:s.d,sum:[0,0,0]};w.sales.push(row)}
 row.sum[who]+=v;w.ports[p].traffic+=v
}
function worldDay(){
 let w=globe(),n=s.d-w.epoch
 w.sales=w.sales.filter(r=>r.day>s.d-30)
 for(let t of w.ties.filter(t=>t.end<=s.d))bulletin('外交',flags[t.a]+'与'+flags[t.b]+(t.state==='交战'?'达成停战协议。':'的商约到期。'))
 w.ties=w.ties.filter(t=>t.end>s.d)
 w.events=w.events.filter(e=>e.end>s.d)
 if(n%4===0){
  let list=ports.map((_,i)=>i).filter(p=>shock(p)==null)
  issue(list[Math.floor(Math.random()*list.length)],Math.floor(Math.random()*4))
 }
 if(n%6===0){
  let free=flags.map((_,i)=>i).filter(i=>!w.ties.some(t=>t.a===i||t.b===i))
  if(free.length>=2){
   let a=free.splice(Math.floor(Math.random()*free.length),1)[0]
   relations(a,free[Math.floor(Math.random()*free.length)],Math.random()<.45?'交战':'通商',12)
  }
 }
 w.ports.forEach((r,p)=>{
  const k=shock(p),l=s.guild?.stores[p]?.level||0
  const change=(treaty(p)==='交战'?-1:treaty(p)==='通商'?.4:0)+([.6,-1.4,-.6,.8][k]??0)
  r.wealth=bounded(r.wealth+change+Math.min(2,r.traffic/1200)+l*.22+(55-r.wealth)*.018,10,100)
  r.pop=bounded(r.pop+Math.round(r.pop*((r.wealth-50)/30000-(k===1?.004:0))),1000,500000)
  r.traffic=0
 })
}
function pirateResult(risk){
 if(Math.random()*100>=risk)return
 let w=watchState();w.fatigue=Math.min(100,w.fatigue+12);w.morale=Math.max(0,w.morale-8)
 record('海盗迫使旗舰绕行 · 疲劳 +12，士气 −8')
}
function worldStrip(){
 let w=globe()
 dailyNews.textContent='第 '+s.d+' 天　'+w.news[0].msg
 riskText.textContent='海盗风险 '+hazard(s.p,target)+'%'
}
function lookAt(p){
 target=p;atlas.close();if(town.open)town.close()
 draw('已标记 '+ports[p]+'，请核对预计到港卖价');sea.scrollIntoView()
}
function intel(k=0){
 if(sailing)return
 let w=globe(),g=company();intelBody.scrollTop=0
 if(!atlas.open)atlas.showModal()
 atlasDate.textContent='第 '+s.d+' 天 · '+ports[s.p]+'港'
 intelTabs.innerHTML=['世界新闻','势力外交','港口行情','商会排行'].map((v,i)=>'<button '+(i===k?'aria-current="page"':'')+' onclick="intel('+i+')">'+v+'</button>').join('')
 const route=p=>p===s.p?'所在港':'<button onclick="lookAt('+p+')">标记</button>'
 let html=''
 if(k===0){
 html='<h3>影响中的事件</h3>'+w.events.map(e=>'<section><b>'+ports[e.p]+' · '+['丰收','饥荒','海盗','庆典'][e.k]+'</b><span>'+[goods[sp[e.p]]+' −25%','砂糖与橄榄油 +55%','海盗风险 +22 个百分点','葡萄酒与丝绸 +35%'][e.k]+'</span><small>余 '+(e.end-s.d)+' 天</small>'+route(e.p)+'</section>').join('')+'<h3>港务公报</h3>'+w.news.map(t=>'<p><small>第 '+t.day+' 天 · '+t.kind+'</small>　'+t.msg+'</p>').join('')
 }else if(k===1){
 html='<p>架空贸易格局。交战使进口品涨价 18%，风险增加 12 个百分点。商约使特产降价 8%，风险降低 3 个百分点。</p>'+flags.map((a,i)=>{
 let t=w.ties.find(r=>r.a===i||r.b===i)
 return '<section><b>'+a+'</b><span>'+(t?'与'+flags[t.a===i?t.b:t.a]+t.state+' · 余 '+(t.end-s.d)+' 天':'中立')+'</span><small>'+ports.filter((_,p)=>crown[p]===i).join('、')+'</small></section>'}).join('')
 }else if(k===2){
 html='<p>各港仅出售列出的货物，均收购外地货。广州、泉州和杭州可造福船。繁荣度影响进口品价格。交易和投资带动港口发展，饥荒使人口减少。风险按当前港和目的港中较高者计算，仓库每级降低本港风险 2 个百分点。旗舰遇袭增加疲劳、降低士气，商船损失两成回款。</p><table><tr><th>港口</th><th>人口</th><th>繁荣度</th><th>主产进价</th><th>供应货物</th><th>船厂</th><th>风险</th><th>航线</th></tr>'+w.ports.map((r,p)=>'<tr><td>'+ports[p]+'</td><td>'+r.pop.toLocaleString()+'</td><td>'+Math.round(r.wealth)+'</td><td>'+goods[sp[p]]+' '+price(+sp[p],p)+'</td><td>'+exportsAt(p)+'</td><td>'+buildsAt(p)+'</td><td>'+hazard(s.p,p)+'%</td><td>'+route(p)+'</td></tr>').join('')+'</table>'
 }else{
 let rows=[g.open?g.name:'船长直属',...powers].map((name,i)=>({name,i,v:w.sales.reduce((a,r)=>a+r.sum[i],0)})).sort((a,b)=>b.v-a.v)
 let sum=rows.reduce((a,r)=>a+r.v,0)
 html='<h3>近 30 日 · 成交额 '+sum.toLocaleString()+' 金</h3><p>按三方实际销售回款计算，含旗舰、合同及商船，不含银行转账、投资与宝藏。升级前的交易不追溯。</p>'
 intelBody.innerHTML=html
 for(let [j,r] of rows.entries()){
 let line=document.createElement('section'),share=sum?r.v/sum*100:0
 line.innerHTML='<b></b><meter max="100" value="'+share+'"></meter><span>'+share.toFixed(1)+'%</span><small>'+r.v.toLocaleString()+' 金</small>'
 line.firstChild.textContent=(sum?j+1+'. ':'')+r.name+(r.i?'':'（你）');intelBody.append(line)}
 return
 }
 intelBody.innerHTML=html;intelBody.scrollTop=0
}

function newPort(p){return {pop:1000*([65,9,23,52,35,78,26,17,25,19,22,60,120,110,7,55,42,8,4,12,44,11,18,15][p]??(12+p*13%85)),wealth:48+p*17%29,traffic:0}}
