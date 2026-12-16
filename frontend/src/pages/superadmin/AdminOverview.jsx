import { Link } from 'react-router-dom';
import { Store, CheckCircle2, CreditCard, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useResource } from '../../hooks/useResource.js';
import { PageTitle, Stat, Notice, Loading, DataTable, Badge, Refresh } from '../../components/UI.jsx';
export default function AdminOverview(){
  const {request}=useAuth();const restaurants=useResource(request,'/admin/restaurants?limit=100');const subscriptions=useResource(request,'/admin/subscriptions?limit=100');const rows=restaurants.data||[];
  return <><PageTitle eyebrow="PLATFORM CONTROL" title="Platform overview" description="Monitor restaurants and subscription records."><Refresh onClick={()=>{restaurants.refresh();subscriptions.refresh();}}/><Link to="/admin/restaurants" className="btn btn-primary">Manage restaurants</Link></PageTitle><Notice error={restaurants.error||subscriptions.error}/>{restaurants.loading||subscriptions.loading?<Loading/>:<><div className="stats-grid"><Stat label="Restaurants in current list" value={rows.length} icon={Store}/><Stat label="Active in current list" value={rows.filter(r=>r.active).length} icon={CheckCircle2}/><Stat label="Subscription records" value={(subscriptions.data||[]).length} icon={CreditCard}/></div><section className="panel"><h2>Recent restaurants</h2><DataTable rows={rows.slice(0,8)} columns={[{key:'name',label:'Restaurant'},{key:'slug',label:'Slug'},{key:'active',label:'Status',render:r=><Badge value={r.active?'active':'inactive'}/>}]}/><p className="muted">Counts reflect the most recent 100 records returned by the API.</p></section></>}</>;
}
