import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import api, { getApiErrorMessage } from '../../../lib/api';
import AdminTransactionTable, {
  type AdminTransactionTableRow,
} from '../../../components/admin/transaction/AdminTransactionTable';
import AdminTransactionTableHeader from '../../../components/admin/transaction/AdminTransactionTableHeader';
import AdminTransactionDetailDialog from '../../../components/admin/transaction/AdminTransactionDetailDialog';
import CustomButton from '../../../components/common/CustomButton';
import StatusBadge from '../../../components/common/StatusBadge';
import { requestStatusToBadge } from '../../../lib/request-status';

type Row = AdminTransactionTableRow;

const SEARCH_DEBOUNCE_MS = 350;
const DEFAULT_PAGE_SIZE = 10;

export default function AdminTransactionRequestsPage() {
  const ctx = useOutletContext<{ setTitle?: (t: string) => void } | null>();
  const listAbortRef = useRef<AbortController | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [first, setFirst] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState<number | null>(null);
  const [userFilter, setUserFilter] = useState('');
  const [debouncedUserFilter, setDebouncedUserFilter] = useState('');
  const [users, setUsers] = useState<{ id: number; username: string }[]>(
    [],
  );
  const [typeFilter, setTypeFilter] = useState<'DEPOSIT' | 'WITHDRAW' | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [detail, setDetail] = useState<Row | null>(null);
  const [deciding, setDeciding] = useState(false);

  useEffect(() => {
    ctx?.setTitle?.('Transactions');
  }, [ctx]);

  useEffect(() => {
    return () => listAbortRef.current?.abort();
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      const res = await api.get('/users');
      const list = (res.data as { id: number; username: string }[]).map((u) => ({
        id: u.id,
        username: u.username,
      }));
      setUsers(list);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    const id = window.setTimeout(
      () => setDebouncedSearch(searchInput.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => window.clearTimeout(id);
  }, [searchInput]);

  useEffect(() => {
    const id = window.setTimeout(
      () => {
        const s =
          typeof userFilter === 'string'
            ? userFilter
            : userFilter == null
              ? ''
              : String(userFilter);
        setDebouncedUserFilter(s.trim());
      },
      SEARCH_DEBOUNCE_MS,
    );
    return () => window.clearTimeout(id);
  }, [userFilter]);

  const userOptions = useMemo(
    () => [
      { label: 'All', value: '' },
      ...users.map((u) => ({ label: u.username, value: u.username })),
    ],
    [users],
  );

  const load = useCallback(async () => {
    listAbortRef.current?.abort();
    const ac = new AbortController();
    listAbortRef.current = ac;
    setLoading(true);
    setListError(null);
    try {
      const page = Math.floor(first / pageSize);
      const res = await api.get<{ items: Row[]; total: number } | Row[]>(
        '/transaction-requests/admin',
        {
          params: {
            search: debouncedSearch || undefined,
            user: debouncedUserFilter || undefined,
            type: typeFilter || undefined,
            status: status === null ? undefined : status,
            page,
            pageSize,
          },
          signal: ac.signal,
        },
      );
      if (ac.signal.aborted) return;
      if (Array.isArray(res.data)) {
        // Legacy backend response returns the full list (no pagination).
        // Slice locally so UI paginator stays correct.
        const total = res.data.length;
        setRows(res.data.slice(first, first + pageSize));
        setTotalRecords(total);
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
  }, [
    debouncedSearch,
    debouncedUserFilter,
    typeFilter,
    status,
    first,
    pageSize,
  ]);

  useEffect(() => {
    setFirst(0);
  }, [debouncedSearch, debouncedUserFilter, typeFilter, status]);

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
      await api.patch(`/transaction-requests/${row.id}/read`, {
        scope: 'admin',
      });
      void load();
      window.dispatchEvent(new Event('observer:refresh'));
    } catch (e) {
      const msg = getApiErrorMessage(e);
      toast.error(msg);
      console.error(e);
    }
  };

  const decide = async (decision: 'approve' | 'reject') => {
    if (!detail || deciding) return;
    setDeciding(true);
    try {
      await api.patch(`/transaction-requests/${detail.id}/decision`, {
        decision,
      });
      setDetail(null);
      void load();
      window.dispatchEvent(new Event('observer:refresh'));
    } catch (e) {
      const msg = getApiErrorMessage(e);
      toast.error(msg);
      console.error(e);
    } finally {
      setDeciding(false);
    }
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
    <span className="font-medium text-slate-900 dark:!text-[#EDF2F7]">
      {Number(row.amountUsd).toLocaleString('en-US', {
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
      <AdminTransactionTableHeader
        status={status}
        onStatusChange={(v) => {
          setStatus(v);
          setFirst(0);
        }}
        userFilter={userFilter}
        onUserFilterChange={(v) => {
          setUserFilter(v);
          setFirst(0);
        }}
        userOptions={userOptions}
        typeFilter={typeFilter}
        onTypeFilterChange={(v) => {
          setTypeFilter(v);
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
      <AdminTransactionTable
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

      <AdminTransactionDetailDialog
        request={detail}
        onHide={() => setDetail(null)}
        onDecision={(d) => void decide(d)}
        deciding={deciding}
      />
    </div>
  );
}
