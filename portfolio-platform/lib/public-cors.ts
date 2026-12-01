// Only these public APIs may be called from the GitHub Pages frontend.
export const pagesOrigin='https://jibint.github.io';
export function trustedPublicOrigin(request:Request){const origin=request.headers.get('origin');return origin===pagesOrigin||origin===new URL(request.url).origin;}
export function publicCorsHeaders(request:Request){const headers=new Headers({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'});if(request.headers.get('origin')===pagesOrigin)headers.set('Access-Control-Allow-Origin',pagesOrigin);return headers;}
export function publicJson(request:Request,data:unknown,status=200){return Response.json(data,{status,headers:publicCorsHeaders(request)});}
export function publicPreflight(request:Request,method:'GET'|'POST'){
 if(request.headers.get('origin')!==pagesOrigin||request.headers.get('access-control-request-method')!==method)return publicJson(request,{error:'Origin or method is not allowed'},403);
 const requested=(request.headers.get('access-control-request-headers')||'').split(',').map(v=>v.trim().toLowerCase()).filter(Boolean);
 if(requested.some(v=>v!=='content-type'))return publicJson(request,{error:'Headers are not allowed'},403);
 const headers=publicCorsHeaders(request);headers.set('Access-Control-Allow-Methods',method);headers.set('Access-Control-Allow-Headers','Content-Type');headers.set('Access-Control-Max-Age','600');return new Response(null,{status:204,headers});
}
