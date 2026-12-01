import { publicJson, publicPreflight } from '@/lib/public-cors';
import { readContent } from '@/lib/server';
export const dynamic='force-dynamic';
export async function GET(req:Request){try{const content=(await readContent()).published;content.profile.github='';return publicJson(req,{content});}catch{return publicJson(req,{error:'Content is temporarily unavailable.'},503);}}

export function OPTIONS(req:Request){return publicPreflight(req,'GET');}
