import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

// Never run synthetic diary interactions against the reviewer's database.
process.env.THERA_EPHEMERAL='1';
const app=await createServer({server:{host:'127.0.0.1',port:5204,strictPort:true,open:false}});
await app.listen();
let browser;
try {
  const base='http://127.0.0.1:5204';
  browser=await chromium.launch({channel:'msedge',headless:true});
  const postRequest=(origin,data)=>fetch(base+'/api/diary',{
    method:'POST',headers:{origin,'X-Thera':'diary','Content-Type':'application/json'},body:JSON.stringify(data)
  });
  assert.equal((await postRequest('http://localhost:5204',{action:'join',adult:true})).status,403);
  assert.equal((await postRequest(base,{action:'join',adult:false})).status,401);
  const [a,b]=await Promise.all([390,1366].map(async width=>{
    const page=await browser.newPage({viewport:{width,height:860}});
    page.setDefaultTimeout(6500);
    await page.goto(base+'/journal');
    await page.getByRole('button',{name:'I am 18 or older'}).click();
    await page.getByRole('heading',{name:'Personal journal'}).waitFor();
    return page;
  }));
  const click=(p,name)=>p.getByRole('button',{name,exact:true}).click();
  const before=[];
  a.on('request',req=>{
    if(req.url().includes('/api/diary'))before.push(req.postData());
  });
  await click(a,'Empathy');
  await a.getByRole('textbox',{name:/What might/}).fill('Private synthetic reflection');
  await click(a,'Listening');
  await click(a,'Save entry');
  await a.reload();
  await a.getByText(/You used the empathy prompt/).waitFor();
  assert.equal(before.length,0);
  for(const p of [a,b]){
    await p.getByRole('link',{name:'Community diary',exact:true}).click();
    await p.getByRole('checkbox').check();
    await click(p,'Open community diary');
    await p.getByText('Diary opened.').waitFor();
    assert.equal(await p.getByRole('textbox').inputValue(),'');
  }
  const sample='Fictional practice. I asked about an assignment.';
  const post=async body=>{
    await a.getByRole('textbox').fill(body);
    await click(a,'Preview entry');
    await click(a,'Share anonymously');
  };
  await post('Contact me at test@example.org');
  await a.getByText(/Remove links/).waitFor();
  await click(a,'Edit before sharing');
  await post(sample);
  await a.getByText('Entry shared.').waitFor();
  await click(b,'Refresh');
  await b.getByText(sample).waitFor();
  assert.equal(await b.getByText('Private synthetic reflection').count(),0);
  assert.equal(await b.getByRole('button',{name:'Delete post'}).count(),0);
  const api=async(p,data)=>p.evaluate(async input=>{
    const res=await fetch('/api/diary',{method:'POST',headers:{'X-Thera':'diary','Content-Type':'application/json'},body:JSON.stringify(input)});
    return {status:res.status,data:await res.json()};
  },data);
  const item=(await api(b,{action:'list'})).data.posts[0];
  assert.ok(!('owner' in item));
  assert.equal((await api(a,{action:'signal',id:item.id,signal:0})).status,404);
  assert.equal((await api(a,{action:'post',body:'No confirmation'})).status,400);
  assert.equal((await api(a,{action:'post',body:'a'.repeat(801),confirmed:true})).status,400);
  assert.equal((await api(b,{action:'remove',id:item.id})).status,404);
  await click(b,'I hear you · 0');
  await b.getByRole('button',{name:'I hear you · 1'}).waitFor();
  await click(a,'Refresh');
  await a.getByText('I hear you · 1').waitFor();
  await click(b,'I can relate · 0');
  await b.getByRole('button',{name:'I hear you · 0'}).waitFor();
  await click(b,'I can relate · 1');
  await b.getByRole('button',{name:'I can relate · 0'}).waitFor();
  await click(b,'Report post');
  await click(b,'Report and hide for everyone');
  await b.getByText(/Entry hidden for everyone/).waitFor();
  await click(a,'Refresh');
  await a.getByText(/Hidden for review/).waitFor();
  await click(a,'Delete post');
  await click(a,'Confirm deletion');
  await a.getByText('Entry removed.').waitFor();
  await post('A second fictional example.');
  await a.getByText('Entry shared.').waitFor();
  await a.getByText('Remove my community data').click();
  await click(a,'Confirm removal and leave');
  await a.getByText(/Your posts and responses were removed/).waitFor();
  assert.equal((await api(b,{action:'list'})).data.posts.length,0);
  assert.equal((await api(a,{action:'list'})).status,401);
  assert.ok(before.every(body=>!body.includes('Private synthetic')));
  await a.goto(base+'/journal');
  await a.getByText(/You used the empathy prompt/).waitFor();
  console.log('Two independent sessions passed. Journal isolation, owner controls, responses, reports and erasure verified.');
} finally {
  await browser?.close();
  await app.close();
}
