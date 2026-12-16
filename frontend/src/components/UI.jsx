import { AlertCircle, Inbox, LoaderCircle, RefreshCw, X, CheckCircle2 } from 'lucide-react';
import { human } from '../utils/format.js';
export function Brand({ light = false }) {
  return <span className={'brand ' + (light ? 'brand-light' : '')}><img src="/favicon.svg" alt="" width="40" height="40"/><span>Smart<span className="brand-accent">Dine</span><small>RESTAURANT OS</small></span></span>;
}
export function PageTitle({ eyebrow, title, description, children }) {
  return <div className="page-title"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{children && <div className="actions">{children}</div>}</div>;
}
export function Notice({ error, success }) {
  if (!error && !success) return null;
  return <div role={error ? 'alert' : 'status'} className={'notice ' + (error ? 'notice-error' : 'notice-ok')}>{error ? <AlertCircle size={18}/> : <CheckCircle2 size={18}/>}<span>{error || success}</span></div>;
}
export function Loading() { return <div role="status" className="empty"><LoaderCircle className="spin" size={25}/> Loading…</div>; }
export function Empty({ text = 'No records yet.' }) { return <div className="empty"><Inbox size={27}/><p>{text}</p></div>; }
export function Refresh({ onClick }) { return <button type="button" className="btn btn-outline" onClick={onClick}><RefreshCw size={16}/> Refresh</button>; }
export function Badge({ value }) { return <span className={'status status-' + String(value).toLowerCase().replaceAll(' ','-')}>{human(value)}</span>; }
export function Stat({ label, value, detail, icon: Icon }) { return <article className="stat"><div className="stat-top"><span>{label}</span>{Icon && <Icon size={20}/>}</div><strong>{value}</strong>{detail && <small>{detail}</small>}</article>; }
export function Modal({ title, children, onClose }) {
  return <div className="modal-shade" onClick={onClose}><section role="dialog" aria-modal="true" aria-label={title} className="modal" onClick={e => e.stopPropagation()}><div className="modal-head"><h2>{title}</h2><button className="icon-btn" type="button" aria-label="Close dialog" onClick={onClose}><X size={21}/></button></div>{children}</section></div>;
}
export function DataTable({ columns, rows, actions, empty = 'No records yet.' }) {
  if (!rows?.length) return <Empty text={empty}/>;
  return <div className="table-scroll"><table><thead><tr>{columns.map(c => <th key={c.key}>{c.label}</th>)}{actions && <th>Actions</th>}</tr></thead><tbody>{rows.map(row => <tr key={row._id || row.id}>{columns.map(c => <td key={c.key}>{c.render ? c.render(row) : String(row[c.key] ?? '—')}</td>)}{actions && <td><div className="actions">{actions(row)}</div></td>}</tr>)}</tbody></table></div>;
}
