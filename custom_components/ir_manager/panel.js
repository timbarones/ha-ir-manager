const VERSION = '1.1.0-beta.1'
const tag = 'ir-manager-panel-' + VERSION.replaceAll('.', '-')

function el(parent, type, cls='', text='') {
  const node=document.createElement(type)
  node.className=cls
  if(text) node.textContent=text
  parent.append(node)
  return node
}
function icon(parent, name) {
  const i=el(parent,'ha-icon')
  i.icon='mdi:'+name
  i.setAttribute('aria-hidden','true')
}
function button(parent, label, action, cls='', symbol='', hidden=false) {
  const b=el(parent,'button',cls)
  b.type='button'
  if(symbol) icon(b,symbol)
  if(hidden) {
    b.setAttribute('aria-label',label)
    b.title=label
  } else el(b,'span','',label)
  b.onclick=action
  return b
}
const style=`
:host{display:block;height:100%;overflow:auto;background:var(--primary-background-color,#fafafa);color:var(--primary-text-color,#202527);font:14px/1.4 system-ui,sans-serif;--card:var(--card-background-color,#fff);--line:var(--divider-color,#8884);--dim:var(--secondary-text-color,#707477);--ink:color-mix(in srgb,#00c4ae 62%,currentColor);--mdc-icon-size:20px}
*{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
header,nav,.row,.identity,button,.sub,.last,.tabs{display:flex;align-items:center;gap:10px}
header{height:56px;padding:0 12px 0 4px;background:var(--card);font-size:18px;border-bottom:1px solid var(--line)}
main{max-width:740px;margin:auto;padding:0 14px 28px}
button,input,select{font:inherit;color:inherit;background:none;border:0;border-radius:10px;min-height:44px;padding:8px;cursor:pointer}
button{justify-content:center;gap:6px;font-weight:550;flex-shrink:0;max-width:100%}
button:active{opacity:.65}button:disabled{opacity:.5}
button:focus-visible,summary:focus-visible{outline:2px solid #009f91;outline-offset:-2px}
@media(hover:hover){button:hover{background-color:#8882}}
header button{margin-left:auto;font-size:15px}
ha-icon{flex:none}
nav{border-bottom:1px solid var(--line);margin:7px 0 16px}
.tabs{overflow:auto;scrollbar-width:none;flex:1;gap:4px}
.tabs button{max-width:190px;border-radius:0;padding:10px 12px;color:var(--dim);border-bottom:3px solid transparent}
.tabs button[aria-pressed=true]{color:inherit;border-color:#1bbba9}
.square{width:44px;height:44px;padding:0}
.card,.list,dialog{background:var(--card);border:1px solid var(--line);border-radius:14px}
.card{padding:14px}
.identity{padding:0 0 14px;gap:12px}
.identity>ha-icon{--mdc-icon-size:28px;color:var(--ink)}
.identity>div{flex:1}
h2,h3{margin:0;font-size:18px;font-weight:620}
h3{font-size:15px}
.sub,.last,small,p,footer{color:var(--dim);font-size:13px}
.sub{gap:6px;margin-top:3px}
.sub:before{content:'';flex:none;width:8px;height:8px;background:#d88921;border-radius:50%}
.sub[data-online=true]:before{background:#3bbf65}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
@media(min-width:640px){.grid{grid-template-columns:repeat(auto-fit,minmax(145px,1fr))}}
.grid button{background:color-mix(in srgb,currentColor 9%,transparent);font-size:15px;min-height:46px}
.grid button:only-child{grid-column:1/-1}
.grid button.sent,.primary{background:#08776e;color:white}
.last{margin-top:12px;--mdc-icon-size:17px;gap:6px}
.row{justify-content:space-between;min-height:49px}
.heading{border-top:1px solid var(--line);margin:12px 0 5px}
.list>.row{padding:2px 6px 2px 14px}
.list>.row+.row{border-top:1px solid var(--line)}
.row>div{flex:1}
small{display:block}
.accent{color:var(--ink)}
.danger{color:var(--error-color,#d34841)}
footer{margin-top:20px;border-top:1px solid var(--line)}
dialog{color:inherit;width:min(380px,92%);max-height:85dvh;padding:14px 18px 20px}
dialog::backdrop{background:#0009}
dialog button:not(.square),input,select{width:100%;margin-top:9px}
input,select{display:block;background:var(--card);border:1px solid var(--line);font-size:16px;padding:10px}
label{display:block;margin-top:12px}
output:not(:empty){display:block;background:var(--card);padding:10px;margin:10px 0;border-left:3px solid #10ab99}
`

