import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { Notice, Brand, Loading } from '../components/UI.jsx';
import { roleHome } from '../utils/format.js';
export default function Login(){
  const { user, loading, error:authError, login, logout }=useAuth();
  const navigate=useNavigate();
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[visible,setVisible]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  if(loading && !busy) return <Loading/>;
  if(user && !busy) return <Navigate to={roleHome(user.role)} replace/>;
  async function submit(e){e.preventDefault();setBusy(true);setError('');try{const result=await login({email,password});navigate(roleHome(result.role),{replace:true});}catch(err){setError(err.message);}finally{setBusy(false);}}
  return <main className="login-wrap public-container"><div className="login-art"><Brand light/><div><div className="eyebrow">STAFF WORKSPACE</div><h1>Great service<br/>starts here.</h1><p>Sign in to manage the moments that make a restaurant run.</p></div><span><LockKeyhole size={17}/> Authorized team members only</span></div><section className="login-form"><div className="eyebrow">WELCOME BACK</div><h1>Sign in</h1><p>Use the account provided by your restaurant administrator.</p><Notice error={error||authError}/>{authError&&<button className="btn btn-outline" onClick={logout}>Clear saved session</button>}<form onSubmit={submit} className="record-form"><label className="field"><span>Email address</span><input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@restaurant.com"/></label><label className="field"><span>Password</span><div className="password-box"><input type={visible?'text':'password'} autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" className="icon-btn" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(!visible)}>{visible?<EyeOff size={20}/>:<Eye size={20}/>}</button></div></label><button disabled={busy} className="btn btn-primary btn-lg">{busy?'Signing in…':'Sign in'}<ArrowRight size={18}/></button></form><Link className="muted" to="/forgot-password">Forgot password?</Link><small>Need an account? Ask your restaurant owner or platform administrator.</small></section></main>;
}
