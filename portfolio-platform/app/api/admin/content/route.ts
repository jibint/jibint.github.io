import { adminUser, boundedJson, database, json, readContent, sameOrigin } from '@/lib/server';
import { contentSchema } from '@/lib/content';
export const dynamic='force-dynamic';
export async function GET(){if(!await adminUser())return json({error:'Unauthorized'},401);return json(await readContent());}
export async function POST(req:Request){
 if(!sameOrigin(req))return json({error:'Invalid request origin'},403);
 const user=await adminUser();if(!user)return json({error:'Unauthorized'},401);
 try{const body=await boundedJson(req);const content=contentSchema.parse(body.content);if(!Number.isInteger(body.version)||body.version<0||!['save','publish'].includes(body.action))return json({error:'Invalid request'},400);
 const old=await readContent();if(old.version!==body.version)return json({error:'Content changed in another tab. Reload before saving.'},409);
 const now=Date.now();const draft=JSON.stringify(content);const published=body.action==='publish'?draft:JSON.stringify(old.published);
 const result=await database().prepare('INSERT INTO portfolio(id,draft,published,version,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET draft=excluded.draft,published=excluded.published,version=excluded.version,updated_at=excluded.updated_at WHERE portfolio.version=?').bind('main',draft,published,body.version+1,now,body.version).run();
 if(!result.meta.changes)return json({error:'Content changed. Reload before saving.'},409);
 await database().prepare('INSERT INTO audit(id,action,user_id,created_at) VALUES(?,?,?,?)').bind(crypto.randomUUID(),body.action,user.userId,now).run();
 return json({version:body.version+1,updatedAt:now});
 }catch{return json({error:'Check your content fields. URLs must use HTTPS or a local asset path.'},400);}
}
