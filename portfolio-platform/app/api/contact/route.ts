import { trustedPublicOrigin, publicJson, publicPreflight } from '@/lib/public-cors';
import { boundedJson, database } from '@/lib/server';
import { enquirySchema } from '@/lib/content';
export const dynamic='force-dynamic';
export async function POST(req:Request){
 if(!trustedPublicOrigin(req))return publicJson(req,{error:'Invalid request origin'},403);
 try{const parsed=enquirySchema.safeParse(await boundedJson(req,8000));if(!parsed.success)return publicJson(req,{error:'Please check your details and write at least 20 characters.'},400);const v=parsed.data;if(v.website)return publicJson(req,{success:true});
 const ip=req.headers.get('cf-connecting-ip')||'local';const raw=new TextEncoder().encode(ip+new Date().toISOString().slice(0,10));const ipHash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),x=>x.toString(16).padStart(2,'0')).join('');
 const db=database();const existing=await db.prepare('SELECT id FROM messages WHERE id=?').bind(v.id).first();if(existing)return publicJson(req,{success:true});
 const result=await db.prepare("INSERT INTO messages(id,name,email,service,message,ip_hash,status,created_at) SELECT ?,?,?,?,?,?,'new',? WHERE (SELECT count(*) FROM messages WHERE ip_hash=? AND created_at>?)<5").bind(v.id,v.name,v.email,v.service,v.message,ipHash,Date.now(),ipHash,Date.now()-3600000).run();
 if(!result.meta.changes)return publicJson(req,{error:'Too many messages. Please email me directly or try again later.'},429);
 return publicJson(req,{success:true});
 }catch{return publicJson(req,{error:'Your message could not be saved. Please use the email link.'},503);}
}

export function OPTIONS(req:Request){return publicPreflight(req,'POST');}
