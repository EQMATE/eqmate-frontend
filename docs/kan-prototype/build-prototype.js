const page=figma.currentPage
const lines=[]
const output=()=>{
figma.showUI('<pre>'+lines.map(s=>'<div>'+s.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div>').join('')+'</pre>',{width:560,height:460,title:'EQmate prototype audit'})
}
async function build(){
const get=id=>figma.getNodeByIdAsync('1043:'+id)
const base=await get(55996)
if(!base||base.name.indexOf('Membership · Pending')!==0||base.parent.parent.id!==page.id&&base.parent.id!==page.id)throw Error('Wrong page')
const title='KAN-123–133 · Member & Guest — Profile, clubs and borrowing'
if(page.children.some(n=>n.name===title))throw Error('Already built')
const fonts=['Regular','SemiBold','Bold'].map(style=>({family:'Sarabun',style}))
await Promise.all(fonts.map(f=>figma.loadFontAsync(f)))
const bottom=Math.max(...page.children.map(n=>n.y+n.height))
const section=figma.createSection()
section.name=title
section.x=Math.round(base.absoluteTransform[0][2])
section.y=Math.ceil(bottom+380)
section.resizeWithoutConstraints(4500,6100)
const palette={ink:'203453',blue:'2555bb',muted:'50617A',line:'dae4f5',white:'ffffff',green:'08785b',red:'a52b46',pale:'edf3ff'}
function color(key){const h=palette[key];return [{type:'SOLID',color:{r:parseInt(h.slice(0,2),16)/255,g:parseInt(h.slice(2,4),16)/255,b:parseInt(h.slice(4),16)/255}}]}
const nodes={},edges=[],original=[]
function panel(parent,name,x,y,w,h,r,bg){
 const p=figma.createFrame();parent.appendChild(p);p.name=name;p.x=x;p.y=y;p.resize(w,h);p.cornerRadius=r;p.fills=color(bg);p.clipsContent=false;return p
}
function label(p,str,x,y,w,size,weight,c,align='LEFT'){
 const t=figma.createText();p.appendChild(t);t.fontName=fonts[weight];t.fontSize=size;t.lineHeight={unit:'PIXELS',value:Math.ceil(size*1.48)};t.characters=str;t.name=str;t.fills=color(c);t.textAlignHorizontal=align;t.resize(w,24);t.textAutoResize='HEIGHT';t.x=x;t.y=y;return t
}
function screen(key,name,eyebrow,headline,sub,rows,buttons,tone='blue',role='สมาชิก'){
 const i=Object.keys(nodes).length
 const f=figma.createFrame();section.appendChild(f);nodes[key]=f;f.name='EQmate · '+name
 f.resize(429,929);f.x=60+(i%9)*490;f.y=80+Math.floor(i/9)*1000;f.fills=base.fills;f.clipsContent=true
 for(const n of base.children[0].children.filter(n=>['1043:56034','1043:56035','1043:56036'].includes(n.id))){
 const copy=n.clone();f.appendChild(copy);copy.x=n.x;copy.y=n.y
 const badge=copy.findOne&&copy.findOne(k=>k.type==='TEXT'&&k.characters==='สมาชิก')
 if(badge)badge.characters=role
 }
 const count=rows.length,short=count>4
 label(f,eyebrow,28,171,373,14,2,tone)
 label(f,headline,28,201,373,headline.length>29?21:25,2,'ink')
 label(f,sub,28,248,373,15,0,'muted')
 const card=panel(f,'รายละเอียด',24,324,381,count*(short?57:79)+16,22,'white')
 card.strokes=color('line')
 rows.forEach(([a,b,dest],j)=>{
 const h=short?57:79,y=8+h*j
 const row=panel(card,a,10,y,361,h,10,'white')
 label(row,a,14,short?3:12,316,short?13:14,0,'muted')
 label(row,b,14,short?23:36,321,short?15:16,2,dest?'blue':'ink')
 if(dest){label(row,'›',326,19,22,22,1,'blue','CENTER');edges.push([row,dest])}
 if(j)panel(row,'Divider',14,0,333,1,0,'line')
 })
 buttons.forEach(([txt,dest],j)=>{
 const b=panel(f,txt,24,856-(buttons.length-j-1)*60,381,48,16,j?'white':tone)
 if(j)b.strokes=color('line')
 label(b,txt,12,12,357,16,2,j?'blue':'white','CENTER')
 edges.push([b,dest])
 })
 if(card.y+card.height>856-(buttons.length-1)*60-8)throw Error('card overlap '+key)
}
const profile=43984,clubs=56082,pending=55996,home=50374
const back=[['กลับไปที่โปรไฟล์',profile]]
const person=[['ชื่อและนามสกุล','สมชาย ใจดี'],['รหัสนักศึกษา','660610999'],['คณะ','วิศวกรรมศาสตร์'],['เข้าสู่ระบบด้วย','CMU Account']]
screen('personal','ข้อมูลส่วนตัว','บัญชีผู้ใช้','ข้อมูลส่วนตัว','ข้อมูลจากบัญชีมหาวิทยาลัยเชียงใหม่',person,back)
for(const on of [true,false])screen(on?'settings':'off','ตั้งค่าระบบ · '+(on?'เปิด':'ปิด'),'บัญชีผู้ใช้','ตั้งค่าระบบ','เลือกการแจ้งเตือนที่ต้องการรับในแอป',[['การแจ้งเตือนการยืมและคืน',on?'เปิดอยู่ · แตะเพื่อปิด':'ปิดอยู่ · แตะเพื่อเปิด',on?'off':'settings'],['ภาษา','ไทย'],['บัญชีที่ใช้งาน','CMU Account']],back)
const my=[['สมาชิก','ชมรมคอมพิวเตอร์','club1'],['สมาชิก','ชมรมถ่ายภาพ','club2']]
screen('roles','สถานะสมาชิกชมรม','บัญชีผู้ใช้','สิทธิ์ของฉันในแต่ละชมรม','สิทธิ์ขึ้นอยู่กับชมรมเจ้าของอุปกรณ์',[...my,['Guest · เฉพาะอุปกรณ์ที่เปิดให้ยืม','ชมรมดนตรี','club3'],['Guest · ต้องสมัครก่อนยืม','ชมรมนักประดิษฐ์',55845]],[['ดูรายชื่อชมรม',clubs],['กลับไปที่โปรไฟล์',profile]])
screen('mine','ชมรมของฉัน','รายชื่อชมรม','ชมรมของฉัน','คุณเป็นสมาชิก 2 ชมรม',my,[['ดูชมรมทั้งหมด',clubs],['กลับไปที่โปรไฟล์',profile]])
screen('search','ค้นหาชมรม','รายชื่อชมรม','ค้นหาชมรม','เลือกคำค้นเพื่อดูชมรมที่เกี่ยวข้อง',[['ชื่อชมรม','ถ่ายภาพ','photo'],['ชื่อชมรม','นักประดิษฐ์','invent'],['ประเภท','เทคโนโลยี','tech'],['ชื่อชมรม','ดาราศาสตร์','empty']],[['ยกเลิกการค้นหา',clubs]])
for(const [k,q,r] of [['photo','ถ่ายภาพ',[my[1]]],['invent','นักประดิษฐ์',[['Guest','ชมรมนักประดิษฐ์',55845]]],['tech','เทคโนโลยี',[my[0],['Guest','ชมรมนักประดิษฐ์',55845]]],['empty','ดาราศาสตร์',[]]])screen(k,'ค้นหา · '+q,'ผลการค้นหา','“'+q+'”',r.length?'พบ '+r.length+' ชมรม':'ไม่พบชมรมที่ตรงกับคำค้นนี้',r.length?r:[['ลองอีกครั้ง','ใช้ชื่อชมรมสั้นลงหรือเลือกประเภท']],[['เปลี่ยนคำค้น','search'],['ล้างคำค้น',clubs]])
const equip={0:['เครื่องฉายโปรเจกเตอร์'],1:['เครื่องพิมพ์ 3D Prusa i3'],2:['การ์ดหน่วยความจำ','แบตเตอรี่สำรองกล้อง','ขาตั้งกล้อง','แผ่นสะท้อนแสงสำหรับถ่ายภาพ'],3:['เลนส์กล้อง 50mm f/1.8','ไมโครโฟนไร้สาย'],6:['กล้อง Action GoPro']}
for(let i=0;i<24;i++){
 const n=await get(56149+i)
 const club=n.findOne(t=>t.type==='TEXT'&&t.name==='Club name').characters
 if(i!==7){
 const items=equip[i],member=i===1||i===2,waiting=i===11||i===23
 screen('club'+i,'อุปกรณ์ · '+club,member?'สมาชิก · อุปกรณ์ให้ยืม':'Guest · อุปกรณ์ให้ยืม',club,items?'ตัวอย่างอุปกรณ์ '+items.length+' รายการ':waiting?'ชมรมอยู่ระหว่างรอเปิดใช้งาน':'ยังไม่มีอุปกรณ์เปิดให้ยืม',items?items.map((name,j)=>['รายการที่ '+(j+1),name]):[['สถานะ',waiting?'รอเปิดใช้งาน':'ไม่มีรายการในขณะนี้']],[['กลับไปที่รายชื่อชมรม',clubs]],'blue',member?'สมาชิก':'Guest')
 }
 original.push([n,i===7?55845:'club'+i])
}
const request=[['ชมรม','ชมรมนักประดิษฐ์'],['ผู้สมัคร','สมชาย ใจดี · 660610999'],['วันที่สมัคร','25 พ.ย. 2569']]
screen('confirm','ยืนยันยกเลิกคำขอ','คำขอสมาชิก','ยกเลิกคำขอนี้หรือไม่','เมื่อยกเลิกแล้ว ผู้ดูแลจะไม่พิจารณาคำขอนี้ต่อ คุณสามารถสมัครใหม่ได้',request,[['ยืนยันการยกเลิก','cancelled'],['เก็บคำขอไว้',pending]],'red','Guest')
screen('cancelled','ยกเลิกคำขอแล้ว','คำขอสมาชิก','ยกเลิกคำขอแล้ว','คุณยังใช้บัญชี CMU และสมัครชมรมนี้ใหม่ได้',[...request,['สิทธิ์ปัจจุบัน','Guest']],[['ดูรายชื่อชมรม',clubs],['สมัครใหม่',55845]],'blue','Guest')
screen('ok','อนุมัติสมาชิก','ผลการสมัคร · อนุมัติแล้ว','คุณเป็นสมาชิกแล้ว','คุณยืมอุปกรณ์เฉพาะสมาชิกของชมรมนักประดิษฐ์ได้ตามเงื่อนไขของชมรม',[...request,['สิทธิ์ใหม่','สมาชิก · ชมรมนักประดิษฐ์']],[['ดูชมรมของฉัน','joined'],['ดูอุปกรณ์ของชมรม','tools']],'green')
screen('joined','ชมรมของฉันหลังอนุมัติ','รายชื่อชมรม','ชมรมของฉัน','คุณเป็นสมาชิก 3 ชมรม',[...my,['สมาชิกใหม่','ชมรมนักประดิษฐ์','tools']],[['กลับไปที่ผลการสมัคร','ok']])
screen('tools','อุปกรณ์หลังอนุมัติ','สิทธิ์สมาชิก','ชมรมนักประดิษฐ์','คุณมีสิทธิ์ยืมอุปกรณ์สำหรับสมาชิก',[['เฉพาะสมาชิก','ชุดแขนกลหุ่นยนต์ Arduino'],['เฉพาะสมาชิก','กล้อง Canon EOS 5D Mark IV']],[['ดูชมรมของฉัน','joined']])
screen('no','ปฏิเสธโดยไม่ระบุเหตุผล','ผลการสมัคร','คำขอไม่ได้รับการอนุมัติ','คุณยังเป็น Guest ของชมรมนี้ สามารถส่งคำขอใหม่ได้',request,[['สมัครใหม่',55845],['ดูรายชื่อชมรม',clubs]],'red','Guest')
for(const [i,item,id] of [[0,'การ์ดหน่วยความจำ','EQ-SD-005'],[1,'แบตเตอรี่สำรองกล้อง','EQ-CAM-442']]){
 const details=[['อุปกรณ์ · '+id,item],['จำนวน','1 ชิ้น'],['รับและคืนในวันที่ 26 พ.ย. 2569','รับ 09.00 น.  ·  คืน 16.00 น.'],['วัตถุประสงค์','ถ่ายภาพกิจกรรมมหาวิทยาลัย']]
 screen('select'+i,'Guest · เลือก '+item,'Guest · ชมรมถ่ายภาพ','เลือกอุปกรณ์','ยืมได้สูงสุด 2 ชิ้นต่อคนต่อวัน และต้องคืนภายในวันเดียวกัน',details,[['ตรวจทานคำขอ','review'+i],['กลับไปเลือกอุปกรณ์',55571]],'blue','Guest')
 screen('review'+i,'Guest · ตรวจทาน '+item,'Guest · ชมรมถ่ายภาพ','ตรวจทานคำขอ','สมชาย ใจดี · 660610999\nส่งคำขอด้วยบัญชี CMU โดยไม่ต้องสมัครสมาชิก',details,[['ส่งคำขอยืม','sent'+i],['ย้อนกลับ','select'+i]],'blue','Guest')
 screen('sent'+i,'Guest · ส่งแล้ว '+item,'Guest · ชมรมถ่ายภาพ','ส่งคำขอแล้ว','รอเจ้าหน้าที่ชมรมถ่ายภาพตรวจสอบ การส่งคำขอยังไม่ใช่การยืนยันการจอง',details,[['กลับไปที่อุปกรณ์',55571]],'green','Guest')
}
for(const [id,to] of [[44081,'personal'],[44105,'roles'],[44118,'settings'],[56144,'search'],[56175,'mine'],[56081,'confirm'],[56080,home],[55682,'select0'],[55683,'select1']])original.push([await get(id),to])
section.resizeWithoutConstraints(4500,Math.ceil(Object.keys(nodes).length/9)*1000+80)
for(const [key,f] of Object.entries(nodes)){
 lines.push(key+' '+f.id)
 for(const t of f.findAll(n=>n.type==='TEXT'&&n.parent.type!=='INSTANCE')){
 if(t.y+t.height>t.parent.height+1)lines.push('OVERFLOW '+key+' '+t.characters)
 }
}
let count=0
for(const [n,to] of edges.concat(original)){
 const dst=typeof to==='number'?await get(to):nodes[to]
 if(!dst)throw Error('missing '+to)
 if(n.reactions.length){lines.push('preserved '+n.id);continue}
 await n.setReactionsAsync([{trigger:{type:'ON_CLICK'},actions:[{type:'NODE',destinationId:dst.id,navigation:'NAVIGATE',transition:null,resetScrollPosition:true}]}])
 if(n.reactions[0].actions[0].destinationId!==dst.id)throw Error('edge '+n.id)
 count++
}
lines.push('VERIFIED '+count+' links '+section.id)
page.selection=[nodes.confirm];figma.viewport.scrollAndZoomIntoView([nodes.confirm])
}
build().then(output).catch(e=>{lines.push('ERROR '+e.message+' '+e.stack);output()})
