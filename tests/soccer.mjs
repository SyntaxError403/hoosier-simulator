import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {mkdir} from 'node:fs/promises'
await mkdir('reports/soccer',{recursive:true})
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=metal','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-webgpu']})
try {
const mobile=process.argv.includes('mobile')
const page=await browser.newPage(mobile?{isMobile:true,hasTouch:true,viewport:{width:390,height:844}}:{viewport:{width:1100,height:760}})
const errors=[]
page.on('pageerror',e=>{errors.push(e.message); console.log(e.message)})
await page.addInitScript(()=>localStorage.setItem('bloomington.solo','yes'))
await page.goto((process.env.BASE_URL||'http://localhost:5190/')+'?study&place=SOCCER')
await page.waitForFunction(()=>document.querySelector('#boot').hidden,null,{timeout:80000})
const panel=page.locator('#soccer')
const button=panel.locator('button').first()
const save=async n=>page.screenshot({path:'reports/soccer/'+(mobile?'phone':'desktop')+n+'.jpg'})
await save(0)
if(mobile)await button.tap()
else await page.keyboard.press('f')
await page.getByText('Set shot · G').waitFor({timeout:6000})
if(mobile)await page.getByText('Set shot · G').tap()
else await page.keyboard.press('g')
await page.waitForTimeout(350)
await save(1)
if(mobile){
const box=await button.boundingBox()
await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
await page.mouse.down()
await page.waitForTimeout(460)
await page.mouse.up()
} else {
await page.keyboard.down('f')
await page.waitForTimeout(460)
await page.keyboard.up('f')
}
await panel.getByText(/Goal!/).waitFor({timeout:14000})
await save(2)
if(mobile)await panel.getByLabel('Leave soccer').tap()
else await page.keyboard.press('Escape')
await panel.getByText('Play soccer · F').waitFor()
assert.deepEqual(errors,[])
console.log('Armstrong shot scored and exited',mobile?'touch':'keyboard')
} finally {await browser.close()}
