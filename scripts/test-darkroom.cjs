const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const repo=path.resolve(__dirname,'..');
const screenshots=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'sg8-'));
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.mjs':'application/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.mp4':'video/mp4','.woff2':'font/woff2'};
const server = http.createServer((request,response)=>{
  const uri=decodeURIComponent(new URL(request.url,'http://localhost').pathname);
  if(!uri.startsWith('/shadowgraph/')) {response.writeHead(404).end();return}
  const name=uri.slice('/shadowgraph/'.length) || 'index.html';
  const file=path.resolve(repo,name);
  if (!file.startsWith(repo+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()){response.writeHead(404).end();return}
  response.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});
  fs.createReadStream(file).on('error',()=>response.destroy()).pipe(response);
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const port=server.address().port;
  const root='http://127.0.0.1:'+port+'/shadowgraph/';
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-dev-shm-usage']});
 const ctx=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
 const p=await ctx.newPage(); p.setDefaultTimeout(7500);
 const js=[]; console.log(screenshots);
 p.on('pageerror',err=>{js.push(err.message);console.log(err.stack)});
 const click=async s=>p.locator(s).click();
 const shot=async n=>p.screenshot({path:path.join(screenshots,'eight-'+n+'.png')});
 try{
 await p.goto(root);await p.locator('#entryLogin744').waitFor();

 await click('.dr-folder');await click('.dr-folder');
 await click('#entryIntro744');
 await p.waitForFunction(()=>document.querySelector('#introFilm')?.duration>=15);
 await click('#drSound');assert(await p.evaluate(()=>!document.querySelector('#introFilm').muted));
 await click('#skipIntro');
 await click('#entryRegister744'); await p.fill('#accessName','Demo77'); await click('#submitKey');
 await p.check('#savedNewKey');await click('#enterWithNewKey');await p.waitForSelector('#homeUser67');await p.waitForTimeout(650);await shot('home');

 await click('#dr-homechat');await p.fill('.dr-panel input','ку');await p.press('.dr-panel input','Enter');
 await p.waitForFunction(()=>document.querySelector('.dr-panel [role=log]')?.innerText.includes('Ку'));
 await click('#dr-close');
 const [file]=await Promise.all([p.waitForEvent('filechooser'),click('#homeImport67')]);
 await file.setFiles(path.join(repo,'docs/examples/demo-project.json'));
 await p.waitForFunction(()=>document.querySelector('#homeRoot67').hidden);
 await p.waitForTimeout(900);

 const desk=async k=>{await click('#dr-desk');await click('#dr-'+k)};
 await shot('board');await desk('room');await p.waitForTimeout(500);await shot('room');
 assert(await p.locator('.dr-clue').count()===37);
 await click('.dr-wall:nth-child(3) .dr-clue >> nth=1');await p.waitForSelector('#dr-goto');await click('.dr-reader button:first-child');await click('#dr-right');await click('#dr-close');
 for(const k of ['pin','history','bin','analysis','atlas','options']){
   await desk(k);if(k==='pin')await click('.dr-panel .arc-row:first-child .btn');
   if(k==='history')await p.waitForSelector('.dr-panel input[type=range]');
   await click('#dr-close')
 }
 await p.locator('#fileInput').setInputFiles(['A','B'].map((name,i)=>({name:name+'.txt',mimeType:'text/plain',buffer:Buffer.from('Оттенок: '+(i?'белый':'чёрный')+'\n2026-03-01 — заметка '+i)})));
 await click('#commitQueue');await click('#doneImport');
 await desk('split');assert.equal(await p.locator('.dr-pair pre').count(),2);await click('#dr-close');
 await desk('analysis');await click('#dr-check');await p.getByText(/оттенок —/i).first().waitFor();await click('#dr-suggest');await p.locator('.dr-accept').first().check();await click('#dr-addfacts');
 await desk('flow');await click('#dr-rename');await p.fill('.dr-panel input','Архив');await click('#dr-apply');
 await desk('flow');await click('#dr-run');await p.getByText('Завершено',{exact:true}).first().waitFor();await click('#dr-close');
 await desk('editor');await p.fill('#dr-mask','Демонстрационная\nПример');await click('#dr-preview');
 const [download]=await Promise.all([p.waitForEvent('download'),click('#dr-export')]);
 const result=await p.evaluate(async encoded=>{
   const pdf=await import('./public/vendor/pdf.mjs');
   pdf.GlobalWorkerOptions.workerSrc=new URL('./public/vendor/pdf.worker.mjs',location.href).href;
   const doc=await pdf.getDocument({data:Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))}).promise;
   let text='',links=0;
   for(let i=1;i<=doc.numPages;i++){
     const page=await doc.getPage(i);
     text+=(await page.getTextContent()).items.map(item=>item.str).join(' ');
     links+=(await page.getAnnotations()).filter(a=>a.url).length;
   }
   return {text,links,pages:doc.numPages};
 },fs.readFileSync(await download.path()).toString('base64'));
 assert.doesNotMatch(result.text,/Демонстрационная|Пример/i);assert.match(result.text,/скрыто/);assert.equal(result.links,0);assert(result.pages>=6);
 console.log('PDF OK',result.pages);
 await click('#dr-close');await p.setViewportSize({width:390,height:820});await desk('room');await p.waitForTimeout(500);await shot('phone');await click('#dr-close');
 assert.deepEqual(js,[]);console.log('Darkroom OK');
 }catch(e){console.log(js);console.log((await p.locator('body').innerText()).slice(-660));await shot('error');throw e}
 finally{await browser.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
