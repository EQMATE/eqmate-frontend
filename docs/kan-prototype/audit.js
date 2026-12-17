const page = figma.currentPage
const frames = page.findAllWithCriteria({types:['FRAME']}).filter(n=>n.parent===page||n.parent.type==='SECTION')
function describe(n) {
  return n.id+' '+n.name+' '+n.width+'×'+n.height
}
const lines=frames.filter(n=>/guest|membership|reliability|profile|account|join club|club.*(request|member)|สมาชิก|สมัคร|คะแนน|ตั้งค่า|ข้อมูลส่วนตัว/i.test(n.name)).map(describe)
for (const id of ['1043:55996','1043:55685','1043:54898']) {
 const f=frames.find(n=>n.id===id)
 if(!f)continue
 lines.push('FRAME '+describe(f))
 for(const n of f.findAll(n=>n.type==='TEXT'||(n.reactions&&n.reactions.length))) {
  lines.push(n.id+' '+(n.type==='TEXT'?n.characters:n.name)+' '+(n.reactions||[]).map(r=>r.actions.map(a=>a.destinationId)).join(','))
 }
}
figma.showUI('<pre>'+lines.map(s=>'<div>'+s.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div>').join('')+'</pre>',{width:560,height:460,title:'EQmate prototype audit'})
