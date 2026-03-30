import { useCallback, useEffect, useMemo, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { InputTextarea } from 'primereact/inputtextarea';
import { useOutletContext } from 'react-router-dom';
import api from '../../../../lib/api';
import StatusBadge from '../../../common/StatusBadge';

type Row = {
  id: number;
  userId: number;
  username: string;
  fullname: string | null;
  content: string;
  status: number;
  statusLabel: string;
  createdAt: string;
};

const statusOptions = [
  { label: 'All statuses', value: null },
  { label: 'Pending', value: 0 },
  { label: 'Approved', value: 1 },
  { label: 'Rejected', value: -1 },
];

export default function PersonalRequestsPanel({
  mode,
}: {
  mode: 'admin' | 'user';
}) {
  const ctx = useOutletContext<{ setTitle?: (t: string) => void } | null>();
  const [rows, setRows] = useState<Row[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<Row | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [newErr, setNewErr] = useState('');

  const title = mode === 'admin' ? 'Manage Requests' : 'My Requests';
  useEffect(() => {
    ctx?.setTitle?.(title);
  }, [ctx, title]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const url =
        mode === 'admin'
          ? '/personal-requests/admin'
          : '/personal-requests/me';
      const res = await api.get(url, {
        params: {
          search: search || undefined,
          status: status === null ? undefined : status,
        },
      });
      setRows(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [mode, search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const h = () => void load();
    window.addEventListener('observer:refresh', h);
    return () => window.removeEventListener('observer:refresh', h);
  }, [load]);

  const openDetail = async (row: Row) => {
    setDetail(row);
    const scope = mode === 'admin' ? 'admin' : 'user';
    try {
      await api.patch(`/personal-requests/${row.id}/read`, { scope });
      void load();
    } catch (e) {
      console.error(e);
    }
  };

  const decide = async (decision: 'approve' | 'reject') => {
    if (!detail) return;
    await api.patch(`/personal-requests/${detail.id}/decision`, { decision });
    setDetail(null);
    void load();
  };

  const submitNew = async () => {
    const t = newContent.trim();
    if (t.length < 20 || t.length > 500) {
      setNewErr('Content must be 20–500 characters.');
      return;
    }
    setNewErr('');
    await api.post('/personal-requests', { content: t });
    setNewOpen(false);
    setNewContent('');
    void load();
  };

  const statusBody = (row: Row) => (
    <StatusBadge
      label={row.statusLabel as 'pending' | 'approved' | 'rejected'}
    />
  );

  const actionsBody = (row: Row) => (
    <Button
      label="View"
      size="small"
      className="p-button-outlined"
      onClick={() => void openDetail(row)}
    />
  );

  const header = useMemo(
    () => (
      <div className="mb-4 flex flex-wrap items-center gap-3">
        {mode === 'user' ? (
          <Button
            label="New"
            icon="pi pi-plus"
            className="bg-teal-600 border-teal-600"
            onClick={() => setNewOpen(true)}
          />
        ) : null}
        <Dropdown
          value={status}
          options={statusOptions}
          onChange={(e) => setStatus(e.value)}
          placeholder="Filters"
          className="w-14rem"
        />
        <span className="p-input-icon-left ml-auto">
          <i className="pi pi-search" />
          <InputText
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="w-full min-w-[12rem]"
          />
        </span>
      </div>
    ),
    [mode, status, search],
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      {header}
      <DataTable value={rows} loading={loading} dataKey="id" paginator rows={10}>
        {mode === 'admin' ? (
          <Column field="username" header="User" sortable />
        ) : null}
        <Column
          field="content"
          header="Request"
          body={(r: Row) => (
            <span className="line-clamp-2 max-w-md">{r.content}</span>
          )}
        />
        <Column header="Status" body={statusBody} />
        <Column
          field="createdAt"
          header="Submitted"
          body={(r: Row) => new Date(r.createdAt).toLocaleString()}
        />
        <Column header="Actions" body={actionsBody} />
      </DataTable>

      <Dialog
        header="Request Details"
        visible={!!detail}
        style={{ width: 'min(520px, 95vw)' }}
        onHide={() => setDetail(null)}
      >
        {detail ? (
          <div className="flex flex-col gap-3">
            <p>
              <span className="font-semibold">From: </span>
              {detail.fullname || detail.username}
            </p>
            <p>
              <span className="font-semibold">Submitted: </span>
              {new Date(detail.createdAt).toLocaleString()}
            </p>
            <div>
              <div className="mb-1 font-semibold">Request</div>
              <div className="rounded-lg bg-slate-50 p-3 text-sm dark:bg-slate-800">
                {detail.content}
              </div>
            </div>
            {mode === 'admin' && detail.status === 0 ? (
              <div className="mt-2 flex justify-end gap-2">
                <Button
                  label="Reject"
                  className="p-button-danger"
                  onClick={() => void decide('reject')}
                />
                <Button
                  label="Approve"
                  className="bg-teal-600 border-teal-600"
                  onClick={() => void decide('approve')}
                />
              </div>
            ) : null}
            {mode === 'user' && detail.status === 0 ? (
              <div className="mt-2 flex justify-end">
                <Button
                  label="Cancel request"
                  className="p-button-secondary"
                  onClick={async () => {
                    await api.delete(`/personal-requests/${detail.id}`);
                    setDetail(null);
                    void load();
                  }}
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </Dialog>

      <Dialog
        header="New Request"
        visible={newOpen}
        onHide={() => setNewOpen(false)}
        style={{ width: 'min(480px, 95vw)' }}
      >
        <div className="flex flex-col gap-2">
          <InputTextarea
            rows={6}
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            className="w-full"
          />
          <div className="text-xs text-slate-500">
            {newContent.trim().length} / 500 (min 20)
          </div>
          {newErr ? <div className="text-sm text-red-600">{newErr}</div> : null}
          <Button
            label="Send"
            className="bg-teal-600 border-teal-600 mt-2"
            onClick={() => void submitNew()}
          />
        </div>
      </Dialog>
    </div>
  );
}
