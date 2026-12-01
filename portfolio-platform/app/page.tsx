import { readContent } from '@/lib/server';
import Portfolio from '@/components/Portfolio';
export const dynamic='force-dynamic';
export default async function Home(){const {published}=await readContent();published.profile.github='';const structured={'@context':'https://schema.org','@type':'Person',name:published.profile.name,jobTitle:published.profile.role,email:published.profile.email,url:'https://jibin-engineering.jibreader.chatgpt.site',sameAs:[published.profile.linkedin,published.profile.github].filter(Boolean),knowsAbout:published.skills.flatMap(s=>s.items.split(',').map(v=>v.trim()))};return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/><Portfolio content={published}/></>}
