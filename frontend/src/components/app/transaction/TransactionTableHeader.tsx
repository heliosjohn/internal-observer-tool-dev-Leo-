import { useMemo } from 'react';
import CustomButton from '../../common/CustomButton';
import CustomDropdown from '../../common/CustomDropdown';
import CustomInput from '../../common/CustomInput';

export const transactionTableHeaderStatusOptions = [
  { label: 'All statuses', value: null },
  { label: 'Pending', value: 0 },
  { label: 'Approved', value: 1 },
  { label: 'Rejected', value: -1 },
] as const;

export type TransactionTableHeaderProps = {
  onNewTransaction: () => void;
  status: number | null;
  onStatusChange: (status: number | null) => void;
  searchInput: string;
  debouncedSearch: string;
  onSearchInputChange: (value: string) => void;
};

export default function TransactionTableHeader({
  onNewTransaction,
  status,
  onStatusChange,
  searchInput,
  debouncedSearch,
  onSearchInputChange,
}: TransactionTableHeaderProps) {
  const statusLabel = useMemo(
    () =>
      transactionTableHeaderStatusOptions.find((o) => o.value === status)
        ?.label ?? 'All statuses',
    [status],
  );

  return (
    <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <CustomButton
        label="New transaction"
        icon="pi pi-plus"
        onClick={onNewTransaction}
      />

      <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-end sm:justify-end sm:gap-4 lg:max-w-3xl">
        <CustomDropdown
          label="Status"
          containerClassName="sm:max-w-[13rem]"
          inputId="transaction-status-filter"
          value={status}
          options={[...transactionTableHeaderStatusOptions]}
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
          inputId="transaction-search"
          value={searchInput}
          onValueChange={onSearchInputChange}
          placeholder="Search by address or note…"
          pendingCompare={debouncedSearch}
          clearButtonAriaLabel="Clear search"
          containerClassName="sm:min-w-[16rem]"
        />
      </div>
    </div>
  );
}
