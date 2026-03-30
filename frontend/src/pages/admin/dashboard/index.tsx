import { useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Card } from 'primereact/card';
import { useBadgeSummary } from '../../../hooks/useBadgeSummary';

export default function AdminDashboardPage() {
  const ctx = useOutletContext<{ setTitle?: (t: string) => void } | null>();
  const { data } = useBadgeSummary();

  useEffect(() => {
    ctx?.setTitle?.('Dashboard');
  }, [ctx]);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card title="Pending requests (unread)">
        <p className="text-3xl font-semibold text-teal-600">
          {data?.personalPendingUnread ?? '—'}
        </p>
      </Card>
      <Card title="Pending transactions (unread)">
        <p className="text-3xl font-semibold text-teal-600">
          {data?.transactionPendingUnread ?? '—'}
        </p>
      </Card>
    </div>
  );
}