class IRManagerPanel extends HTMLElement {
  constructor(){
    super()
    this.attachShadow({mode:'open'})
    this.data={devices:{},remotes:[]}
  }
  set hass(h){
    this.h=h
    if(!this.started){this.started=true;this.run('list')}
    else this.updateRemote()
  }
  updateRemote(){
    const d=this.data.devices[this.active]
    if(!d || !this.sub) return
    const state=this.h.states[d.remote]
    const online=!!state && !['unknown','unavailable','off'].includes(state.state)
    const name=state?.attributes?.friendly_name || d.remote
    const text='BroadLink · '+name.replace(/^broadlink[ ·-]*/i,'').replace(/ universal remote$/i,'')+(online?'':' · Niet actief')
    if(this.sub.textContent!==text)this.sub.textContent=text
    if(this.sub.dataset.online!==String(online))this.sub.dataset.online=String(online)
    if(this.sub.title!==d.remote)this.sub.title=d.remote
  }
  async run(op,params={}){
    if(this.busy)return
    this.busy=true
    const learn=['learn','again'].includes(op)
    const out=this.dialog?.open?this.feedback:this.status
    if(out)out.textContent=learn?'Wacht tot de led continu wit brandt. Druk binnen 30 seconden één keer op de knop.':''
    const fields=this.shadowRoot.querySelectorAll('button,input,select')
    fields.forEach(x=>x.disabled=true)
    const previous=this.data.devices
    try{
      this.data=await this.h.callWS({type:'ir_manager/manage',op,...params})
      if(op==='add'){
        this.active=Object.keys(this.data.devices).find(id=>!previous[id])
        this.edit=true
      }
      this.dialog?.close()
      this.draw(learn?'Ingeleerd. Test de knop via Gereed.':op==='pair'?'Schakelaar gemaakt.':'')
    }catch(error){
      const msg=error.message||String(error)
      if(out)out.textContent=msg
      else this.draw(msg)
    }finally{
      fields.forEach(x=>x.disabled=false)
      this.busy=false
    }
  }
  draw(message=''){
    const root=this.shadowRoot
    root.replaceChildren()
    el(root,'style','',style)
    const bar=el(root,'header')
    el(bar,'ha-menu-button').hass=this.h
    el(bar,'b','','IR Manager')
    button(bar,this.edit?'Gereed':'Beheer',()=>{this.edit=!this.edit;this.draw()},this.edit?'accent':'',this.edit?'check':'pencil-outline')
    const main=el(root,'main')
    const nav=el(main,'nav')
    const tabs=el(nav,'div','tabs')
    const devices=Object.values(this.data.devices)
    const d=this.data.devices[this.active]||devices[0]
    this.active=d?.id
    for(const device of devices){
      const b=button(tabs,device.name,()=>{this.active=device.id;this.draw()})
      b.setAttribute('aria-pressed',String(device===d))
      if(device===d)tabs.scrollLeft=Math.max(0,b.offsetLeft-tabs.offsetLeft-(tabs.clientWidth-b.offsetWidth)/2)
    }
    button(nav,'Apparaat toevoegen',()=>this.add(),'square','plus',true)
    this.status=el(main,'output','',message)
    this.dialog=el(root,'dialog')
    this.dialog.oncancel=e=>{if(this.busy)e.preventDefault()}
    if(!d){
      el(main,'p','','Voeg je eerste apparaat toe met +.')
      button(main,'Vernieuwen',()=>this.run('list'),'','refresh')
      return
    }
    const card=el(main,'section',this.edit?'':'card')
    const head=el(card,'div','identity')
    icon(head,/kaars/i.test(d.name)?'candle':/televisie|\btv\b/i.test(d.name)?'television':'remote')
    const info=el(head,'div')
    el(info,'h2','',d.name)
    this.sub=el(info,'div','sub')
    this.updateRemote()
    const keys=Object.entries(d.keys)
    const call=(op,args={})=>this.run(op,{device_id:d.id,...args})
    if(!this.edit){
      const grid=el(card,'div','grid')
      const last=this.data.last?.[d.id]
      const rank=k=>({aan:0,uit:1}[k.name.toLowerCase()]??2)
      for(const [key,item] of keys.sort((a,b)=>rank(a[1])-rank(b[1]))){
        button(grid,item.name,()=>call('send',{key}),last===key?'sent':'',rank(item)<2?'power':'')
      }
      if(!keys.length)button(card,'Eerste knop inleren',()=>this.learn(call),'accent','plus')
      if(d.keys[last]){
        const row=el(card,'div','last')
        icon(row,'check')
        el(row,'span','','Laatst verzonden: '+d.keys[last].name)
      }
      return
    }
    const menu=(parent,name,actions)=>button(parent,'Opties voor '+name,()=>{
      const body=this.open(name)
      for(const [label,op,prompt,key] of actions){
        button(body,label,()=>{if(confirm(prompt))call(op,key?{key}:{})},op==='again'?'':'danger')
      }
    },'square','dots-horizontal',true)
    menu(head,d.name,[['Apparaat verwijderen','remove',d.name+' met alle knoppen en schakelaars verwijderen?']])
    const group=(title,action,fn)=>{
      const row=el(card,'div','row heading')
      el(row,'h3','',title)
      button(row,action,fn,'accent','plus')
    }
    group('Knoppen','Inleren',()=>this.learn(call))
    if(keys.length){
      const list=el(card,'div','list')
      for(const [key,item] of keys){
        const row=el(list,'div','row')
        icon(row,/^(aan|uit)$/i.test(item.name)?'power':'remote')
        el(row,'div','',item.name)
        menu(row,item.name,[['Opnieuw inleren','again','Code voor '+item.name+' vervangen?',key],['Knop verwijderen','forget','Knop '+item.name+' verwijderen?',key]])
      }
    }else el(card,'p','','Nog geen knoppen ingeleerd.')
    group('Schakelaars','Nieuw',()=>this.pair(d,keys,call))
    const pairs=Object.entries(d.switches||{})
    if(pairs.length){
      const list=el(card,'div','list')
      for(const [key,pair] of pairs){
        const row=el(list,'div','row')
        icon(row,'toggle-switch-outline')
        const item=el(row,'div','',pair.name)
        el(item,'small','',[pair.on,pair.off].map(id=>d.keys[id]?.name||'Ontbreekt').join(' / '))
        menu(row,pair.name,[['Schakelaar verwijderen','unpair','Schakelaar verwijderen en knoppen bewaren?',key]])
      }
    }else el(card,'p','','Combineer twee knoppen tot één schakelaar.')
    const footer=el(card,'footer','row')
    el(footer,'span','','IR Manager v'+VERSION)
    button(footer,'Vernieuwen',()=>this.run('list'),'','refresh')
  }
  open(title){
    const dialog=this.dialog
    dialog.replaceChildren()
    dialog.setAttribute('aria-label',title)
    const row=el(dialog,'div','row')
    el(row,'h2','',title)
    button(row,'Sluiten',()=>dialog.close(),'square','close',true)
    const body=el(dialog,'div')
    this.feedback=el(dialog,'output')
    dialog.showModal()
    return body
  }
  form(body,label,submit){
    const f=el(body,'form')
    const name=el(el(f,'label','',label),'input')
    name.required=true
    name.maxLength=60
    f.onsubmit=e=>{e.preventDefault();submit(name.value)}
    return {f,name}
  }
  select(f,title,choices){
    const field=el(el(f,'label','',title),'select')
    field.required=true
    field.add(new Option('Kies…',''))
    for(const [id,name] of choices)field.add(new Option(name,id))
    return field
  }
  add(){
    const body=this.open('Apparaat toevoegen')
    const ids=this.data.remotes
    if(!ids.length){
      el(body,'p','','Geen BroadLink gevonden. Controleer de integratie en de remote-entiteit.')
      button(body,'Vernieuwen',()=>this.run('list'))
      return
    }
    const {f}=this.form(body,'Apparaatnaam',name=>this.run('add',{name,remote:remote.value}))
    const remote=this.select(f,'BroadLink',ids.map(id=>[id,this.h.states[id]?.attributes?.friendly_name||id]))
    if(ids.length===1)remote.value=ids[0]
    el(f,'button','primary','Toevoegen')
  }
  learn(call){
    const body=this.open('Knop inleren')
    const {f,name}=this.form(body,'Knopnaam',name=>call('learn',{name}))
    name.placeholder='Bijv. Aan'
    name.setAttribute('list','suggesties')
    const list=el(f,'datalist')
    list.id='suggesties'
    for(const label of ['Aan','Uit','Aan/uit','Volume +','Volume −','Dempen','HDMI 1','HDMI 2','Menu','OK','Terug'])list.append(new Option(label,label))
    el(f,'p','','Houd je afstandsbediening klaar. Druk pas als de led continu wit brandt.')
    el(f,'button','primary','Inleren')
  }
  pair(d,keys,call){
    const body=this.open('Schakelaar maken')
    if(keys.length<2){el(body,'p','','Leer eerst twee verschillende knoppen in.');return}
    const {f,name}=this.form(body,'Naam',name=>call('pair',{name,on:on.value,off:off.value}))
    name.value=d.name
    const choices=keys.map(([id,item])=>[id,item.name])
    const on=this.select(f,'Aan',choices)
    const off=this.select(f,'Uit',choices)
    for(const [id,label] of choices){
      if(label.toLowerCase()==='aan')on.value=id
      if(label.toLowerCase()==='uit')off.value=id
    }
    el(f,'p','','De stand volgt de laatst verzonden opdracht. De fysieke afstandsbediening geeft geen status door.')
    el(f,'button','primary','Schakelaar maken')
  }
}
if(!customElements.get(tag))customElements.define(tag,IRManagerPanel)
