import { sendMail } from './mail.js';
// Explicit test-only internal recipients; no customer details or automatic live sends.
export async function notifyOrder(order){
 if(process.env.ENABLE_TEST_NOTIFICATIONS!=='true')return;
 const message='SmartDine test order '+order.id.slice(-6)+' received. Sign in to the kitchen workspace.';
 const jobs=[];
 if(process.env.OPS_EMAIL)jobs.push(sendMail(process.env.OPS_EMAIL,'SmartDine test order',message));
 const {WHATSAPP_PHONE_NUMBER_ID:id,WHATSAPP_ACCESS_TOKEN:token,WHATSAPP_OPS_RECIPIENT:to,WHATSAPP_ORDER_TEMPLATE:name,WHATSAPP_GRAPH_VERSION:version}=process.env;
 if(id&&token&&to&&name&&/^v\d+\.\d+$/.test(version||''))jobs.push(fetch('https://graph.facebook.com/'+version+'/'+encodeURIComponent(id)+'/messages',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({messaging_product:'whatsapp',to,type:'template',template:{name,language:{code:'en'},components:[{type:'body',parameters:[{type:'text',text:order.id.slice(-6)}]}]}}),signal:AbortSignal.timeout(8000)}).then(r=>{if(!r.ok)throw Error('WhatsApp delivery failed');}));
 const results=await Promise.allSettled(jobs);if(results.some(x=>x.status==='rejected'))console.error('Test notification delivery failed');
}
