import { Link } from 'react-router-dom';
import { FeatureGrid } from './Home.jsx';
export default function Features(){return <main className="public-container section"><div className="section-heading"><div className="eyebrow">SMARTDINE FEATURES</div><h1>Built for every service.</h1><p>Explore the connected tools available in the SmartDine MVP.</p></div><FeatureGrid/><div className="section-heading"><Link to="/login" className="btn btn-primary">Sign in to your workspace</Link></div></main>;}
