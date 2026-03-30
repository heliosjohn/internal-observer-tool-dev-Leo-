import { useMemo } from 'react';
import CustomDropdown from '../../common/CustomDropdown';
import CustomInput from '../../common/CustomInput';

export const adminTransactionTableHeaderStatusOptions = [
  { label: 'All statuses', value: null },
  { label: 'Pending', value: 0 },
  { label: 'Approved', value: 1 },
  { label: 'Rejected', value: -1 },
] as const;

export const adminTransactionTableHeaderTypeOptions = [
  { label: 'All types', value: null },
  { label: 'Deposit', value: 'DEPOSIT' },
  { label: 'Withdraw', value: 'WITHDRAW' },
] as const;

export type AdminTransactionTableHeaderProps = {
  status: number | null;
  onStatusChange: (status: number | null) => void;
  userFilter: string;
  onUserFilterChange: (value: string) => void;
  userOptions: { label: string; value: string }[];
  typeFilter: 'DEPOSIT' | 'WITHDRAW' | null;
  onTypeFilterChange: (value: 'DEPOSIT' | 'WITHDRAW' | null) => void;
  searchInput: string;
  debouncedSearch: string;
  onSearchInputChange: (value: string) => void;
};

export default function AdminTransactionTableHeader({
  status,
  onStatusChange,
  userFilter,
  onUserFilterChange,
  userOptions,
  typeFilter,
  onTypeFilterChange,
  searchInput,
  debouncedSearch,
  onSearchInputChange,
}: AdminTransactionTableHeaderProps) {
  const statusLabel = useMemo(
    () =>
      adminTransactionTableHeaderStatusOptions.find((o) => o.value === status)
        ?.label ?? 'All statuses',
    [status],
  );
  const userLabel = useMemo(
    () => userOptions.find((o) => o.value === userFilter)?.label ?? 'All',
    [userOptions, userFilter],
  );

  return (
    <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <CustomDropdown
          label="Status"
          containerClassName="sm:max-w-[13rem]"
          inputId="admin-transaction-status-filter"
          value={status}
          options={[...adminTransactionTableHeaderStatusOptions]}
          onChange={(e) => onStatusChange(e.value)}
          placeholder="All statuses"
          showClear
          valueTemplate={() => (
            <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {statusLabel}
            </span>
          )}
        />

        <CustomDropdown
          label="Type"
          containerClassName="sm:max-w-[13rem]"
          inputId="admin-transaction-type-filter"
          value={typeFilter}
          options={[...adminTransactionTableHeaderTypeOptions]}
          onChange={(e) =>
            onTypeFilterChange(e.value as 'DEPOSIT' | 'WITHDRAW' | null)
          }
          placeholder="All types"
          showClear
        />

        <CustomDropdown
          label="User"
          containerClassName="sm:max-w-[13rem]"
          inputId="admin-transaction-user-filter"
          value={userFilter}
          options={[...userOptions]}
          onChange={(e) =>
            onUserFilterChange(e.value == null ? '' : String(e.value))
          }
          valueTemplate={() => (
            <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {userLabel}
            </span>
          )}
        />

        <CustomInput
          label="Search"
          inputId="admin-transaction-search"
          value={searchInput}
          onValueChange={onSearchInputChange}
          placeholder="Search by user, address or note…"
          pendingCompare={debouncedSearch}
          clearButtonAriaLabel="Clear search"
          containerClassName="min-w-0 flex-1 sm:ml-auto sm:max-w-[28rem] sm:min-w-[14rem]"
        />
      </div>
    </div>
  );
}
