import { API_BASE } from './api.js';
export async function downloadReceipt(path,{token,sessionToken}={}){
 const headers={};if(token)headers.Authorization='Bearer '+token;if(sessionToken)headers['X-Session-Token']=sessionToken;
 const response=await fetch(API_BASE+'/api'+path,{headers});if(!response.ok)throw new Error('Receipt unavailable');
 const url=URL.createObjectURL(await response.blob());const a=document.createElement('a');a.href=url;a.download='smartdine-receipt.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
