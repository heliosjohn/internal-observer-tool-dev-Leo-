import { useMemo } from 'react';
import CustomDropdown from '../../common/CustomDropdown';
import {
  financePeriodOptions,
  financeTypeFilterOptions,
  type FinancePeriodValue,
  type FinanceTypeFilterValue,
} from '../../../components/app/finance/FinanceTableHeader';

export type AdminFinanceTableHeaderProps = {
  period: FinancePeriodValue;
  year: number;
  month: number;
  typeFilter: FinanceTypeFilterValue;
  onPeriodChange: (v: FinancePeriodValue) => void;
  onYearChange: (v: number) => void;
  onMonthChange: (v: number) => void;
  onTypeFilterChange: (v: FinanceTypeFilterValue) => void;

  userFilterId: number | null;
  onUserFilterIdChange: (v: number | null) => void;
  userOptions: { label: string; value: number | null }[];

  yearOptions: { label: string; value: number }[];
  monthOptions: { label: string; value: number }[];
};

export default function AdminFinanceTableHeader({
  period,
  year,
  month,
  typeFilter,
  onPeriodChange,
  onYearChange,
  onMonthChange,
  onTypeFilterChange,
  userFilterId,
  onUserFilterIdChange,
  userOptions,
  yearOptions,
  monthOptions,
}: AdminFinanceTableHeaderProps) {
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

  const userLabel = useMemo(
    () =>
      userOptions.find((o) => o.value === userFilterId)?.label ??
      'All users',
    [userOptions, userFilterId],
  );

  return (
    <div className="mb-5 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:!bg-slate-900 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        <CustomDropdown
          label="Period"
          inputId="admin-finance-period-filter"
          value={period}
          options={[...financePeriodOptions]}
          onChange={(e) => onPeriodChange(e.value as FinancePeriodValue)}
          valueTemplate={() => (
            <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {periodLabel}
            </span>
          )}
          containerClassName="sm:max-w-[13rem]"
        />

        {period === 'custom_month' ? (
          <>
            <CustomDropdown
              label="Year"
              inputId="admin-finance-year-filter"
              value={year}
              options={yearOptions}
              onChange={(e) => onYearChange(e.value as number)}
              containerClassName="sm:max-w-[10rem]"
            />
            <CustomDropdown
              label="Month"
              inputId="admin-finance-month-filter"
              value={month}
              options={monthOptions}
              onChange={(e) => onMonthChange(e.value as number)}
              containerClassName="sm:max-w-[14rem]"
            />
          </>
        ) : null}

        <CustomDropdown
          label="Type"
          inputId="admin-finance-type-filter"
          value={typeFilter}
          options={[...financeTypeFilterOptions]}
          onChange={(e) => onTypeFilterChange(e.value as FinanceTypeFilterValue)}
          valueTemplate={() => (
            <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {typeLabel}
            </span>
          )}
          containerClassName="sm:max-w-[13rem]"
        />

        <CustomDropdown
          label="User"
          inputId="admin-finance-user-filter"
          value={userFilterId}
          options={[...userOptions]}
          onChange={(e) => {
            const v = e.value;
            onUserFilterIdChange(v == null ? null : Number(v));
          }}
          valueTemplate={() => (
            <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
              {userLabel}
            </span>
          )}
          placeholder="All users"
          containerClassName="sm:max-w-[13rem]"
        />
      </div>
    </div>
  );
}

