const page=figma.currentPage
const frames=page.findAllWithCriteria({types:['FRAME']}).filter(n=>n.parent===page||n.parent.type==='SECTION')
const lines=[]
for(const f of frames){
if(/คำขอเข้า|อนุมัติสมาชิก|ขอเข้าร่วม|ผู้สมัคร|สมัครสมาชิก/.test(f.findAll(n=>n.type==='TEXT').map(n=>n.characters).join(' '))&&f.id.indexOf('1043:')<0)lines.push('ADMIN '+f.id+' '+f.name+' '+f.findAll(n=>n.type==='TEXT').map(n=>n.characters).join(' ').slice(0,230))
if(!['1043:43984','1043:56082','1043:55571','1043:55996'].includes(f.id))continue
lines.push(f.id+' '+String(JSON.stringify(f.fills)).slice(0,150)+' '+f.layoutMode)
for(const t of f.findAll(n=>n.type==='TEXT'&&/^(ข้อมูลส่วนตัว|ตั้งค่าระบบ|สถานะสมาชิกชมรม|ค้นหาชมรม.*|ดูรายการ|ชมรมของฉัน|ทั้งหมด|ชมรม.*|การ์ดหน่วยความจำ|แบตเตอรี่สำรองกล้อง|สมชาย ใจดี|คำขอกำลังรอการอนุมัติ)$/.test(n.characters))){
let n=t,s=t.characters+' '
while(n!==f){s+=n.id+' '+n.name.slice(0,10)+' '+Math.round(n.width)+'x'+Math.round(n.height)+' ';n=n.parent}
lines.push(s)}
if(f.id==='1043:55996')for(const n of f.children[0].children)lines.push(n.id+' '+n.name+' '+n.x+' '+n.y+' '+n.width+' '+n.height+' '+String(JSON.stringify(n.fills)).slice(0,130))
}
figma.showUI('<pre>'+lines.map(s=>'<div>'+s.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div>').join('')+'</pre>',{width:560,height:460,title:'EQmate prototype audit'})
