import React, {useEffect,useState} from 'react';
import {hydrateRoot} from 'react-dom/client';
import Portfolio from '../../components/Portfolio';
import type {PortfolioContent} from '../../lib/content';
import snapshot from './content.json';
import '../../app/globals.css';
const backend='https://jibin-engineering.jibreader.chatgpt.site';
function prepare(content:PortfolioContent){const c=structuredClone(content);c.profile.github='';for(const project of c.projects){if(project.image.startsWith('/'))project.image=backend+project.image;}if(c.profile.heroImage.startsWith('/'))c.profile.heroImage=backend+c.profile.heroImage;if(c.profile.resumeUrl.startsWith('/'))c.profile.resumeUrl=backend+c.profile.resumeUrl;return c;}
function App(){const [content,setContent]=useState(snapshot.content as PortfolioContent);useEffect(()=>{const abort=new AbortController();const timeout=setTimeout(()=>abort.abort(),8000);fetch(backend+'/api/content',{credentials:'omit',signal:abort.signal}).then(response=>{if(!response.ok)throw new Error('Content unavailable');return response.json() as Promise<{content:PortfolioContent}>}).then(data=>{if(data.content?.profile&&Array.isArray(data.content.projects)&&Array.isArray(data.content.skills))setContent(prepare(data.content))}).catch(()=>{}).finally(()=>clearTimeout(timeout));return()=>{clearTimeout(timeout);abort.abort()}},[]);return <Portfolio content={content} apiBase={backend} showAdminLink={false}/>;}
hydrateRoot(document.getElementById('root')!,<App/>);
