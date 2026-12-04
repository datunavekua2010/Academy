import {createClient} from '@supabase/supabase-js';
import {createChildAccountGateway} from './child-account-gateway';
import {createSupabaseChildService} from './child-account-service';

type Environment={CHILD_ACCOUNTS_ENABLED?:string;CHILD_ACCOUNT_ALLOWED_ORIGIN?:string;CHILD_ACCOUNT_RATE_KEY?:string;SUPABASE_URL?:string;SUPABASE_SERVICE_ROLE_KEY?:string;SUPABASE_PUBLISHABLE_KEY?:string};
type EdgeRequest=Request&{cf?:unknown};
const unavailable=()=>new Response(JSON.stringify({error:'unavailable'}),{status:503,headers:{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'}});
/** Real Worker integration; secrets are runtime bindings, never Vite variables. */
export async function handleChildAccount(request:EdgeRequest,env:Environment):Promise<Response>{
 if(env.CHILD_ACCOUNTS_ENABLED!=='true'||!env.CHILD_ACCOUNT_ALLOWED_ORIGIN||!env.CHILD_ACCOUNT_RATE_KEY||!env.SUPABASE_URL||!env.SUPABASE_SERVICE_ROLE_KEY||!env.SUPABASE_PUBLISHABLE_KEY)return unavailable();
 if(!request.cf||request.headers.has('cf-worker')||request.headers.has('cf-ew-via'))return unavailable();
 const network=request.headers.get('cf-connecting-ip');if(!network||!/^[0-9a-f:.]{2,45}$/i.test(network))return unavailable();
 let url:URL;try{url=new URL(env.SUPABASE_URL);}catch{return unavailable();}
 if(url.protocol!=='https:'||!/^[a-z0-9-]+\.supabase\.co$/i.test(url.hostname)||url.username||url.password||url.port||url.pathname!=='/'||url.search||url.hash)return unavailable();
 const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
 const privileged=createClient(env.SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,options);
 const publicAuth=createClient(env.SUPABASE_URL,env.SUPABASE_PUBLISHABLE_KEY,options);
 const service=createSupabaseChildService(privileged,publicAuth,async()=>network);
 return createChildAccountGateway({origin:env.CHILD_ACCOUNT_ALLOWED_ORIGIN,rateKey:env.CHILD_ACCOUNT_RATE_KEY,service})(request);
}
