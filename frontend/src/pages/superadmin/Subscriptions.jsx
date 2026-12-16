import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useResource } from '../../hooks/useResource.js';
import { PageTitle, Notice, DataTable, Badge, Loading, Modal, Refresh } from '../../components/UI.jsx';
import RecordForm from '../../components/RecordForm.jsx';
import { dateTime, human, localDate } from '../../utils/format.js';
export default function Subscriptions(){
  const {request}=useAuth();const r=useResource(request,'/admin/subscriptions?limit=100');const restaurants=useResource(request,'/admin/restaurants?limit=100');const [editor,setEditor]=useState(null),[success,setSuccess]=useState('');
  const options=(restaurants.data||[]).map(x=>({value:x._id,label:x.name}));
  const fields=[{name:'restaurant',label:'Restaurant',type:'select',required:true,options},{name:'plan',label:'Plan',type:'select',required:true,default:'basic',options:['basic','professional','enterprise'].map(value=>({value,label:human(value)}))},{name:'status',label:'Status',type:'select',required:true,default:'trial',options:['trial','active','expired','cancelled'].map(value=>({value,label:human(value)}))},{name:'startsAt',label:'Start date',type:'date',required:true},{name:'endsAt',label:'End date',type:'date',required:true}];
  async function save({restaurant,...body}){await request('/admin/restaurants/'+restaurant+'/subscription',{method:'PUT',body});setEditor(null);setSuccess('Subscription record saved.');r.refresh();}
  return <><PageTitle title="Subscriptions" description="Administrative plan records; recurring billing is not enabled."><Refresh onClick={()=>{r.refresh();restaurants.refresh();}}/><button className="btn btn-primary" onClick={()=>setEditor({})}>Set subscription</button></PageTitle><Notice error={r.error||restaurants.error} success={success}/><section className="panel">{r.loading?<Loading/>:<DataTable rows={r.data||[]} columns={[{key:'restaurant',label:'Restaurant',render:x=>options.find(o=>o.value===x.restaurant)?.label||x.restaurant},{key:'plan',label:'Plan',render:x=>human(x.plan)},{key:'status',label:'Status',render:x=><Badge value={x.status}/>},{key:'endsAt',label:'Ends',render:x=>dateTime(x.endsAt)}]} actions={row=><button className="btn btn-small btn-outline" onClick={()=>setEditor({...row,startsAt:localDate(row.startsAt),endsAt:localDate(row.endsAt)})}>Edit</button>}/>}</section>{editor&&<Modal title="Set subscription" onClose={()=>setEditor(null)}><RecordForm fields={fields} initial={editor} submit={save} onCancel={()=>setEditor(null)}/></Modal>}</>;
}
