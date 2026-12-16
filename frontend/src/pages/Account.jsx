import { useNavigate } from 'react-router-dom';
import RecordForm from '../components/RecordForm.jsx';
import { PageTitle } from '../components/UI.jsx';
import { useAuth } from '../context/AuthContext.jsx';
export default function Account(){const {request,logout}=useAuth();const nav=useNavigate();return <><PageTitle title="Account security" description="Change your staff password."/><section className="panel"><RecordForm fields={[{name:'currentPassword',label:'Current password',type:'password',required:true,autoComplete:'current-password'},{name:'password',label:'New password',type:'password',required:true,minLength:12,maxLength:72,autoComplete:'new-password'}]} submit={async body=>{await request('/auth/change-password',{method:'POST',body});logout();nav('/login',{replace:true});}}/></section></>;}
