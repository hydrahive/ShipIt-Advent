import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
const out = process.env.SHIPIT_SCREENSHOTS;
const url = new URL(process.env.SHIPIT_URL);
await mkdir(out, { recursive:true });
const flags = 'cabin:1,transition:1,filmlook:1,dorfLook:1,kugelLeben:1,kugelSchnee:1';
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE ?? join(process.env.HOME,'.cache/ms-playwright/chromium-1248/chrome-linux64/chrome'),args:['--use-gl=angle','--use-angle=vulkan','--enable-features=Vulkan','--disable-vulkan-surface']});
try {
 for (const [label, extra] of [['a',''],['b',',filmlook:0'],['c',',transition:0'],['d',',dorfLook:0'],['shell-aus',''],['post-aus',',postfx:0'],['msaa-aus',''],['bloom-aus','']]) {
  const page = await browser.newPage({viewport:{width:1920,height:1080}});
  try {
   const errors=[];
   page.on('pageerror', e=>errors.push(e.message));
   page.on('console', m=>{if(m.type()==='error')errors.push(m.text());});
   url.search = new URLSearchParams({debug:'',ff:flags+extra});
   await page.goto(url.href,{timeout:60000});
   await page.waitForFunction(()=>window.__SHIPIT__?.info().render.calls>0,null,{timeout:60000});
   await page.selectOption('#quality','high');
   await page.click('#start');
   await page.waitForFunction(()=>window.__SHIPIT__.state()==='village',null,{timeout:60000});
   await page.evaluate(label=>{
    const d=window.__SHIPIT__, scene=window.__SHIPIT_SCENE__, {renderer}=window.__SHIPIT_TUNE__;
    const anchors=d.anchors();
    for (const id of ['npc:elf',...Object.keys(anchors).filter(k=>k.startsWith('present:'))]) {
      d.teleport(anchors[id][0],anchors[id][2]);
      if(d.snapshot().nearest!==id || !d.interactNearest()) throw Error(`Quest: ${id}`);
    }
    d.teleport(3,22); d.look(d.snapshot().yaw/.0025,-155);
    if (label==='shell-aus') scene.getObjectByName('globe-glass').visible=false;
    const render=renderer.render;
    window.hdrSample=null;
    renderer.render=function(s,c) {
      const target=this.getRenderTarget();
      if(label==='msaa-aus' && target?.samples && !target.testSingleSample) {target.dispose();target.samples=0;target.testSingleSample=true;}
      if(label==='bloom-aus' && target?.texture.name.startsWith('UnrealBloomPass.')) {this.clear();return;}
      render.call(this,s,c);
      if(!window.hdrSample && s===scene && target?.texture.name==='EffectComposer.rt2' && d.fxInfo().fireworks>0) {
        const gl=this.getContext(), w=target.width, h=target.height;
        const data=new Uint16Array(w*h*4);
        this.readRenderTargetPixels(target,0,0,w,h,data);
        let nan=0,inf=0,over64=0,zero=0;
        for(let i=0;i<data.length;i++){if(i%4===3)continue;const bits=data[i]&0x7fff;if(bits>0x7c00)nan++;else if(bits===0x7c00)inf++;else if(bits>0x5400)over64++;else if(!bits)zero++;}
        const rows=[.1,.3,.5,.7,.9].map(y=>Array.from(data.slice((Math.floor(h*y)*w+(w>>1))*4,(Math.floor(h*y)*w+(w>>1))*4+4)));
        window.hdrSample={w,h,nan,inf,over64,zero,rows,error:gl.getError()};
      }
    };
   },label);
   await page.waitForFunction(()=>window.__SHIPIT__.fxInfo().fireworks>0,null,{timeout:60000});
   await page.screenshot({path:join(out,`spiel-finale-${label}.png`),timeout:60000});
   console.log(label,JSON.stringify(await page.evaluate(()=>({post:window.__SHIPIT__.fxInfo().post,hdr:window.hdrSample}))),JSON.stringify(errors));
  } catch(e) {console.error(label,e);process.exitCode=1;} finally {await page.close();}
 }
} finally {await browser.close();}
