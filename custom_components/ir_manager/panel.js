class IRManagerPanel extends HTMLElement {
  constructor(){super();this.attachShadow({mode:'open'})}
  set hass(h){
    this.h=h
    if(!this.started){this.started=true;this.run('list')}
  }
  async run(op,params={}){
    if(this.busy)return
    this.busy=true
    this.scrollTop=0
    const root=this.shadowRoot
    const learning=['learn','again'].includes(op)
    const status=root.querySelector('output')
    if(status)status.textContent=learning?'Wacht tot de led continu wit brandt. Richt de afstandsbediening op de BroadLink en druk één keer op de knop.':'Bezig…'
    const inputs=root.querySelectorAll('button,input,select')
    inputs.forEach(e=>e.disabled=true)
    try{
      this.data=await this.h.callWS({type:'ir_manager/manage',op,...params})
      if(op==='add')this.active=Object.keys(this.data.devices).at(-1)
      this.draw(learning?'Inleeropdracht afgerond. Test de knop op je apparaat.':op==='send'?'Opdracht verzonden. Controleer je apparaat.':'')
    }catch(error){
      const message=error.message||String(error)
      if(status){status.textContent=message;inputs.forEach(e=>e.disabled=false)}
      else this.draw(message)
    }finally{this.busy=false}
  }
  draw(message){
    const r=this.shadowRoot
    r.innerHTML=`<style>
    :host{display:block;color:var(--primary-text-color,#202933);background:var(--primary-background-color,#f3f5f8);height:100%;overflow:auto;font:15px/1.5 system-ui;--accent:#08786f}
    header,section,article{background:var(--card-background-color,white)}
    header,.row,form,nav{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    header{padding:10px 14px;border-bottom:1px solid var(--divider-color,#ddd);font-size:19px}
    main{max-width:900px;margin:auto;padding:16px}
    section,article{border:1px solid var(--divider-color,#ddd);border-radius:18px;padding:18px;margin:12px 0}
    h2{margin:0;font-size:21px;overflow-wrap:anywhere}small,p{color:var(--secondary-text-color,#606f80)}
    button,input,select{font:inherit;padding:10px 13px;border:1px solid var(--divider-color,#ddd);border-radius:12px;color:inherit;background:var(--card-background-color,white);min-width:0;max-width:100%;overflow-wrap:anywhere}
    button{cursor:pointer;font-weight:550}button:hover{border-color:var(--accent)}
    button:disabled{opacity:.55}input,select{flex:1 1 175px}
    .primary{background:var(--accent);color:white;border-color:transparent}
    .delete{color:var(--error-color,#c23636)}.end{margin-left:auto}
    output{display:block;position:sticky;top:6px;z-index:1;background:#d8f6ee;color:#114a43;padding:13px;border-radius:12px}output:empty{display:none}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:12px;margin:18px 0}
    article{margin:0;padding:10px}article button:first-child{width:100%;min-height:60px;font-size:17px}
    article button+button{font-size:13px;border:0;padding:10px 6px}
    summary{cursor:pointer;font-weight:600}form{margin-top:12px}
    </style><header><ha-menu-button></ha-menu-button><b>IR Manager</b><small>v0.1.0-beta.6</small><button class="end">Vernieuwen</button></header>
    <main><output role="status"></output><section><details><summary>Apparaat toevoegen</summary>
    <form><input required maxlength="60" placeholder="Bijv. TV woonkamer" aria-label="Apparaatnaam"><select required aria-label="BroadLink"></select><button class="primary">Toevoegen</button></form></details></section><nav></nav></main>`
    r.querySelector('ha-menu-button').hass=this.h
    r.querySelector('header button').onclick=()=>this.run('list')
    const status=r.querySelector('output')
    status.textContent=message
    const {devices,remotes}=this.data||{devices:{},remotes:[]}
    const form=r.querySelector('form')
    for(const id of remotes)form.querySelector('select').add(new Option(this.h.states[id]?.attributes.friendly_name||id,id))
    if(!remotes.length){
      form.hidden=true;form.style.display='none'
      status.textContent=message||'Geen BroadLink gevonden. Voeg eerst Broadlink toe via Apparaten & diensten en schakel de remote-entiteit in.'
    }
    form.onsubmit=e=>{e.preventDefault();this.run('add',{name:form.elements[0].value,remote:form.elements[1].value})}
    if(!Object.keys(devices).length){r.querySelector('details').open=true;return}
    const d=devices[this.active]||Object.values(devices)[0]
    this.active=d.id
    const button=(parent,name,cls,fn)=>{
      const b=document.createElement('button');b.textContent=name;b.className=cls;b.onclick=fn;parent.append(b)
    }
    for(const item of Object.values(devices))button(r.querySelector('nav'),item.name,item===d?'primary':'',()=>{this.active=item.id;this.draw('')})
    const s=document.createElement('section')
    r.querySelector('main').append(s)
    s.innerHTML=`<div class="row"><h2></h2></div><small></small><div class="grid"></div>
    <strong>Knop inleren</strong><form><input required maxlength="60" aria-label="Knopnaam" placeholder="Bijv. Aan/uit" list="suggesties"><datalist id="suggesties"></datalist><button class="primary">Inleren</button></form>
    <p>Houd de originele afstandsbediening klaar. Druk pas als de led continu wit brandt. Je hebt 30 seconden.</p>`
    s.querySelector('h2').textContent=d.name
    s.querySelector('small').textContent=d.remote+' · '+(this.h.states[d.remote]?.state||'niet gevonden')
    const call=(op,args={})=>this.run(op,{device_id:d.id,...args})
    button(s.querySelector('.row'),'Verwijderen','end delete',()=>confirm(d.name+' en alle bijbehorende knoppen en schakelaars verwijderen? De IR-codes blijven bij BroadLink opgeslagen.')&&call('remove'))
    for(const name of ['Aan/uit','Volume +','Volume −','Dempen','HDMI 1','HDMI 2','Menu','OK','Terug'])s.querySelector('datalist').append(new Option(name,name))
    s.querySelector('form').onsubmit=e=>{e.preventDefault();call('learn',{name:e.currentTarget.querySelector('input').value})}
    for(const [key,item] of Object.entries(d.keys)){
      const a=document.createElement('article')
      s.querySelector('.grid').append(a)
      button(a,item.name,'primary',()=>call('send',{key}))
      button(a,'Opnieuw inleren','',()=>confirm('Code voor '+item.name+' vervangen?')&&call('again',{key}))
      button(a,'Verwijderen','delete',()=>confirm('Knop '+item.name+' verwijderen? De code blijft bij BroadLink opgeslagen.')&&call('forget',{key}))
    }
    try {
      this.drawSwitches(s,d,button,call)
    } catch(error) {
      console.error('IR Manager',error)
      status.textContent='Schakelaars konden niet worden geladen. De losse knoppen blijven beschikbaar.'
    }
  }
  drawSwitches(s,d,button,call){
    const box=document.createElement('article')
    s.querySelector('.grid').after(box)
    box.innerHTML=`<strong>Schakelaars</strong><p>De stand volgt de laatst verzonden opdracht. De afstandsbediening zelf geeft geen status door.</p>`
    for(const [key,pair] of Object.entries(d.switches||{})){
      const row=document.createElement('div')
      row.className='row'
      row.textContent=pair.name+' · Aan: '+(d.keys[pair.on]?.name || 'ontbreekt')+' · Uit: '+(d.keys[pair.off]?.name || 'ontbreekt')
      button(row,'Schakelaar verwijderen','delete',()=>confirm('Alleen deze schakelaar verwijderen? De knoppen blijven bewaard.')&&call('unpair',{key}))
      box.append(row)
    }
    const keys=Object.entries(d.keys)
    if(keys.length>=2){
      const f=document.createElement('form')
      f.innerHTML=`<input required maxlength="60" aria-label="Schakelaarnaam" placeholder="Naam schakelaar"><select required aria-label="Aan"><option value="">Aan kiezen…</option></select><select required aria-label="Uit"><option value="">Uit kiezen…</option></select><button class="primary">Schakelaar maken</button>`
      const name=f.querySelector('input')
      const on=f.querySelector('select[aria-label="Aan"]')
      const off=f.querySelector('select[aria-label="Uit"]')
      name.value=d.name
      for(const [id,k] of keys){
        on.add(new Option('Aan · '+k.name,id))
        off.add(new Option('Uit · '+k.name,id))
      }
      for(const [id,k] of keys){
        const label=k.name.trim().toLowerCase()
        if(label==='aan')on.value=id
        if(label==='uit')off.value=id
      }
      f.onsubmit=e=>{e.preventDefault();call('pair',{name:name.value,on:on.value,off:off.value})}
      box.append(f)
    }else box.append('Leer eerst twee knoppen in op dit apparaat.')

  }
}
if(!customElements.get('ir-manager-panel-0-1-0-beta-6'))customElements.define('ir-manager-panel-0-1-0-beta-6',IRManagerPanel)
