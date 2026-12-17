const page=figma.currentPage
const lines=[]
const output=()=>{
figma.showUI('<pre>'+lines.map(s=>'<div>'+s.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div>').join('')+'</pre>',{width:560,height:460,title:'EQmate prototype audit'})
}
async function verify(){
const section=page.children.find(n=>n.name.startsWith('KAN-123–133'))
if(!section)throw Error('Missing section')
const ids=[43984,56082,55996,55685,55845,55571,59261,59502,59540,59294,59429]
const frames=section.children.concat(await Promise.all(ids.map(id=>figma.getNodeByIdAsync('1043:'+id))))
let count=0
for(const f of frames){
 const links=[]
 for(const n of f.findAll(n=>n.reactions&&n.reactions.length)){
  for(const r of n.reactions)for(const a of r.actions)if(a.destinationId){
   const target=await figma.getNodeByIdAsync(a.destinationId)
   if(!target)lines.push('BROKEN '+n.id)
   else {count++;links.push(n.id+'>'+target.id)}
  }
 }
 const txt=f.findAll(n=>n.type==='TEXT')
 const errors=txt.filter(t=>t.y+t.height>t.parent.height+1&&t.parent.type==='FRAME'&&t.parent.parent!==page)
 if(f.parent===section&&errors.length)lines.push('OVER '+f.id+' '+errors.map(t=>t.characters).join('|'))
 lines.push(f.id+' '+f.name+' '+links.join(' '))
 if(!f.name.includes('อุปกรณ์ · ชมรม'))lines.push('LABEL '+f.id+' '+txt.map(t=>t.characters.replace(/\s+/g,' ')).join('|').slice(-310))
}
lines.push('TOTAL '+section.id+' '+section.children.length+' '+count)
}
verify().then(output).catch(e=>{lines.push('ERROR '+e.message);output()})
