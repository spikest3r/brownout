import {env} from "cloudflare:workers";
import {api} from "../../../lib/api.mjs";
export const dynamic="force-dynamic";
async function handle(request:Request){try{return await api(request,env)}catch(e){console.error("Pit Shift action failed",e instanceof Error?e.name:"Error");return Response.json({error:"The pit is temporarily unavailable. Please retry."},{status:503,headers:{"cache-control":"no-store"}})}}
export {handle as GET,handle as POST};