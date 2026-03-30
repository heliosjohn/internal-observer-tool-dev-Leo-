import { useCallback, useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import api, { getApiErrorMessage } from '../../../lib/api';
import { requestStatusToBadge } from '../../../lib/request-status';
import TransactionTable, {
  type TransactionTableRow,
} from '../../../components/app/transaction/TransactionTable';
import TransactionTableHeader from '../../../components/app/transaction/TransactionTableHeader';
import UserTransactionDetailDialog from '../../../components/app/transaction/UserTransactionDetailDialog';
import UserNewTransactionDialog, {
  type UserNewTransactionForm,
} from '../../../components/app/transaction/UserNewTransactionDialog';
import CustomButton from '../../../components/common/CustomButton';
import StatusBadge from '../../../components/common/StatusBadge';

type Row = TransactionTableRow;

const SEARCH_DEBOUNCE_MS = 350;

const DEFAULT_PAGE_SIZE = 10;

const EMPTY_FORM: UserNewTransactionForm = {
  type: 'DEPOSIT',
  amount: '',
  method: 'ERC20',
  address: '',
  description: '',
};

function formatUsdInput(raw: string) {
  const cleaned = raw.replace(/[^\d.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length > 2) return `${parts[0]}.${parts.slice(1).join('')}`;
  if (parts[1]?.length && parts[1].length > 2) {
    return `${parts[0]}.${parts[1].slice(0, 2)}`;
  }
  return cleaned;
}

function normalizeAmountForSubmit(raw: string): string {
  const formatted = formatUsdInput(raw).trim();
  if (formatted === '') return '';
  if (formatted.startsWith('.')) return `0${formatted}`;
  return formatted;
}

export default function UserTransactionRequestsPage() {
  const ctx = useOutletContext<{ setTitle?: (t: string) => void } | null>();
  const listAbortRef = useRef<AbortController | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [first, setFirst] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [detail, setDetail] = useState<Row | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [form, setForm] = useState<UserNewTransactionForm>(EMPTY_FORM);
  const [formErr, setFormErr] = useState('');

  useEffect(() => {
    ctx?.setTitle?.('My Transactions');
  }, [ctx]);

  useEffect(() => {
    return () => listAbortRef.current?.abort();
  }, []);

  useEffect(() => {
    const id = window.setTimeout(
      () => setDebouncedSearch(searchInput.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => window.clearTimeout(id);
  }, [searchInput]);

  const load = useCallback(async () => {
    listAbortRef.current?.abort();
    const ac = new AbortController();
    listAbortRef.current = ac;
    setLoading(true);
    setListError(null);
    try {
      const page = Math.floor(first / pageSize);
      const res = await api.get<{ items: Row[]; total: number } | Row[]>(
        '/transaction-requests/me',
        {
          params: {
            search: debouncedSearch || undefined,
            status: status === null ? undefined : status,
            page,
            pageSize,
          },
          signal: ac.signal,
        },
      );
      if (ac.signal.aborted) return;
      if (Array.isArray(res.data)) {
        setRows(res.data);
        setTotalRecords(res.data.length);
      } else {
        setRows(res.data.items);
        setTotalRecords(res.data.total);
      }
    } catch (e) {
      if (axios.isCancel(e)) return;
      const msg = getApiErrorMessage(e);
      setListError(msg);
      console.error(e);
    } finally {
      if (!ac.signal.aborted) {
        setLoading(false);
      }
    }
  }, [debouncedSearch, status, first, pageSize]);

  useEffect(() => {
    setFirst(0);
  }, [debouncedSearch]);

  useEffect(() => {
    if (totalRecords <= 0) return;
    const totalPages = Math.ceil(totalRecords / pageSize) || 1;
    const maxFirst = Math.max(0, (totalPages - 1) * pageSize);
    if (first > maxFirst) {
      setFirst(maxFirst);
    }
  }, [totalRecords, pageSize, first]);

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
    try {
      await api.patch(`/transaction-requests/${row.id}/read`, { scope: 'user' });
      void load();
      window.dispatchEvent(new Event('observer:refresh'));
    } catch (e) {
      const msg = getApiErrorMessage(e);
      toast.error(msg);
      console.error(e);
    }
  };

  const cancelDetail = async () => {
    if (!detail) return;
    try {
      await api.delete(`/transaction-requests/${detail.id}`);
      setDetail(null);
      void load();
      window.dispatchEvent(new Event('observer:refresh'));
    } catch (e) {
      const msg = getApiErrorMessage(e);
      toast.error(msg);
      console.error(e);
    }
  };

  const submitNew = async () => {
    const amount = normalizeAmountForSubmit(form.amount);
    const address = form.address.trim();
    if (!amount || !address) {
      setFormErr('Amount and address are required.');
      return;
    }
    if (!/^(?:\d+|\d+\.\d{1,2}|\.\d{1,2})$/.test(amount)) {
      setFormErr('Amount must be a valid USD decimal (max 2 decimal places).');
      return;
    }

    setFormErr('');
    try {
      await api.post('/transaction-requests', {
        type: form.type,
        amount,
        method: form.method,
        address,
        description: form.description.trim() || undefined,
      });
      setNewOpen(false);
      setForm(EMPTY_FORM);
      void load();
      window.dispatchEvent(new Event('observer:refresh'));
    } catch (e) {
      const msg = getApiErrorMessage(e);
      setFormErr(msg);
      console.error(e);
    }
  };

  const typeBody = (row: Row) => (
    <span className="inline-flex items-center gap-2">
      {row.isUserViewed === false ? (
        <span
          className="h-2 w-2 shrink-0 rounded-full bg-[#2D7A6D] dark:bg-[#34D399]"
          aria-label="Unread"
          title="Unread"
        />
      ) : null}
      <span
        className={
          row.type === 'DEPOSIT'
            ? 'font-medium text-emerald-600 dark:text-emerald-400'
            : 'font-medium text-rose-600 dark:text-rose-400'
        }
      >
        {row.type === 'DEPOSIT' ? 'Deposit' : 'Withdraw'}
      </span>
    </span>
  );

  const amountBody = (row: Row) => (
    <span className="font-medium text-slate-900 dark:text-[#EDF2F7]">
      {Number(row.amountUsd || 0).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
      })}
    </span>
  );

  const statusBody = (row: Row) => (
    <StatusBadge label={requestStatusToBadge(row.status)} />
  );

  const actionsBody = (row: Row) => (
    <div className="inline-flex overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-sm dark:!border-[#3F444E] dark:!bg-[#374151]">
      <CustomButton
        type="button"
        label="View"
        size="small"
        variant="ghost"
        className="!rounded-l-lg px-4 py-2"
        onClick={() => void openDetail(row)}
      />
    </div>
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:!bg-slate-900">
      <TransactionTableHeader
        onNewTransaction={() => setNewOpen(true)}
        status={status}
        onStatusChange={(v) => {
          setStatus(v);
          setFirst(0);
        }}
        searchInput={searchInput}
        debouncedSearch={debouncedSearch}
        onSearchInputChange={setSearchInput}
      />
      {listError ? (
        <div
          className="mb-4 flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-100 sm:flex-row sm:items-center sm:justify-between"
          role="alert"
        >
          <p className="m-0 min-w-0 flex-1">{listError}</p>
          <CustomButton
            type="button"
            label="Retry"
            variant="rose"
            className="shrink-0 !rounded-lg"
            onClick={() => void load()}
          />
        </div>
      ) : null}

      <TransactionTable
        value={rows}
        loading={loading}
        first={first}
        rows={pageSize}
        totalRecords={totalRecords}
        onPage={(e) => {
          setFirst(e.first);
          setPageSize(e.rows);
        }}
        typeBody={typeBody}
        amountBody={amountBody}
        statusBody={statusBody}
        actionsBody={actionsBody}
      />

      <UserTransactionDetailDialog
        request={detail}
        onHide={() => setDetail(null)}
        onCancel={() => void cancelDetail()}
      />

      <UserNewTransactionDialog
        visible={newOpen}
        form={form}
        error={formErr}
        onHide={() => {
          setNewOpen(false);
          setFormErr('');
        }}
        onFormChange={(next) =>
          setForm({
            ...next,
            amount: formatUsdInput(next.amount),
          })
        }
        onSubmit={submitNew}
      />
    </div>
  );
}
