import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useResource } from '../hooks/useResource.js';
import { PageTitle, Notice, Loading, Modal, DataTable, Refresh } from './UI.jsx';
import RecordForm from './RecordForm.jsx';
export default function ResourcePage({ title, description, path, columns, createFields, editFields, prepareEdit = x => x, extraActions, canEdit = () => true }) {
  const { request } = useAuth();
  const resource = useResource(request, path);
  const [editor, setEditor] = useState(null), [success, setSuccess] = useState('');
  const close = () => setEditor(null);
  const save = async payload => {
    await request(editor.row ? path + '/' + editor.row._id : path, { method: editor.row ? 'PATCH' : 'POST', body: payload });
    close(); setSuccess('Record saved.'); resource.refresh();
  };
  return <><PageTitle title={title} description={description}><Refresh onClick={resource.refresh}/>{createFields && <button className="btn btn-primary" onClick={() => {setSuccess('');setEditor({});}}><Plus size={17}/> Add new</button>}</PageTitle><Notice error={resource.error} success={success}/><section className="panel">{resource.loading ? <Loading/> : <DataTable columns={columns} rows={resource.data || []} actions={editFields || extraActions ? row => <>{editFields && canEdit(row) && <button className="btn btn-small btn-outline" onClick={() => setEditor({row})}>Edit</button>}{extraActions?.(row,resource.refresh)}</> : undefined}/>}</section>{editor && <Modal title={editor.row ? 'Edit record' : 'Add record'} onClose={close}><RecordForm fields={editor.row ? editFields : createFields} initial={editor.row ? prepareEdit(editor.row) : {}} submit={save} onCancel={close}/></Modal>}</>;
}
