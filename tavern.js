const tales=[
 ['谨慎好奇','灯塔的第二束光','小时候，我以为灯塔的光是父亲拿镜子从海上反射回来的。','星图背面藏着一行小字。父亲标出了礁石间的水道，守灯人想把它印进港报，领航行会却愿意买断。','公开水道','渔船第一次趁着晨雾平安穿过了海峡。','卖给领航行会','行会给水道起了父亲的名字。'],
 ['精明守信','账页里的名字','我做学徒时，师父让我先记住每一位搬运工的名字。','旧账里有笔十年前的欠薪。商行已经倒闭，最后一笔分红该留给谁？','分给老伙计','码头上摆了一桌热饭，十年前的伙计一个都没少。','兑取股东分红','优素福把最后一枚铜币记入了船队的公账。'],
 ['豪爽重义','一根绳的学费','我打的第一个绳结，是为了给妹妹挂秋千。','老师傅的作坊就要关门。我们可以留下来向学徒传授绳结，也可以把样品送到商展。','开一堂免费课','码头上多了一排打得歪歪扭扭、却很结实的绳结。','出售样品','商展上的第一张订单让老师傅又租下了半年作坊。'],
 ['温和果断','冬天的橘子','我总带一小罐橘皮。病人闻到它，就会想起家里的厨房。','新方子试成了，第一批柑橘罐只有十二只。孤儿院和远航商队都在等我们的答复。','送给孤儿院','孩子们把橘核埋进院子，约好明年春天一起看。','供给远航商队','商队带着陶罐启程了。莱拉在每只罐上都写了用量。']
]
function friendship(i){
 const h=captain()
 h.friends??=[]
 return h.friends[i]??={trust:Math.min(75,45+Math.floor(h.bond[i]/3)),day:-1,end:0}
}
function wage(i){return mates[i][3]-(friendship(i).trust>=70?1:0)}
function social(i){
 const f=friendship(i),h=captain()
 return '<small>'+tales[i][0]+(h.team[i]?' · 忠诚 '+f.trust+'/100':'')+'</small><button onclick="talk('+i+')">'+(f.end?'回看结局':h.quests[i]?'◆ 心愿后续':'酒馆交谈')+'</button>'
}
function talk(i){
 const m=mates[i],t=tales[i],h=captain(),f=friendship(i),done=h.quests[i]
 const button=(text,k,locked=false)=>'<button '+(locked?'disabled':'')+' onclick="chooseTale('+i+','+k+')">'+text+'</button>'
 const chat=!h.team[i]?'招募后可邀约':!active(i)?'随船后可邀约':f.day===s.d?'今日已聊过':f.trust>=100?"忠诚已满":s.g<25?'金币不足':'请客 · 25 金 · 忠诚 +8'
 const page=document.getElementById('fireside')
 page.innerHTML='<figure style="background-position:'+i%2*100+'% '+Math.floor(i/2)*100+'%"></figure><div><small>'+m[0]+'　/　'+t[0]+'　·　'+(h.team[i]?'忠诚 '+f.trust:'未招募')+'</small><h3>'+t[1]+'</h3><p>“'+(done?t[3]:t[2])+'”</p>'+
 (f.end?'<p>终章 · '+t[f.end===1?4:6]+'<br>'+t[f.end===1?5:7]+'</p>':done?button(t[4]+' · 忠诚 +20，士气 +10',1)+button(t[6]+' · 收入 350 金',2):'<p>带我去'+ports[m[4]]+'，再听我讲完这个故事。</p>')+
 '<hr><small>每人每天可请客一次。忠诚达到 70，随船日薪减 1 金。</small><br>'+button(chat,0,!active(i)||f.day===s.d||s.g<25||f.trust>=100)+'<button onclick="fireside.close()">返回</button></div>'
 if(!page.open)page.showModal()
}
function chooseTale(i,k){
 const f=friendship(i),t=tales[i],h=captain()
 if(!k){
  if(!active(i)||s.g<25||f.day===s.d||f.trust>=100)return
  s.g-=25;f.day=s.d;f.trust=Math.min(100,f.trust+8)
  record('酒馆夜话 · '+mates[i][0]+' · 忠诚 '+f.trust)
 }else{
  if(!h.quests[i]||f.end||![1,2].includes(k))return
  f.end=k
  if(k===1){f.trust=Math.min(100,f.trust+20);watchState().morale=Math.min(100,watchState().morale+10)}
  else s.g+=350
  record(t[1]+' · '+t[k===1?4:6]+(k===2?' +350 金':''))
 }
 updateHero();talk(i)
}
