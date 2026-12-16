import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Loading, Notice } from '../components/UI.jsx';
import { roleHome } from '../utils/format.js';
export default function ProtectedRoute({ roles }){
  const { user,loading,error,logout }=useAuth();
  if(loading)return <Loading/>;
  if(error&&!user)return <main className="public-container section"><Notice error={error}/><button className="btn btn-primary" onClick={logout}>Return to login</button></main>;
  if(!user)return <Navigate to="/login" replace/>;
  if(!roles.includes(user.role))return <Navigate to={roleHome(user.role)} replace/>;
  return <Outlet/>;
}
