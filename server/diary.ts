import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';

const lifetime=30*86400;
const cookie='thera_diary';
const fingerprint=(key:string)=>createHash('sha256').update(key).digest('hex');

export function openBoard(memory=false){
  const folder=join(homedir(),'.thera-review');
  if(!memory)mkdirSync(folder,{recursive:true,mode:0o700});
  const db=new DatabaseSync(memory?':memory:':join(folder,'diary.sqlite'));
  db.exec(`
    PRAGMA foreign_keys=ON;
    PRAGMA busy_timeout=3000;
    PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS visitors(
      owner TEXT PRIMARY KEY, expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS posts(
      id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES visitors ON DELETE CASCADE,
      body TEXT NOT NULL, created INTEGER NOT NULL, reported INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS signals(
      post TEXT REFERENCES posts ON DELETE CASCADE, owner TEXT REFERENCES visitors ON DELETE CASCADE,
      kind INTEGER NOT NULL CHECK(kind BETWEEN 0 AND 2), PRIMARY KEY(post,owner)
    );
  `);
  const expire=()=>db.prepare('DELETE FROM visitors WHERE expires<=?').run(Date.now());
  expire();
  const timer=setInterval(expire,3600000);
  timer.unref();
  function close(){clearInterval(timer);db.close();}
  const limits=new Map<string,{until:number;count:number}>();
  function tooMany(key:string,max:number){
    const now=Date.now();
    for(const [id,limit] of limits) if(limit.until<=now)limits.delete(id);
    const bucket=limits.get(key)??{until:now+60000,count:0};
    limits.set(key,bucket);
    return ++bucket.count>max;
  }
  async function handle(req:IncomingMessage,res:ServerResponse){
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Content-Type','application/json; charset=utf-8');
    res.setHeader('X-Content-Type-Options','nosniff');
    function send(code:number,object:unknown){res.statusCode=code;res.end(JSON.stringify(object));}
    function fail(message:string,code=400){send(code,{error:message});}
    try{
      const peer=req.socket.remoteAddress;
      if(peer!=='127.0.0.1' && peer!=='::1' && peer!=='::ffff:127.0.0.1')
        return fail('The diary is available only on this computer.',403);
      const host=req.headers.host??'';
      if(!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)||req.headers.origin!=='http://'+host||
        req.method!=='POST'||req.headers['content-type']!=='application/json'||req.headers['x-thera']!=='diary')
        return fail('The diary is available only in the local review app.',403);
      if(tooMany('all',300))return fail('Please wait a minute and try again.',429);
      let size=0;
      const chunks:Buffer[]=[];
      for await(const chunk of req){
        size+=chunk.length;
        if(size>6000)return fail('Entry too long.',413);
        chunks.push(chunk);
      }
      const input=JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if(!input||typeof input.action!=='string')return fail('Unknown diary request.');
      const {action,id}=input;
      const token=req.headers.cookie?.split('; ').find(c=>c.startsWith(cookie+'='))?.slice(cookie.length+1)??'';
      let owner=fingerprint(token);
      const now=Date.now();
      expire();
      const known=db.prepare('SELECT expires FROM visitors WHERE owner=?').get(owner);
      if(action==='join' && input.adult===true && !known){
        if(tooMany('joins',30))return fail('Too many new sessions. Try again later.',429);
        const fresh=randomBytes(32).toString('hex');
        owner=fingerprint(fresh);
        db.prepare('INSERT INTO visitors VALUES(?,?)').run(owner,now+lifetime*1000);
        res.setHeader('Set-Cookie',cookie+'='+fresh+'; Path=/api/diary; HttpOnly; SameSite=Strict; Max-Age='+lifetime);
      }else if(!known)return fail('Reopen the diary and allow first-party cookies to continue.',401);
      if(action==='erase'){
        db.prepare('DELETE FROM visitors WHERE owner=?').run(owner);
        res.setHeader('Set-Cookie',cookie+'=; Path=/api/diary; HttpOnly; SameSite=Strict; Max-Age=0');
        return send(200,{posts:[]});
      }
      if(!['join','list'].includes(action)&&tooMany(owner,24))return fail('Please take a short pause.',429);
      if(action==='post'){
        if(input.confirmed!==true||typeof input.body!=='string')return fail('Review your entry before sharing.');
        const body=input.body.trim().normalize('NFKC');
        if(!body||body.length>800)return fail('Write between 1 and 800 characters.');
        if(/@|https?:|www\.|(?:\d[\s().+-]*){7}|[\u0000-\u0008\u202a-\u202e]/i.test(body))
          return fail('Remove links, handles, contact details or unusual formatting.');
        if(tooMany(owner+'-posts',5))return fail('Please wait before sharing another entry.',429);
        db.prepare('INSERT INTO posts(id,owner,body,created) VALUES(?,?,?,?)').run(randomUUID(),owner,body,now);
      }else if(['remove','report','signal'].includes(action)){
        if(typeof id!=='string')return fail('Select an entry.');
        if(action==='remove'){
          const changed=db.prepare('DELETE FROM posts WHERE id=? AND owner=?').run(id,owner);
          if(!changed.changes)return fail('This entry is unavailable.',404);
        }else{
          const post=db.prepare('SELECT id FROM posts WHERE id=? AND owner<>? AND reported=0').get(id,owner);
          if(!post)return fail('This entry is unavailable.',404);
          if(action==='report')db.prepare('UPDATE posts SET reported=1 WHERE id=?').run(id);
          else if(input.signal===null)db.prepare('DELETE FROM signals WHERE post=? AND owner=?').run(id,owner);
          else if([0,1,2].includes(input.signal))
            db.prepare('INSERT OR REPLACE INTO signals VALUES(?,?,?)').run(id,owner,input.signal);
          else return fail('Choose a response.');
        }
      }else if(!['list','join'].includes(action))return fail('Unknown diary request.');
      const posts=db.prepare(`
        SELECT p.id,body,created,reported,p.owner=? AS mine,
          sum(CASE WHEN s.kind=0 THEN 1 ELSE 0 END) AS heard,
          sum(CASE WHEN s.kind=1 THEN 1 ELSE 0 END) AS relate,
          sum(CASE WHEN s.kind=2 THEN 1 ELSE 0 END) AS support,
          max(CASE WHEN s.owner=? THEN s.kind ELSE NULL END) AS signal
        FROM posts p LEFT JOIN signals s ON s.post=p.id
        WHERE (p.reported=0 AND p.id IN (SELECT id FROM posts WHERE reported=0 ORDER BY created DESC LIMIT 60))
          OR p.owner=?
        GROUP BY p.id ORDER BY created DESC
      `).all(owner,owner,owner);
      send(200,{posts});
    }catch(error){
      if(error instanceof SyntaxError)return fail('Invalid request.');
      fail('The diary is temporarily unavailable.',503);
    }
  }
  return {handle,close};
}
