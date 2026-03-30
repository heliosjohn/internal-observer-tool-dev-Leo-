import { useMemo } from 'react';
import CustomDropdown from '../../common/CustomDropdown';
import CustomInput from '../../common/CustomInput';

export const adminRequestTableHeaderStatusOptions = [
  { label: 'All statuses', value: null },
  { label: 'Pending', value: 0 },
  { label: 'Approved', value: 1 },
  { label: 'Rejected', value: -1 },
] as const;

export type AdminRequestTableHeaderProps = {
  status: number | null;
  onStatusChange: (status: number | null) => void;
  searchInput: string;
  debouncedSearch: string;
  onSearchInputChange: (value: string) => void;
};

export default function AdminRequestTableHeader({
  status,
  onStatusChange,
  searchInput,
  debouncedSearch,
  onSearchInputChange,
}: AdminRequestTableHeaderProps) {
  const statusLabel = useMemo(
    () =>
      adminRequestTableHeaderStatusOptions.find((o) => o.value === status)
        ?.label ?? 'All statuses',
    [status],
  );

  return (
    <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <CustomDropdown
          label="Status"
          containerClassName="sm:max-w-[13rem]"
          inputId="admin-request-status-filter"
          value={status}
          options={[...adminRequestTableHeaderStatusOptions]}
          onChange={(e) => onStatusChange(e.value)}
          placeholder="All statuses"
          showClear
          valueTemplate={() => (
            <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {statusLabel}
            </span>
          )}
        />

        <CustomInput
          label="Search"
          inputId="admin-request-search"
          value={searchInput}
          onValueChange={onSearchInputChange}
          placeholder="Search by user or text…"
          pendingCompare={debouncedSearch}
          clearButtonAriaLabel="Clear search"
          containerClassName="min-w-0 flex-1 sm:ml-auto sm:max-w-[28rem] sm:min-w-[14rem]"
        />
      </div>
    </div>
  );
}
