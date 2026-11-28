import { readContent, json } from '@/lib/server';
export const dynamic='force-dynamic';
export async function GET(){try{return json({content:(await readContent()).published});}catch{return json({error:'Content is temporarily unavailable.'},503);}}
