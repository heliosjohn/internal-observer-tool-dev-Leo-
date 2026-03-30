import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { useOutletContext } from 'react-router-dom';
import api, { getApiErrorMessage } from '../../../lib/api';
import CustomButton from '../../../components/common/CustomButton';
import FinanceTable, {
  type FinanceTableRow,
} from '../../../components/app/finance/FinanceTable';
import FinanceVolumeChart, {
  type FinanceChartPoint,
} from '../../../components/app/finance/FinanceVolumeChart';
import AdminFinanceTableHeader from '../../../components/admin/finance/AdminFinanceTableHeader';
import type {
  FinancePeriodValue,
  FinanceTypeFilterValue,
} from '../../../components/app/finance/FinanceTableHeader';

const DEFAULT_PAGE_SIZE = 10;

export default function AdminFinancePage() {
  const ctx = useOutletContext<{ setTitle?: (t: string) => void } | null>();
  const listAbortRef = useRef<AbortController | null>(null);
  const [period, setPeriod] = useState<FinancePeriodValue>('month');
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [typeFilter, setTypeFilter] = useState<FinanceTypeFilterValue>('ALL');
  const [filterUserId, setFilterUserId] = useState<number | null>(null);
  const [users, setUsers] = useState<{ id: number; username: string }[]>(
    [],
  );
  const [rows, setRows] = useState<FinanceTableRow[]>([]);
  const [chart, setChart] = useState<FinanceChartPoint[]>([]);
  const [first, setFirst] = useState(0);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  useEffect(() => {
    ctx?.setTitle?.('Finance');
  }, [ctx]);

  useEffect(() => {
    return () => listAbortRef.current?.abort();
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data as { id: number; username: string }[]);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const load = useCallback(async () => {
    listAbortRef.current?.abort();
    const ac = new AbortController();
    listAbortRef.current = ac;
    setLoading(true);
    setListError(null);
    try {
      const page = Math.floor(first / pageSize);
      const paramsBase: Record<string, string | number | undefined> = {
        period,
      };
      if (period === 'custom_month') {
        paramsBase.year = year;
        paramsBase.month = month;
      }
      if (typeFilter !== 'ALL') {
        paramsBase.type = typeFilter;
      }
      if (filterUserId != null) {
        paramsBase.userId = filterUserId;
      }

      const [tRes, cRes] = await Promise.all([
        api.get<{ items: FinanceTableRow[]; total: number } | FinanceTableRow[]>(
          '/finance/transactions',
          {
            params: {
              ...paramsBase,
              page,
              pageSize,
            },
            signal: ac.signal,
          },
        ),
        api.get<FinanceChartPoint[]>('/finance/chart', {
          params: paramsBase,
          signal: ac.signal,
        }),
      ]);

      if (ac.signal.aborted) return;

      if (Array.isArray(tRes.data)) {
        const total = tRes.data.length;
        setRows(tRes.data.slice(first, first + pageSize));
        setTotalRecords(total);
      } else {
        setRows(tRes.data.items);
        setTotalRecords(tRes.data.total);
      }

      setChart(cRes.data);
    } catch (e) {
      if (axios.isCancel(e)) return;
      const msg = getApiErrorMessage(e);
      setListError(msg);
      console.error(e);
    } finally {
      if (!ac.signal.aborted) setLoading(false);
    }
  }, [period, year, month, typeFilter, filterUserId, first, pageSize]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const h = () => void load();
    window.addEventListener('observer:refresh', h);
    return () => window.removeEventListener('observer:refresh', h);
  }, [load]);

  useEffect(() => {
    setFirst(0);
  }, [period, year, month, typeFilter, filterUserId]);

  useEffect(() => {
    if (totalRecords <= 0) return;
    const totalPages = Math.ceil(totalRecords / pageSize) || 1;
    const maxFirst = Math.max(0, (totalPages - 1) * pageSize);
    if (first > maxFirst) {
      setFirst(maxFirst);
    }
  }, [totalRecords, pageSize, first]);

  const monthOptions = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        label: new Date(2000, i, 1).toLocaleString('en', { month: 'long' }),
        value: i + 1,
      })),
    [],
  );

  const yearOptions = useMemo(() => {
    const y = new Date().getFullYear();
    return Array.from({ length: 6 }, (_, i) => ({
      label: String(y - i),
      value: y - i,
    }));
  }, []);

  const userOptions = useMemo(
    () => [
      { label: 'All users', value: null },
      ...users.map((u) => ({ label: u.username, value: u.id })),
    ],
    [users],
  );

  return (
    <div className="flex flex-col gap-6">
      <AdminFinanceTableHeader
        period={period}
        year={year}
        month={month}
        typeFilter={typeFilter}
        onPeriodChange={setPeriod}
        onYearChange={setYear}
        onMonthChange={setMonth}
        onTypeFilterChange={setTypeFilter}
        userFilterId={filterUserId}
        onUserFilterIdChange={setFilterUserId}
        userOptions={userOptions}
        yearOptions={yearOptions}
        monthOptions={monthOptions}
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

      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-10">
        <div className="min-h-[31rem] xl:col-span-5">
          <FinanceVolumeChart data={chart} period={period} />
        </div>
        <div className="min-h-[31rem] xl:col-span-5">
          <FinanceTable
            value={rows}
            loading={loading}
            first={first}
            rows={pageSize}
            totalRecords={totalRecords}
            onPage={(e) => {
              setFirst(e.first);
              setPageSize(e.rows);
            }}
          />
        </div>
      </div>
    </div>
  );
}
