import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch()
try{
 const pg=await b.newPage({viewport:{width:1216,height:907}})
 const errors=[]
 pg.on('pageerror',e=>errors.push(e.message))
 await pg.goto('http://127.0.0.1:5190/reports/tenth.html')
 await pg.getByText('building shapes',{exact:false}).waitFor({timeout:8000})
 await pg.screenshot({path:'reports/tenth.jpg',quality:90,fullPage:true})
 const pixel=()=>pg.evaluate(()=>Array.from(document.querySelector('canvas').getContext('2d').getImageData((686-564)*8,(777-601)*8,1,1).data))
 assert((await pixel())[0]>120)
 await pg.locator('#buildings').uncheck()
 assert((await pixel())[0]<120)
 await pg.locator('#labels').uncheck()
 assert(!(await pg.locator('figure a').first().isVisible()))
 await pg.locator('#labels').check()
 await pg.setViewportSize({width:390,height:844})
 assert(await pg.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log('10th and Fee aerial overlay, feature toggles and narrow viewport passed')
} finally{await b.close()}
