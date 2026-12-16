import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { Brand } from '../components/UI.jsx';
export default function PublicLayout() {
  const [open,setOpen] = useState(false);
  return <div className="public-shell"><header className="public-header"><div className="public-nav"><Link to="/" aria-label="SmartDine home"><Brand/></Link><button className="icon-btn mobile-menu" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button><nav className={open ? 'public-links open' : 'public-links'} onClick={() => setOpen(false)}><NavLink to="/">Home</NavLink><NavLink to="/features">Features</NavLink><NavLink to="/about">About</NavLink><NavLink to="/menu">QR menu</NavLink><Link className="btn btn-primary" to="/login">Staff login <ArrowUpRight size={16}/></Link></nav></div></header><Outlet/><footer className="public-footer"><div className="public-container footer-inner"><div><Brand light/><p>One connected restaurant experience.<br/>Scan. Order. Enjoy.</p></div><div className="footer-links"><Link to="/features">Features</Link><Link to="/about">About SmartDine</Link><Link to="/login">Staff portal</Link><Link to="/menu">Guest menu</Link></div><small>© {new Date().getFullYear()} SmartDine. All rights reserved.</small></div></footer></div>;
}
