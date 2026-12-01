import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { deskShot } from './layout-camera.mjs';
import { GLOBE_CENTER } from '../../src/config/layout.ts';
const out=process.env.OUT;
const origin=process.env.ORIGIN;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME,'.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),args:['--use-gl=angle','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface','--ignore-gpu-blocklist']});
const calls={}, errors=[];
try {
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  page.setDefaultTimeout(45000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400) errors.push(`HTTP ${r.status()}: ${r.url()}`);});
  const shot=async(name,position,target,fov)=>{
    calls[name]=await page.evaluate(({position,target,fov})=>{
      window.__n26Camera=position?{position,target,fov}:null;
      window.__SHIPIT__.step(.01);
      return window.__SHIPIT__.info().render.calls;
    },{position,target,fov});
    await page.screenshot({path:join(out,`${name}.png`)});
    console.log(`${name}: ${calls[name]} Draw Calls`);
  };
  const advance=async count=>page.evaluate(n=>{for(let i=0;i<n;i++)window.__SHIPIT__.step(.05,false);},count);
  const setup=async(flag,cabin)=>{
    await page.goto(`${origin}/?debug&manualClock&ff=kugelLeben:${flag},cabin:${cabin}`);
    await page.waitForFunction(()=>window.__SHIPIT__?.manualClock && window.__SHIPIT_TUNE__?.renderer);
    await page.selectOption('#quality','medium');
    await page.addStyleTag({content:'.ship-ui, #christmas-card {visibility:hidden!important}'});
    await page.evaluate(()=>{
      const renderer=window.__SHIPIT_TUNE__.renderer, render=renderer.render;
      renderer.render=function(scene,camera){
        const s=window.__n26Camera;
        if(s && scene===window.__SHIPIT_SCENE__){camera.position.set(...s.position);camera.lookAt(...s.target);camera.fov=s.fov;camera.updateProjectionMatrix();}
        return render.call(this,scene,camera);
      };
    });
    await page.waitForFunction(()=>{
      window.__SHIPIT__.step(.01);
      return window.__SHIPIT__.info().render.calls>0;
    },null,{polling:200});
    await advance(50);
  };
  for(const flag of [0,1]){
    await setup(flag,0);
    await shot(`schreibtisch-${flag}`);
    const near=deskShot([0,24,242],[0,-9,0],41);
    await shot(`schreibtisch-nah-${flag}`,near.position,near.target,near.fov);
    await page.evaluate(()=>{window.__n26Camera=null;document.querySelector('#start').click();window.__SHIPIT__.skipFlyin();});
    await advance(50);
    assert.equal(await page.evaluate(()=>window.__SHIPIT__.state()),'village');
    await shot(`dorf-${flag}`,[11,2.4,14],[0,2,-13],65);
    if(flag){
      await shot('muehlrad',[-80,8,-3],[-68,4.0,-13],49);
      await shot('windmuehle',[44,16,-56],[54,14,-77],50);
      // Travel phase has z ≈ −17, +8, +35 at the three requested times.
      let previous=5;
      for(const [name,time] of [['vor-bruecke',5],['unter-bruecke',8.49],['nach-bruecke',17.2]]){
        await advance(Math.round((time-previous)*20)); previous=time;
        const [x,y,z]=await page.evaluate(()=>window.__SHIPIT_SCENE__.getObjectByName('ambient-brook-boat').position.toArray());
        console.log(`Boot ${name}: ${[x,y,z].map(n=>n.toFixed(2)).join(', ')}`);
        if(name==='unter-bruecke') assert.ok(Math.abs(z-8)<1.65);
        const under=name==='unter-bruecke';
        await shot(`boot-${name}`,[x-2.0,y+(under?.24:4.2),z+(under?5.0:7.6)],[x,y+.24,z],53);
      }
    }
  }
  const cabinPoint=([x,y,z])=>[x*800,GLOBE_CENTER.y+(y-.995)*800,z*800];
  for(const flag of [0,1]){
    await setup(flag,1);
    await shot(`huetten-totale-${flag}`,cabinPoint([.10,1.31,1.68]),cabinPoint([.07,1.02,-.35]),55);
  }
} finally {
  await writeFile(join(out,'messung.json'),JSON.stringify({calls,errors},null,2));
  await browser.close();
}
assert.deepEqual(errors,[]);
for(const name of ['schreibtisch','dorf','huetten-totale']) assert.ok(calls[`${name}-1`]-calls[`${name}-0`] <=3,`${name}: ${JSON.stringify(calls)}`);
assert.ok(calls['huetten-totale-1']<=240,`Hütten-Totale: ${calls['huetten-totale-1']}`);
