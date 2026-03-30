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
  type: string;
  amountUsd: string;
  method: string;
  address: string;
  description: string | null;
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

const typeOptions = [
  { label: 'Deposit', value: 'DEPOSIT' },
  { label: 'Withdraw', value: 'WITHDRAW' },
];

const methodOptions = [
  { label: 'ERC20', value: 'ERC20' },
  { label: 'BEP20', value: 'BEP20' },
  { label: 'TRC20', value: 'TRC20' },
];

function formatUsdInput(raw: string) {
  const cleaned = raw.replace(/[^\d.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length > 2) return parts[0] + '.' + parts.slice(1).join('');
  if (parts[1]?.length > 2) return `${parts[0]}.${parts[1].slice(0, 2)}`;
  return cleaned;
}

export default function TransactionRequestsPanel({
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
  const [form, setForm] = useState({
    type: 'DEPOSIT' as string,
    amount: '',
    method: 'ERC20',
    address: '',
    description: '',
  });
  const [formErr, setFormErr] = useState('');

  const title = mode === 'admin' ? 'Transactions' : 'My Transactions';
  useEffect(() => {
    ctx?.setTitle?.(title);
  }, [ctx, title]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const url =
        mode === 'admin'
          ? '/transaction-requests/admin'
          : '/transaction-requests/me';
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
      await api.patch(`/transaction-requests/${row.id}/read`, { scope });
      void load();
    } catch (e) {
      console.error(e);
    }
  };

  const decide = async (decision: 'approve' | 'reject') => {
    if (!detail) return;
    await api.patch(`/transaction-requests/${detail.id}/decision`, {
      decision,
    });
    setDetail(null);
    void load();
  };

  const submitNew = async () => {
    if (!form.amount || !form.address.trim()) {
      setFormErr('Amount and address are required.');
      return;
    }
    setFormErr('');
    await api.post('/transaction-requests', {
      type: form.type,
      amount: form.amount,
      method: form.method,
      address: form.address.trim(),
      description: form.description.trim() || undefined,
    });
    setNewOpen(false);
    setForm({
      type: 'DEPOSIT',
      amount: '',
      method: 'ERC20',
      address: '',
      description: '',
    });
    void load();
  };

  const typeBody = (row: Row) => (
    <span
      className={
        row.type === 'DEPOSIT'
          ? 'font-medium text-emerald-600 dark:text-emerald-400'
          : 'font-medium text-red-600 dark:text-red-400'
      }
    >
      {row.type === 'DEPOSIT' ? 'Deposit' : 'Withdraw'}
    </span>
  );

  const amountBody = (row: Row) => (
    <span>
      {Number(row.amountUsd).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
      })}
    </span>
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
          style={{ minWidth: '12rem' }}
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
        <Column header="Type" body={typeBody} />
        <Column header="Amount" body={amountBody} />
        <Column field="method" header="Method" />
        <Column
          field="description"
          header="Note"
          body={(r: Row) => r.description || '—'}
        />
        <Column
          header="Status"
          body={(r: Row) => (
            <StatusBadge
              label={r.statusLabel as 'pending' | 'approved' | 'rejected'}
            />
          )}
        />
        <Column
          field="createdAt"
          header="Date"
          body={(r: Row) => new Date(r.createdAt).toLocaleString()}
        />
        <Column
          header="Actions"
          body={(r: Row) => (
            <Button
              label="View"
              size="small"
              className="p-button-outlined"
              onClick={() => void openDetail(r)}
            />
          )}
        />
      </DataTable>

      <Dialog
        header="Transaction details"
        visible={!!detail}
        style={{ width: 'min(520px, 95vw)' }}
        onHide={() => setDetail(null)}
      >
        {detail ? (
          <div className="flex flex-col gap-2 text-sm">
            <p>
              <span className="font-semibold">User: </span>
              {detail.fullname || detail.username}
            </p>
            <p>
              <span className="font-semibold">Type: </span>
              {detail.type}
            </p>
            <p>
              <span className="font-semibold">Amount: </span>
              {Number(detail.amountUsd).toLocaleString('en-US', {
                style: 'currency',
                currency: 'USD',
              })}
            </p>
            <p>
              <span className="font-semibold">Method: </span>
              {detail.method}
            </p>
            <p>
              <span className="font-semibold">Address: </span>
              <span className="break-all">{detail.address}</span>
            </p>
            {detail.description ? (
              <p>
                <span className="font-semibold">Description: </span>
                {detail.description}
              </p>
            ) : null}
            {mode === 'admin' && detail.status === 0 ? (
              <div className="mt-4 flex justify-end gap-2">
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
              <div className="mt-4 flex justify-end">
                <Button
                  label="Cancel request"
                  className="p-button-secondary"
                  onClick={async () => {
                    await api.delete(`/transaction-requests/${detail.id}`);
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
        header="New transaction request"
        visible={newOpen}
        onHide={() => setNewOpen(false)}
        style={{ width: 'min(480px, 95vw)' }}
      >
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium">Type</label>
          <Dropdown
            value={form.type}
            options={typeOptions}
            onChange={(e) => setForm((f) => ({ ...f, type: e.value }))}
            className="w-full"
          />
          <label className="text-sm font-medium">Amount (USD)</label>
          <InputText
            value={form.amount}
            onChange={(e) =>
              setForm((f) => ({ ...f, amount: formatUsdInput(e.target.value) }))
            }
            placeholder="0.00"
            className="w-full"
          />
          <label className="text-sm font-medium">Method</label>
          <Dropdown
            value={form.method}
            options={methodOptions}
            onChange={(e) => setForm((f) => ({ ...f, method: e.value }))}
            className="w-full"
          />
          <label className="text-sm font-medium">Address</label>
          <InputText
            value={form.address}
            onChange={(e) =>
              setForm((f) => ({ ...f, address: e.target.value }))
            }
            className="w-full"
          />
          <label className="text-sm font-medium">Description</label>
          <InputTextarea
            rows={3}
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
            className="w-full"
          />
          {formErr ? <div className="text-sm text-red-600">{formErr}</div> : null}
          <Button
            label="Submit"
            className="bg-teal-600 border-teal-600"
            onClick={() => void submitNew()}
          />
        </div>
      </Dialog>
    </div>
  );
}
