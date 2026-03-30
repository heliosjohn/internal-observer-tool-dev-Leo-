import { ReactNode } from 'react';
import AppHeader from './AppHeader';
import AppSidebar, { SidebarNavItem } from './AppSidebar';

type Props = {
  title: string;
  mode: 'admin' | 'user';
  sidebarItems: SidebarNavItem[];
  showNotificationDot?: boolean;
  username?: string;
  onLogout: () => void;
  children: ReactNode;
};

export default function AppLayout({
  title,
  mode,
  sidebarItems,
  showNotificationDot,
  username,
  onLogout,
  children,
}: Props) {
  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-900 dark:text-slate-100">
      <AppSidebar mode={mode} items={sidebarItems} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader
          title={title}
          showNotificationDot={showNotificationDot}
          onLogout={onLogout}
          username={username}
        />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
