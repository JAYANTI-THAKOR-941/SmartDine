import { useState } from 'react';
import { Notice } from './UI.jsx';
export default function RecordForm({ fields, initial = {}, submit, label = 'Save changes', onCancel }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map(f => [f.name, initial[f.name] ?? f.default ?? (f.type === 'checkbox' ? false : '')])));
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  async function handle(e) {
    e.preventDefault(); if (busy) return; setBusy(true); setError('');
    try {
      const payload = {};
      for (const f of fields) {
        let v = values[f.name];
        if (f.omitEmpty && v === '') continue;
        if (f.type === 'number') v = Number(v);
        if (f.transform) v = f.transform(v);
        payload[f.name] = v;
      }
      await submit(payload);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <form onSubmit={handle} className="record-form"><Notice error={error}/><div className="form-grid">{fields.map(f => <label key={f.name} className={'field ' + (f.wide ? 'field-wide' : '')}>
    <span>{f.label}{f.required && ' *'}</span>
    {f.type === 'select' ? <select required={f.required} value={values[f.name]} onChange={e => setValues(v => ({ ...v, [f.name]: e.target.value }))}><option value="">Choose…</option>{(f.options || []).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
    : f.type === 'checkbox' ? <span className="check-field"><input type="checkbox" checked={Boolean(values[f.name])} onChange={e => setValues(v => ({ ...v, [f.name]: e.target.checked }))}/> Enabled</span>
    : f.type === 'textarea' ? <textarea rows="4" required={f.required} maxLength={f.maxLength} value={values[f.name]} onChange={e => setValues(v => ({ ...v, [f.name]: e.target.value }))}/>
    : <input type={f.type || 'text'} value={values[f.name]} required={f.required} min={f.min} max={f.max} step={f.step} minLength={f.minLength} maxLength={f.maxLength} placeholder={f.placeholder} autoComplete={f.autoComplete} onChange={e => setValues(v => ({ ...v, [f.name]: e.target.value }))}/>}
    {f.hint && <small>{f.hint}</small>}</label>)}</div><div className="actions form-actions">{onCancel && <button type="button" className="btn btn-outline" onClick={onCancel} disabled={busy}>Cancel</button>}<button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : label}</button></div></form>;
}
