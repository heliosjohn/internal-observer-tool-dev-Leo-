import { useCallback, useMemo, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import AppLayout from '../components/common/AppLayout';
import { SidebarNavItem } from '../components/common/AppSidebar';
import { useBadgeSummary } from '../hooks/useBadgeSummary';
import { useRealtime } from '../hooks/useRealtime';
import { getStoredUser, setStoredUser } from '../lib/api';

export default function AdminLayout() {
  const [title, setTitle] = useState('Dashboard');
  const navigate = useNavigate();
  const user = getStoredUser();
  const { data: badges, refresh } = useBadgeSummary();

  const bump = useCallback(() => {
    void refresh();
    window.dispatchEvent(new Event('observer:refresh'));
  }, [refresh]);

  useRealtime(bump, true);

  const sidebarItems = useMemo((): SidebarNavItem[] => {
    const pr = Number(badges?.personalPendingUnread || 0);
    const tr = Number(badges?.transactionPendingUnread || 0);
    return [
      { to: '/admin/dashboard', label: 'Dashboard', icon: 'home' },
      {
        to: '/admin/request',
        label: 'Requests',
        icon: 'requests',
        badge: pr || undefined,
      },
      {
        to: '/admin/transactions',
        label: 'Transactions',
        icon: 'tx',
        badge: tr || undefined,
      },
      { to: '/admin/finance', label: 'Finance', icon: 'finance' },
      { to: '/admin/screenshots', label: 'Screenshots', icon: 'shots' },
    ];
  }, [badges]);

  const notifyDot =
    Number(badges?.personalPendingUnread || 0) > 0 ||
    Number(badges?.transactionPendingUnread || 0) > 0;

  const logout = () => {
    localStorage.removeItem('access_token');
    setStoredUser(null);
    navigate('/login', { replace: true });
  };

  return (
    <AppLayout
      title={title}
      mode="admin"
      sidebarItems={sidebarItems}
      showNotificationDot={!!notifyDot}
      username={user?.username}
      onLogout={logout}
    >
      <Outlet context={{ setTitle }} />
    </AppLayout>
  );
}
