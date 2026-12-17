const page=figma.currentPage
const frames=page.findAllWithCriteria({types:['FRAME']}).filter(n=>n.parent===page||n.parent.type==='SECTION')
const lines=[]
for(const f of frames.filter(n=>/^(1043:(43984|44136|44288|44404|44545|54074|55099|55288|55409|55571|55996|56082|59261|59294|59429|59502|59540|59594)|698:5887|708:2315|708:2416)$/.test(n.id))){
const labels=f.findAll(n=>n.type==='TEXT').map(n=>n.characters.replace(/\s+/g,' ')).join(' • ')
lines.push(f.id+' '+labels.slice(0,430))
for(const n of f.findAll(n=>n.reactions&&n.reactions.length))lines.push('→ '+f.id+' '+n.id+' '+n.name+' '+n.reactions.map(r=>r.actions.map(a=>a.destinationId)).join(','))
if(f.id==='1043:55996')for(const n of f.findAll(n=>n.type==='TEXT'||n.type==='INSTANCE'||n.parent===f))lines.push('@ '+n.id+' '+n.name.slice(0,20)+' '+(n.absoluteTransform[0][2]-f.absoluteTransform[0][2])+' '+(n.absoluteTransform[1][2]-f.absoluteTransform[1][2])+' '+n.width+'×'+n.height+' '+JSON.stringify(n.fontName)+' '+n.fontSize+' '+n.parent.name)
}
figma.showUI('<pre>'+lines.map(s=>'<div>'+s.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div>').join('')+'</pre>',{width:560,height:460,title:'EQmate prototype audit'})
