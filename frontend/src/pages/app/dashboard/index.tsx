import { useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Card } from 'primereact/card';
import { useBadgeSummary } from '../../../hooks/useBadgeSummary';

export default function UserDashboardPage() {
  const ctx = useOutletContext<{ setTitle?: (t: string) => void } | null>();
  const { data } = useBadgeSummary();

  useEffect(() => {
    ctx?.setTitle?.('Dashboard');
  }, [ctx]);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card title="My pending requests">
        <p className="text-3xl font-semibold text-teal-600">
          {data?.personalPending ?? '—'}
        </p>
      </Card>
      <Card title="My pending transactions">
        <p className="text-3xl font-semibold text-teal-600">
          {data?.transactionPending ?? '—'}
        </p>
      </Card>
      <Card title="Updates for you">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Personal: {data?.personalDecisionUnread ?? 0} · Transactions:{' '}
          {data?.transactionDecisionUnread ?? 0}
        </p>
      </Card>
    </div>
  );
}
