import { useCallback, useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import api, { getApiErrorMessage } from '../../../lib/api';
import { requestStatusToBadge } from '../../../lib/request-status';
import UserNewRequestDialog from '../../../components/app/request/UserNewRequestDialog';
import RequestTable, {
  type RequestTableRow,
} from '../../../components/app/request/RequestTable';
import UserRequestDetailDialog from '../../../components/app/request/UserRequestDetailDialog';
import RequestTableHeader from '../../../components/app/request/RequestTableHeader';
import CustomButton from '../../../components/common/CustomButton';
import StatusBadge from '../../../components/common/StatusBadge';

type Row = RequestTableRow;

const SEARCH_DEBOUNCE_MS = 350;

const DEFAULT_PAGE_SIZE = 10;

export default function UserPersonalRequestsPage() {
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
  const [newContent, setNewContent] = useState('');
  const [newErr, setNewErr] = useState('');

  useEffect(() => {
    ctx?.setTitle?.('My Requests');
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
      const res = await api.get<{ items: Row[]; total: number }>(
        '/personal-requests/me',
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
      setRows(res.data.items);
      setTotalRecords(res.data.total);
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
      await api.patch(`/personal-requests/${row.id}/read`, { scope: 'user' });
      void load();
    } catch (e) {
      const msg = getApiErrorMessage(e);
      toast.error(msg);
      console.error(e);
    }
  };

  const submitNew = async () => {
    const t = newContent.trim();
    if (t.length < 20 || t.length > 500) {
      setNewErr('Content must be 20–500 characters.');
      return;
    }
    setNewErr('');
    try {
      await api.post('/personal-requests', { content: t });
      setNewOpen(false);
      setNewContent('');
      void load();
    } catch (e) {
      const msg = getApiErrorMessage(e);
      setNewErr(msg);
      console.error(e);
    }
  };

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
      <RequestTableHeader
        onNewRequest={() => setNewOpen(true)}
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
      <RequestTable
        value={rows}
        loading={loading}
        first={first}
        rows={pageSize}
        totalRecords={totalRecords}
        onPage={(e) => {
          setFirst(e.first);
          setPageSize(e.rows);
        }}
        statusBody={statusBody}
        actionsBody={actionsBody}
      />

      <UserRequestDetailDialog
        request={detail}
        onHide={() => setDetail(null)}
        onAfterMutate={() => void load()}
      />

      <UserNewRequestDialog
        visible={newOpen}
        content={newContent}
        error={newErr}
        onHide={() => {
          setNewOpen(false);
          setNewErr('');
        }}
        onContentChange={setNewContent}
        onSubmit={submitNew}
      />
    </div>
  );
}
