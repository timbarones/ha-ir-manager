const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
;(async () => {
  const browser = await chromium.launch({channel:'chrome'})
  try {
    for (const language of ['en','nl']) {
      const nl = language === 'nl'
      const page = await browser.newPage({viewport:{width:390,height:540},deviceScaleFactor:2})
      page.setDefaultTimeout(4500)
      await page.setContent(`<style>body{margin:0;--primary-background-color:#111;--card-background-color:#1d1d1d;--primary-text-color:#eee;--secondary-text-color:#aaa;--divider-color:#383838;color-scheme:dark} ha-menu-button{width:38px;text-align:center}</style>`)
      await page.addScriptTag({path:'custom_components/ir_manager/panel.js'})
      await page.evaluate(nl => {
        customElements.define('ha-icon',class extends HTMLElement {
          set icon(n){this.textContent=({'mdi:power':'⏻','mdi:plus':'+','mdi:check':'✓','mdi:pencil-outline':'✎','mdi:dots-horizontal':'•••','mdi:refresh':'↻','mdi:toggle-switch-outline':'◉','mdi:television':'▣'})[n] || '•'}
        })
        customElements.define('ha-menu-button',class extends HTMLElement {connectedCallback(){this.textContent='☰'}})
        const panel=document.createElement('ir-manager-panel-1-2-0')
        panel.style.height='100vh'
        document.body.append(panel)
        const remote='remote.example'
        const tv={id:'tv',name:'TV',remote,keys:{a:{name:nl?'Aan':'On'},b:{name:nl?'Uit':'Off'},c:{name:'Volume +'},d:{name:'Volume −'}},switches:{s:{name:'TV',on:'a',off:'b'}}}
        const data={remotes:[remote],devices:{tv,lamp:{id:'lamp',name:nl?'Lamp':'Lamp',remote,keys:{}}},last:{}}
        window.calls=[]
        panel.hass={language:nl?'nl-NL':'en',states:{[remote]:{attributes:{friendly_name:nl?'Woonkamer':'Living room'},state:'on'}},callWS:async m=>{
          window.calls.push(m)
          if(m.op==='send')data.last[m.device_id]=m.key
          return data
        }}
      },nl)
      const click=name=>page.getByRole('button',{name,exact:true}).click()
      await click(nl?'Aan':'On')
      await page.getByText(nl?'Laatst verzonden: Aan':'Last sent: On').waitFor()
      assert.equal(await page.evaluate(()=>window.calls.at(-1).key),'a')
      for(const mode of ['control','manage']){
        if(mode==='manage')await click(nl?'Beheer':'Manage')
        assert(await page.locator('main').evaluate(e=>e.scrollWidth<=e.clientWidth))
        await page.screenshot({path:'docs/'+mode+'-'+language+'.png'})
      }
      await click(nl?'Nieuw':'New')
      assert.deepEqual(await page.locator('select').evaluateAll(nodes=>nodes.map(n=>n.value)),['a','b'])
      await click(nl?'Schakelaar maken':'Create switch')
      await click(nl?'Inleren':'Learn')
      await page.locator('input').fill('HDMI 1')
      await page.getByRole('dialog').getByRole('button',{name:nl?'Inleren':'Learn',exact:true}).click()
      assert.equal(await page.evaluate(()=>window.calls.at(-1).name),'HDMI 1')
      await click(nl?'Gereed':'Done')
      await click('Lamp')
      await page.getByText(nl?'Eerste knop inleren':'Learn first button').waitFor()
      await page.close()
    }
  } finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
