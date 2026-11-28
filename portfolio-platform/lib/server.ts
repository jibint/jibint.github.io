import { env } from 'cloudflare:workers';
import { headers } from 'next/headers';
import { getChatGPTUser } from '@/app/chatgpt-auth';
import { contentSchema, initialContent } from './content';
export function database(){if(!env.DB)throw new Error('Database binding unavailable');return env.DB;}
export async function readContent(){
 const row=await database().prepare('SELECT draft,published,version,updated_at FROM portfolio WHERE id=?').bind('main').first<{draft:string;published:string;version:number;updated_at:number}>();
 return row?{draft:contentSchema.parse(JSON.parse(row.draft)),published:contentSchema.parse(JSON.parse(row.published)),version:row.version,updatedAt:row.updated_at}:{draft:initialContent,published:initialContent,version:0,updatedAt:0};
}
export async function adminUser(){
 const user=await getChatGPTUser(); if(!user)return null;
 const existing=await database().prepare('SELECT user_id FROM owner WHERE id=1').first<{user_id:string}>();
 if(existing)return existing.user_id===user.userId?user:null;
 const configured=(env as unknown as {ADMIN_EMAIL?:string}).ADMIN_EMAIL?.toLowerCase();
 if(!configured||user.email.toLowerCase()!==configured)return null;
 await database().prepare('INSERT OR IGNORE INTO owner(id,user_id,email) VALUES(1,?,?)').bind(user.userId,user.email).run();
 const bound=await database().prepare('SELECT user_id FROM owner WHERE id=1').first<{user_id:string}>();
 return bound?.user_id===user.userId?user:null;
}
export function sameOrigin(req:Request){const origin=req.headers.get('origin');return !!origin&&origin===new URL(req.url).origin&&req.headers.get('sec-fetch-site')!=='cross-site';}
export function json(data:unknown,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
export async function boundedJson(req:Request,max=100000){if(Number(req.headers.get('content-length')||0)>max)throw new Error('Request too large');const reader=req.body?.getReader();if(!reader)throw new Error('Empty request');let size=0;const chunks:Uint8Array[]=[];while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw new Error('Request too large');}chunks.push(value);}const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}return JSON.parse(new TextDecoder().decode(bytes));}
export async function requestHeaders(){return headers();}
