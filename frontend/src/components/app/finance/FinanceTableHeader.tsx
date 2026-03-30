import { useMemo } from 'react';
import CustomDropdown from '../../common/CustomDropdown';

export const financePeriodOptions = [
  { label: 'This month', value: 'month' },
  { label: 'This year', value: 'year' },
  { label: 'Specific month', value: 'custom_month' },
] as const;

export type FinancePeriodValue = (typeof financePeriodOptions)[number]['value'];

export const financeTypeFilterOptions = [
  { label: 'All types', value: 'ALL' },
  { label: 'Deposit', value: 'DEPOSIT' },
  { label: 'Withdraw', value: 'WITHDRAW' },
] as const;

export type FinanceTypeFilterValue =
  (typeof financeTypeFilterOptions)[number]['value'];

export type FinanceTableHeaderProps = {
  period: FinancePeriodValue;
  year: number;
  month: number;
  typeFilter: FinanceTypeFilterValue;
  onTypeFilterChange: (v: FinanceTypeFilterValue) => void;
  yearOptions: { label: string; value: number }[];
  monthOptions: { label: string; value: number }[];
  onPeriodChange: (value: FinancePeriodValue) => void;
  onYearChange: (value: number) => void;
  onMonthChange: (value: number) => void;
};

export default function FinanceTableHeader({
  period,
  year,
  month,
  typeFilter,
  onTypeFilterChange,
  yearOptions,
  monthOptions,
  onPeriodChange,
  onYearChange,
  onMonthChange,
}: FinanceTableHeaderProps) {
  const periodLabel = useMemo(
    () => financePeriodOptions.find((o) => o.value === period)?.label ?? 'This month',
    [period],
  );
  const typeLabel = useMemo(
    () =>
      financeTypeFilterOptions.find((o) => o.value === typeFilter)?.label ??
      'All types',
    [typeFilter],
  );

  return (
    <div className="mb-5 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:!bg-slate-900 lg:flex-row lg:items-end lg:justify-between">
      <div className="w-full lg:max-w-xs">
        <CustomDropdown
          label="Period"
          inputId="finance-period-filter"
          value={period}
          options={[...financePeriodOptions]}
          onChange={(e) => onPeriodChange(e.value as FinancePeriodValue)}
          valueTemplate={() => (
            <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {periodLabel}
            </span>
          )}
        />
      </div>

      <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-end sm:justify-end sm:gap-4 lg:max-w-2xl">
        {period === 'custom_month' ? (
          <>
            <CustomDropdown
              label="Year"
              inputId="finance-year-filter"
              value={year}
              options={yearOptions}
              onChange={(e) => onYearChange(e.value as number)}
              containerClassName="sm:max-w-[10rem]"
            />
            <CustomDropdown
              label="Month"
              inputId="finance-month-filter"
              value={month}
              options={monthOptions}
              onChange={(e) => onMonthChange(e.value as number)}
              containerClassName="sm:max-w-[14rem]"
            />
          </>
        ) : null}

        <CustomDropdown
          label="Type"
          inputId="finance-type-filter"
          value={typeFilter}
          options={[...financeTypeFilterOptions]}
          onChange={(e) => onTypeFilterChange(e.value as FinanceTypeFilterValue)}
          containerClassName="sm:max-w-[14rem]"
          valueTemplate={() => (
            <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {typeLabel}
            </span>
          )}
        />
      </div>
    </div>
  );
}
