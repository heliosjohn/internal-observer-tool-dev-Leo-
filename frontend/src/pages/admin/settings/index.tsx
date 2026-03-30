import { useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

export default function AdminSettingsPage() {
  const ctx = useOutletContext<{ setTitle?: (t: string) => void } | null>();

  useEffect(() => {
    ctx?.setTitle?.('Settings');
  }, [ctx]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
      <p className="text-sm">
        Settings placeholder. Theme is available from the header toggle.
      </p>
    </div>
  );
}
