import {createServer} from 'node:http';
import {timingSafeEqual} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {JobStore} from './jobs.js';
const json=(res,status,data)=>{res.writeHead(status,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(data))};
async function read(req){let body='';for await(const chunk of req){body+=chunk;if(body.length>16000)throw Error('Payload too large')}return JSON.parse(body)}
export function app(store,adminKey=''){
 const admin=req=>{const supplied=req.headers.authorization?.replace(/^Bearer /,'')||'';const a=Buffer.from(supplied),b=Buffer.from(adminKey);return b.length>=16&&a.length===b.length&&timingSafeEqual(a,b)};
 return createServer(async(req,res)=>{
   try{
    const url=new URL(req.url,'http://localhost'),p=url.pathname;
    if(req.method==='GET'&&p==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(await readFile(new URL('./public/index.html',import.meta.url)))}
    if(req.method==='GET'&&p==='/api/jobs'){return json(res,200,store.search({q:url.searchParams.get('q')||'',location:url.searchParams.get('location')||'',type:url.searchParams.get('type')||'',page:Number(url.searchParams.get('page')||1)}))}
    const application=p.match(/^\/api\/jobs\/(\d+)\/apply$/);
    if(req.method==='POST'&&application)return json(res,201,store.apply(Number(application[1]),await read(req)));
    if(p.startsWith('/api/admin/')&&!admin(req))return json(res,401,{error:'Employer key required'});
    if(req.method==='POST'&&p==='/api/admin/jobs')return json(res,201,store.create(await read(req)));
    const managed=p.match(/^\/api\/admin\/jobs\/(\d+)\/(applications|close)$/);
    if(managed&&req.method==='GET'&&managed[2]==='applications')return json(res,200,store.listApplications(Number(managed[1])));
    if(managed&&req.method==='POST'&&managed[2]==='close')return json(res,200,{closed:store.closeVacancy(Number(managed[1]))});
    return json(res,404,{error:'Not found'});
   }catch(e){return json(res,400,{error:e.message})}
 });
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){app(new JobStore(process.env.DB_PATH||'jobs.sqlite'),process.env.EMPLOYER_KEY||'').listen(Number(process.env.PORT||3003),'127.0.0.1',()=>console.log('CareerBoard: http://127.0.0.1:3003'))}
