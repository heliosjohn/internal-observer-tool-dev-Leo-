import { useRef } from 'react';
import { Menu } from 'primereact/menu';
import { MenuItem } from 'primereact/menuitem';
import { useTheme } from '../../contexts/ThemeContext';

type Props = {
  title: string;
  showNotificationDot?: boolean;
  onLogout: () => void;
  username?: string;
};

/** Popup Menu mounts to body; Prime theme alone often misses Tailwind `dark` — align panel with header via pt. */
const menuPt = {
  root: {
    className:
      '!rounded-lg !border !border-slate-200 !bg-white !p-0 !shadow-lg dark:!border-slate-600 dark:!bg-slate-800',
  },
  menu: { className: '!p-1' },
  menuitem: { className: '!my-0.5' },
  action: {
    className:
      '!rounded-md !text-slate-700 hover:!bg-slate-100 dark:!text-slate-200 dark:hover:!bg-slate-700/90',
  },
  icon: { className: '!text-slate-500 dark:!text-slate-400' },
  label: { className: '!text-sm !font-medium' },
};

export default function AppHeader({
  title,
  showNotificationDot,
  onLogout,
  username,
}: Props) {
  const { theme, toggleTheme } = useTheme();
  const menuRef = useRef<Menu>(null);

  const items: MenuItem[] = [
    {
      label: 'Sign out',
      icon: 'pi pi-sign-out',
      command: () => onLogout(),
    },
  ];

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 dark:border-slate-700 dark:!bg-slate-900">
      <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
        {title}
      </h1>
      <div className="flex items-center gap-2 sm:gap-4">
        <button
          type="button"
          className="relative rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Notifications"
        >
          <i className="pi pi-bell text-xl" />
          {showNotificationDot ? (
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />
          ) : null}
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 dark:text-slate-200 dark:hover:bg-slate-800"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          <i
            className={`text-xl ${theme === 'dark' ? 'pi pi-sun' : 'pi pi-moon'}`}
            aria-hidden
          />
        </button>
        <div className="relative">
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 dark:text-slate-200 dark:hover:bg-slate-800"
            onClick={(e) => menuRef.current?.toggle(e)}
            aria-haspopup="menu"
            aria-label="Account menu"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-600 text-sm font-medium text-white ring-2 ring-white dark:ring-slate-900">
              {(username || '?').slice(0, 1).toUpperCase()}
            </span>
            <span className="pi pi-chevron-down text-xs text-slate-500 dark:text-slate-400" />
          </button>
          <Menu model={items} popup ref={menuRef} pt={menuPt} />
        </div>
      </div>
    </header>
  );
}
