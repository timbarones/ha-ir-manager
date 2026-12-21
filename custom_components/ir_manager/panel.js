const NL = {
  " · Inactive": " · Niet actief",
  "Wait for a solid white LED. Press the remote button once within 30 seconds.": "Wacht tot de led continu wit brandt. Druk binnen 30 seconden één keer op de knop.",
  "Button learned. Choose Done to test it.": "Ingeleerd. Test de knop via Gereed.",
  "Switch created.": "Schakelaar gemaakt.",
  "Done": "Gereed",
  "Manage": "Beheer",
  "Add device": "Apparaat toevoegen",
  "Use + to add your first device.": "Voeg je eerste apparaat toe met +.",
  "Refresh": "Vernieuwen",
  "Learn first button": "Eerste knop inleren",
  "Last sent: ": "Laatst verzonden: ",
  "Options for ": "Opties voor ",
  "Remove device": "Apparaat verwijderen",
  "Buttons": "Knoppen",
  "Learn": "Inleren",
  "Relearn": "Opnieuw inleren",
  "Remove button": "Knop verwijderen",
  "No buttons learned yet.": "Nog geen knoppen ingeleerd.",
  "Switches": "Schakelaars",
  "New": "Nieuw",
  "Missing": "Ontbreekt",
  "Remove switch": "Schakelaar verwijderen",
  "Remove the switch and keep the buttons?": "Schakelaar verwijderen en knoppen bewaren?",
  "Combine two buttons into a switch.": "Combineer twee knoppen tot één schakelaar.",
  "Close": "Sluiten",
  "No BroadLink found. Check the integration and remote entity.": "Geen BroadLink gevonden. Controleer de integratie en de remote-entiteit.",
  "Device name": "Apparaatnaam",
  "Add": "Toevoegen",
  "Learn button": "Knop inleren",
  "Button name": "Knopnaam",
  "Select…": "Kies…",
  "e.g. On": "Bijv. Aan",
  "On": "Aan",
  "Off": "Uit",
  "Power": "Aan/uit",
  "Mute": "Dempen",
  "Back": "Terug",
  "Have your remote ready. Wait for a solid white LED before pressing the button.": "Houd je afstandsbediening klaar. Druk pas als de led continu wit brandt.",
  "Create switch": "Schakelaar maken",
  "Learn two different buttons first.": "Leer eerst twee verschillende knoppen in.",
  "Name": "Naam",
  "The switch reflects the last command sent. Physical remote presses are not detected.": "De stand volgt de laatst verzonden opdracht. De fysieke afstandsbediening geeft geen status door.",
  "Remove {name} and all its buttons and switches?": "{name} met alle knoppen en schakelaars verwijderen?",
  "Replace the code for {name}?": "Code voor {name} vervangen?",
  "Remove button {name}?": "Knop {name} verwijderen?",
  "BroadLink unavailable. Check your connection and integration.": "BroadLink niet beschikbaar. Controleer de integratie en verbinding.",
  "Enter a name of up to 60 characters.": "Vul een naam van maximaal 60 tekens in.",
  "This name is already in use.": "Deze naam bestaat al.",
  "Select a BroadLink remote.": "Selecteer een BroadLink.",
  "Select two different buttons on this device.": "Kies twee verschillende knoppen van dit apparaat.",
  "Button no longer exists.": "Knop bestaat niet meer.",
  "Remove the linked switch first.": "Verwijder eerst de gekoppelde schakelaar.",
  "Administrator access required.": "Beheerdersrechten vereist.",
  "Another command is in progress.": "Er loopt al een opdracht.",
  "Refresh the page and check the integration.": "Ververs de pagina en controleer de integratie.",
  "Request timed out.": "Geen reactie binnen de tijd."
}
const VERSION = '1.1.0'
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
  t(key,name=''){
    const text=this.dutch ? (NL[key] ?? key) : key
    return text.replace('{name}',()=>name)
  }
  set hass(h){
    const wasDutch=this.dutch
    this.dutch=/^nl(?:-|$)/i.test(h.language || h.locale?.language || 'en')
    this.h=h
    if(!this.started){this.started=true;this.run('list')}
    else if(wasDutch!==this.dutch && !this.dialog?.open && !this.busy)this.draw()
    else this.updateRemote()
  }
  updateRemote(){
    const d=this.data.devices[this.active]
    if(!d || !this.sub) return
    const state=this.h.states[d.remote]
    const online=!!state && !['unknown','unavailable','off'].includes(state.state)
    const name=state?.attributes?.friendly_name || d.remote
    const text='BroadLink · '+name.replace(/^broadlink[ ·-]*/i,'').replace(/ universal remote$/i,'')+(online?'':this.t(' · Inactive'))
    if(this.sub.textContent!==text)this.sub.textContent=text
    if(this.sub.dataset.online!==String(online))this.sub.dataset.online=String(online)
    if(this.sub.title!==d.remote)this.sub.title=d.remote
  }
  async run(op,params={}){
    if(this.busy)return
    this.busy=true
    const learn=['learn','again'].includes(op)
    const out=this.dialog?.open?this.feedback:this.status
    if(out)out.textContent=learn?this.t('Wait for a solid white LED. Press the remote button once within 30 seconds.'):''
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
      this.draw(learn?this.t('Button learned. Choose Done to test it.'):op==='pair'?this.t('Switch created.'):'')
    }catch(error){
      const msg=this.t(error.message||String(error))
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
    button(bar,this.edit?this.t('Done'):this.t('Manage'),()=>{this.edit=!this.edit;this.draw()},this.edit?'accent':'',this.edit?'check':'pencil-outline')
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
    button(nav,this.t('Add device'),()=>this.add(),'square','plus',true)
    this.status=el(main,'output','',message)
    this.dialog=el(root,'dialog')
    this.dialog.oncancel=e=>{if(this.busy)e.preventDefault()}
    if(!d){
      el(main,'p','',this.t('Use + to add your first device.'))
      button(main,this.t('Refresh'),()=>this.run('list'),'','refresh')
      return
    }
    const card=el(main,'section',this.edit?'':'card')
    const head=el(card,'div','identity')
    icon(head,/kaars|candle/i.test(d.name)?'candle':/televisie|\btv\b/i.test(d.name)?'television':'remote')
    const info=el(head,'div')
    el(info,'h2','',d.name)
    this.sub=el(info,'div','sub')
    this.updateRemote()
    const keys=Object.entries(d.keys)
    const call=(op,args={})=>this.run(op,{device_id:d.id,...args})
    if(!this.edit){
      const grid=el(card,'div','grid')
      const last=this.data.last?.[d.id]
      const rank=k=>({aan:0,on:0,uit:1,off:1}[k.name.toLowerCase()]??2)
      for(const [key,item] of keys.sort((a,b)=>rank(a[1])-rank(b[1]))){
        button(grid,item.name,()=>call('send',{key}),last===key?'sent':'',rank(item)<2?'power':'')
      }
      if(!keys.length)button(card,this.t('Learn first button'),()=>this.learn(call),'accent','plus')
      if(d.keys[last]){
        const row=el(card,'div','last')
        icon(row,'check')
        el(row,'span','',this.t('Last sent: ')+d.keys[last].name)
      }
      return
    }
    const menu=(parent,name,actions)=>button(parent,this.t('Options for ')+name,()=>{
      const body=this.open(name)
      for(const [label,op,prompt,key] of actions){
        button(body,label,()=>{if(confirm(prompt))call(op,key?{key}:{})},op==='again'?'':'danger')
      }
    },'square','dots-horizontal',true)
    menu(head,d.name,[[this.t('Remove device'),'remove',this.t('Remove {name} and all its buttons and switches?',d.name)]])
    const group=(title,action,fn)=>{
      const row=el(card,'div','row heading')
      el(row,'h3','',title)
      button(row,action,fn,'accent','plus')
    }
    group(this.t('Buttons'),this.t('Learn'),()=>this.learn(call))
    if(keys.length){
      const list=el(card,'div','list')
      for(const [key,item] of keys){
        const row=el(list,'div','row')
        icon(row,/^(aan|uit|on|off)$/i.test(item.name)?'power':'remote')
        el(row,'div','',item.name)
        menu(row,item.name,[[this.t('Relearn'),'again',this.t('Replace the code for {name}?',item.name),key],[this.t('Remove button'),'forget',this.t('Remove button {name}?',item.name),key]])
      }
    }else el(card,'p','',this.t('No buttons learned yet.'))
    group(this.t('Switches'),this.t('New'),()=>this.pair(d,keys,call))
    const pairs=Object.entries(d.switches||{})
    if(pairs.length){
      const list=el(card,'div','list')
      for(const [key,pair] of pairs){
        const row=el(list,'div','row')
        icon(row,'toggle-switch-outline')
        const item=el(row,'div','',pair.name)
        el(item,'small','',[pair.on,pair.off].map(id=>d.keys[id]?.name||this.t('Missing')).join(' / '))
        menu(row,pair.name,[[this.t('Remove switch'),'unpair',this.t('Remove the switch and keep the buttons?'),key]])
      }
    }else el(card,'p','',this.t('Combine two buttons into a switch.'))
    const footer=el(card,'footer','row')
    el(footer,'span','','IR Manager v'+VERSION)
    button(footer,this.t('Refresh'),()=>this.run('list'),'','refresh')
  }
  open(title){
    const dialog=this.dialog
    dialog.replaceChildren()
    dialog.setAttribute('aria-label',title)
    const row=el(dialog,'div','row')
    el(row,'h2','',title)
    button(row,this.t('Close'),()=>dialog.close(),'square','close',true)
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
    field.add(new Option(this.t('Select…'),''))
    for(const [id,name] of choices)field.add(new Option(name,id))
    return field
  }
  add(){
    const body=this.open(this.t('Add device'))
    const ids=this.data.remotes
    if(!ids.length){
      el(body,'p','',this.t('No BroadLink found. Check the integration and remote entity.'))
      button(body,this.t('Refresh'),()=>this.run('list'))
      return
    }
    const {f}=this.form(body,this.t('Device name'),name=>this.run('add',{name,remote:remote.value}))
    const remote=this.select(f,'BroadLink',ids.map(id=>[id,this.h.states[id]?.attributes?.friendly_name||id]))
    if(ids.length===1)remote.value=ids[0]
    el(f,'button','primary',this.t('Add'))
  }
  learn(call){
    const body=this.open(this.t('Learn button'))
    const {f,name}=this.form(body,this.t('Button name'),name=>call('learn',{name}))
    name.placeholder=this.t('e.g. On')
    name.setAttribute('list','suggesties')
    const list=el(f,'datalist')
    list.id='suggesties'
    for(const label of [this.t('On'),this.t('Off'),this.t('Power'),'Volume +','Volume −',this.t('Mute'),'HDMI 1','HDMI 2','Menu','OK',this.t('Back')])list.append(new Option(label,label))
    el(f,'p','',this.t('Have your remote ready. Wait for a solid white LED before pressing the button.'))
    el(f,'button','primary',this.t('Learn'))
  }
  pair(d,keys,call){
    const body=this.open(this.t('Create switch'))
    if(keys.length<2){el(body,'p','',this.t('Learn two different buttons first.'));return}
    const {f,name}=this.form(body,this.t('Name'),name=>call('pair',{name,on:on.value,off:off.value}))
    name.value=d.name
    const choices=keys.map(([id,item])=>[id,item.name])
    const on=this.select(f,this.t('On'),choices)
    const off=this.select(f,this.t('Off'),choices)
    for(const [id,label] of choices){
      if(/^(aan|on)$/i.test(label))on.value=id
      if(/^(uit|off)$/i.test(label))off.value=id
    }
    el(f,'p','',this.t('The switch reflects the last command sent. Physical remote presses are not detected.'))
    el(f,'button','primary',this.t('Create switch'))
  }
}
if(!customElements.get(tag))customElements.define(tag,IRManagerPanel)
