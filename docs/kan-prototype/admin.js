const page=figma.currentPage
const frames=page.findAllWithCriteria({types:['FRAME']}).filter(n=>n.parent===page||n.parent.type==='SECTION')
const lines=[]
for(const f of frames){
const labels=f.findAll(n=>n.type==='TEXT').map(n=>n.characters).join(' ')
if(['708:3682','708:4040','1043:56082'].includes(f.id))for(let i=0;i<labels.length;i+=380)lines.push(f.id+' '+labels.slice(i,i+380))
if(/นภัสชนก|อติชาต|พิชชา/.test(labels)&&f.id!=='708:3682'&&f.id!=='708:4040')lines.push(f.id+' '+labels.slice(0,330))
}
figma.showUI('<pre>'+lines.map(s=>'<div>'+s.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div>').join('')+'</pre>',{width:560,height:460,title:'EQmate prototype audit'})
