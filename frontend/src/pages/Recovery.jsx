import { useState } from 'react';
import { Link } from 'react-router-dom';
import RecordForm from '../components/RecordForm.jsx';
import { Notice } from '../components/UI.jsx';
import { api } from '../services/api.js';
export function ForgotPassword(){const [message,setMessage]=useState('');return <main className="public-container section guest-entry"><h1>Reset password</h1><Notice success={message}/><RecordForm fields={[{name:'email',label:'Email',type:'email',required:true}]} submit={async body=>setMessage((await api('/auth/forgot-password',{method:'POST',body})).message)} label="Send reset link"/><Link to="/login">Back to login</Link></main>;}
export function ResetPassword(){const [token]=useState(()=>new URLSearchParams(location.hash.slice(1)).get('token')||'');const [message,setMessage]=useState('');return <main className="public-container section guest-entry"><h1>New password</h1><Notice success={message} error={!token?'Reset link is missing.':''}/>{token&&!message&&<RecordForm fields={[{name:'password',label:'New password',type:'password',required:true,minLength:12,maxLength:72,autoComplete:'new-password'}]} submit={async body=>{setMessage((await api('/auth/reset-password',{method:'POST',body:{...body,token}})).message);history.replaceState(history.state,'',location.pathname);}}/>}<Link to="/login">Back to login</Link></main>;}
