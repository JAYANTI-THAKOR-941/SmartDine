import { Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home.jsx';

export default function App() {
  return <Routes>
    <Route path="/" element={<Home />} />
    <Route path="*" element={<main className="mx-auto max-w-4xl p-10"><h1 className="text-2xl font-bold">Page not found</h1><Link to="/" className="underline">Return home</Link></main>} />
  </Routes>;
}
