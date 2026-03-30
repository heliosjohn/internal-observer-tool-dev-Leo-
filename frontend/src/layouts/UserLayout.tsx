import { useCallback, useMemo, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import AppLayout from '../components/common/AppLayout';
import { SidebarNavItem } from '../components/common/AppSidebar';
import { useBadgeSummary } from '../hooks/useBadgeSummary';
import { useRealtime } from '../hooks/useRealtime';
import { getStoredUser, setStoredUser } from '../lib/api';

export default function UserLayout() {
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
    const pr =
      Number(badges?.personalPending || 0) +
      Number(badges?.personalDecisionUnread || 0);
    const tr =
      Number(badges?.transactionPending || 0) +
      Number(badges?.transactionDecisionUnread || 0);
    return [
      { to: '/app/dashboard', label: 'Dashboard', icon: 'home' },
      {
        to: '/app/requests',
        label: 'Requests',
        icon: 'requests',
        badge: pr || undefined,
      },
      {
        to: '/app/transactions',
        label: 'Transactions',
        icon: 'tx',
        badge: tr || undefined,
      },
      { to: '/app/finance', label: 'Finance', icon: 'finance' },
    ];
  }, [badges]);

  const notifyDot =
    Number(badges?.personalDecisionUnread || 0) > 0 ||
    Number(badges?.transactionDecisionUnread || 0) > 0;

  const logout = () => {
    localStorage.removeItem('access_token');
    setStoredUser(null);
    navigate('/login', { replace: true });
  };

  return (
    <AppLayout
      title={title}
      mode="user"
      sidebarItems={sidebarItems}
      showNotificationDot={notifyDot}
      username={user?.username}
      onLogout={logout}
    >
      <Outlet context={{ setTitle }} />
    </AppLayout>
  );
}
