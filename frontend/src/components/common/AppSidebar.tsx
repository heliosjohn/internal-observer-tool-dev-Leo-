import { NavLink } from 'react-router-dom';

export type SidebarNavItem = {
  to: string;
  label: string;
  icon: 'home' | 'requests' | 'tx' | 'finance' | 'admin' | 'settings' | 'shots';
  badge?: number;
};

const iconClass: Record<SidebarNavItem['icon'], string> = {
  home: 'pi pi-home',
  requests: 'pi pi-comments',
  tx: 'pi pi-wallet',
  finance: 'pi pi-chart-bar',
  admin: 'pi pi-shield',
  settings: 'pi pi-cog',
  shots: 'pi pi-images',
};

/** Design refs: light sidebar #F7F9FB, active #2D7A6D, hover #F0F2F5 + teal accent; dark #1A1D26, hover #262B37 + #10B981 accent, active #28836C */
const SIDEBAR_BG =
  'border-r border-slate-200/90 bg-[#F7F9FB] dark:border-slate-700/60 dark:bg-[#1A1D26]';

function navItemClassName(isActive: boolean) {
  const base =
    'group relative flex items-center gap-3 rounded-lg py-2.5 pl-3 pr-3 text-sm font-medium transition-[background-color,border-color,color] duration-150 border-l-[3px]';

  if (isActive) {
    return [
      base,
      'border-transparent bg-[#2D7A6D] text-white dark:bg-[#28836C]',
      'hover:bg-[#2D7A6D] dark:hover:bg-[#28836C]',
    ].join(' ');
  }

  return [
    base,
    'border-transparent text-[#2D3748] dark:text-white',
    'hover:border-[#2D7A6D] hover:bg-[#F0F2F5]',
    'dark:hover:border-[#10B981] dark:hover:bg-[#262B37]',
  ].join(' ');
}

function navIconClass(isActive: boolean, piClass: string) {
  return [
    piClass,
    'text-lg shrink-0 transition-colors duration-150',
    isActive
      ? 'text-white'
      : 'text-[#2D3748] group-hover:text-[#2D7A6D] dark:text-white dark:group-hover:text-white',
  ].join(' ');
}

type Props = {
  mode: 'admin' | 'user';
  items: SidebarNavItem[];
};

export default function AppSidebar({ mode, items }: Props) {
  return (
    <aside className={`flex w-60 shrink-0 flex-col ${SIDEBAR_BG}`}>
      <div className="flex items-center gap-3 px-4 py-6">
        <div className="flex h-10 w-5 items-center justify-center rounded-full bg-[#2D7A6D] text-lg font-bold text-white dark:bg-[#28836C]">
          R S
        </div>
        <div className="text-sm font-semibold text-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {mode === 'admin' ? 'Admin Panel' : 'User Panel'}
        </div>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-3">
        {items.map((item) => (
          <NavLink key={item.to} to={item.to} className={({ isActive }) => navItemClassName(isActive)}>
            {({ isActive }) => (
              <>
                <i className={navIconClass(isActive, iconClass[item.icon])} />
                <span className="flex-1">{item.label}</span>
                {item.badge != null && item.badge > 0 ? (
                  <span className="shrink-0 rounded-full bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                ) : null}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-200/90 p-3 dark:border-slate-700/50">
        <NavLink
          to={mode === 'admin' ? '/admin/settings' : '/app/settings'}
          className={({ isActive }) => navItemClassName(isActive)}
        >
          {({ isActive }) => (
            <>
              <i className={navIconClass(isActive, 'pi pi-cog')} />
              <span className="flex-1">Settings</span>
            </>
          )}
        </NavLink>
      </div>
    </aside>
  );
}
