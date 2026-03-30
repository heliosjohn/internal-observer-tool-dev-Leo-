import type { ReactNode } from 'react';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import type { PaginatorTemplateOptions } from 'primereact/paginator';
import CustomDropdown from '../../common/CustomDropdown';

export type AdminTransactionTableRow = {
  id: number;
  userId: number;
  username: string;
  fullname: string | null;
  type: 'DEPOSIT' | 'WITHDRAW';
  amountUsd: string;
  method: 'ERC20' | 'BEP20' | 'TRC20';
  address: string;
  description: string | null;
  status: number;
  statusLabel: string;
  isAdminViewed?: boolean;
  createdAt: string;
};

export type AdminTransactionTablePageEvent = {
  first: number;
  rows: number;
  page?: number;
  pageCount?: number;
};

const paginatorBtn =
  '!m-0 !inline-flex !h-9 !min-w-[2.25rem] !items-center !justify-center !rounded-lg !border !border-slate-200/90 !bg-white !p-0 !text-slate-600 transition-[background-color,border-color,color] hover:!border-[#2D7A6D]/40 hover:!bg-[#2D7A6D]/8 hover:!text-[#1e5c52] disabled:!cursor-not-allowed disabled:!opacity-40 dark:!border-slate-600 dark:!bg-slate-800 dark:!text-slate-300 dark:hover:!border-teal-500/50 dark:hover:!bg-teal-500/10 dark:hover:!text-white';

const paginatorPageBtn =
  `${paginatorBtn} !min-w-[2.25rem] !px-2 !text-sm font-medium`;

const paginatorPageBtnActive =
  '!border-[#2D7A6D] !bg-[#2D7A6D] !text-white shadow-sm hover:!border-[#256b5f] hover:!bg-[#256b5f] dark:!border-[#28836C] dark:!bg-[#28836C] dark:hover:!bg-[#237a5c]';

const adminTransactionTablePaginatorPt = {
  root: {
    className:
      '!flex !flex-wrap !items-center !justify-center !gap-x-3 !gap-y-3 !border-0 !border-t !border-[#E2E8F0] !bg-[#F8FAFC] !px-4 !py-3.5 dark:!border-[#3F444E] dark:!bg-[#1A202C]',
  },
  left: { className: '!m-0 !mr-0' },
  firstPageButton: { className: paginatorBtn },
  prevPageButton: { className: paginatorBtn },
  nextPageButton: { className: paginatorBtn },
  lastPageButton: { className: paginatorBtn },
  pageButton: ({
    context,
  }: {
    context?: { active?: boolean };
  }) => ({
    className: `${paginatorPageBtn} ${context?.active ? paginatorPageBtnActive : ''}`,
  }),
  current: {
    className:
      'text-sm font-medium !text-slate-600 dark:!text-slate-300',
  },
  pages: { className: '!flex !flex-wrap !items-center !gap-1' },
  end: {
    className: '!m-0 !ml-0 !flex !items-center !gap-2',
  },
};

const adminTransactionTablePaginatorTemplate: PaginatorTemplateOptions = {
  layout:
    'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown',
  RowsPerPageDropdown: (opts) => (
    <CustomDropdown
      inputId="admin-transactions-table-rows-per-page"
      value={opts.value}
      options={opts.options}
      onChange={opts.onChange}
      disabled={opts.disabled}
      appendTo={opts.appendTo ?? undefined}
      className="!w-auto !min-w-[4.25rem] shrink-0"
    />
  ),
};

const adminTransactionTablePt = {
  root: {
    className:
      'overflow-hidden rounded-lg border border-[#E2E8F0] dark:border-[#3F444E]',
  },
  wrapper: { className: 'overflow-x-auto' },
  table: {
    className:
      'w-full border-collapse bg-white dark:!bg-[#2D3748] [&_.p-datatable-thead>tr>th]:!bg-[#F1F5F9] dark:[&_.p-datatable-thead>tr>th]:!bg-[#1A202C] [&_.p-datatable-thead_.p-column-header-content]:!justify-start',
  },
  thead: {
    className: 'bg-[#F1F5F9] dark:!bg-slate-900',
  },
  tbody: {
    className: 'bg-white dark:!bg-slate-800',
  },
  bodyRow: {
    className:
      'group/row border-0 border-b border-[#E2E8F0] last:border-b-0 dark:!border-[#3F444E]',
  },
  paginator: adminTransactionTablePaginatorPt,
};

const headerCellClass =
  '!border-0 !border-b !border-[#E2E8F0] !bg-[#F1F5F9] py-4 pl-5 pr-5 text-[13px] !text-left font-bold uppercase tracking-wider !text-slate-700 dark:!border-[#3F444E] dark:!bg-[#1A202C] dark:!text-[#EDF2F7]';

const bodyCellClass =
  '!border-0 align-middle py-4 pl-5 pr-5 text-sm !text-slate-800 transition-[background-color] duration-150 !bg-white group-hover/row:!bg-[#E2E8F0] dark:!bg-slate-800 dark:!text-[#EDF2F7] dark:group-hover/row:!bg-slate-700';

const indexHeaderCellClass = `${headerCellClass} !w-12 !min-w-[2.75rem] !max-w-[3.5rem] !pl-4 !pr-2`;
const indexBodyCellClass = `${bodyCellClass} !w-12 !min-w-[2.75rem] !max-w-[3.5rem] !pl-4 !pr-2 text-center tabular-nums text-slate-500 dark:text-slate-400`;
const userBodyCellClass = `${bodyCellClass} !max-w-[8rem] min-w-0 sm:!max-w-[12rem]`;
const typeBodyCellClass = `${bodyCellClass} !min-w-[9rem]`;
const amountBodyCellClass = `${bodyCellClass} !min-w-[10rem]`;
const methodBodyCellClass = `${bodyCellClass} !min-w-[8rem]`;
const noteBodyCellClass = `${bodyCellClass} !max-w-[12rem] sm:!max-w-[16rem]`;
const submittedBodyCellClass = `${bodyCellClass} !min-w-[12rem] sm:!min-w-[15rem]`;
const submittedHeaderCellClass = `${headerCellClass} !min-w-[12rem] sm:!min-w-[15rem]`;

const DEFAULT_ROWS_PER_PAGE_OPTIONS = [10, 25, 50];

export type AdminTransactionTableProps = {
  value: AdminTransactionTableRow[];
  loading: boolean;
  first: number;
  rows: number;
  totalRecords: number;
  onPage: (e: AdminTransactionTablePageEvent) => void;
  rowsPerPageOptions?: number[];
  typeBody: (row: AdminTransactionTableRow) => ReactNode;
  amountBody: (row: AdminTransactionTableRow) => ReactNode;
  statusBody: (row: AdminTransactionTableRow) => ReactNode;
  actionsBody: (row: AdminTransactionTableRow) => ReactNode;
};

export default function AdminTransactionTable({
  value,
  loading,
  first,
  rows,
  totalRecords,
  onPage,
  rowsPerPageOptions = DEFAULT_ROWS_PER_PAGE_OPTIONS,
  typeBody,
  amountBody,
  statusBody,
  actionsBody,
}: AdminTransactionTableProps) {
  return (
    <DataTable
      lazy
      value={value}
      loading={loading}
      dataKey="id"
      paginator
      first={first}
      rows={rows}
      totalRecords={totalRecords}
      rowsPerPageOptions={rowsPerPageOptions}
      onPage={onPage}
      paginatorTemplate={adminTransactionTablePaginatorTemplate}
      showGridlines={false}
      pt={adminTransactionTablePt}
      emptyMessage={
        <div className="w-full py-10 text-center text-slate-600 dark:text-slate-300">
          No available options
        </div>
      }
    >
      <Column
        header="No"
        alignHeader="left"
        headerClassName={indexHeaderCellClass}
        bodyClassName={indexBodyCellClass}
        body={(_row, { rowIndex }) => rowIndex + 1}
      />
      <Column
        field="username"
        header="User"
        alignHeader="left"
        headerClassName={headerCellClass}
        bodyClassName={userBodyCellClass}
        body={(r: AdminTransactionTableRow) => (
          <span className="inline-flex max-w-full items-center gap-2">
            {r.status === 0 && r.isAdminViewed === false ? (
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-[#2D7A6D] dark:bg-[#34D399]"
                aria-label="Unread"
                title="Unread"
              />
            ) : null}
            <span
              className="block truncate font-medium !text-slate-900 dark:!text-[#EDF2F7]"
              title={r.fullname || r.username}
            >
              {r.fullname || r.username}
            </span>
          </span>
        )}
      />
      <Column
        header="Type"
        alignHeader="left"
        headerClassName={headerCellClass}
        bodyClassName={typeBodyCellClass}
        body={typeBody}
      />
      <Column
        header="Amount"
        alignHeader="left"
        headerClassName={headerCellClass}
        bodyClassName={amountBodyCellClass}
        body={amountBody}
      />
      <Column
        field="method"
        header="Method"
        alignHeader="left"
        headerClassName={headerCellClass}
        bodyClassName={methodBodyCellClass}
      />
      <Column
        header="Note"
        alignHeader="left"
        headerClassName={headerCellClass}
        bodyClassName={noteBodyCellClass}
        body={(r: AdminTransactionTableRow) => (
          <span
            className="block truncate text-slate-700 dark:text-slate-300"
            title={r.description ?? '—'}
          >
            {r.description || '—'}
          </span>
        )}
      />
      <Column
        header="Status"
        alignHeader="left"
        headerClassName={headerCellClass}
        bodyClassName={bodyCellClass}
        body={statusBody}
      />
      <Column
        field="createdAt"
        header="Submitted"
        alignHeader="left"
        headerClassName={submittedHeaderCellClass}
        bodyClassName={submittedBodyCellClass}
        body={(r: AdminTransactionTableRow) => (
          <span className="whitespace-nowrap text-slate-600 dark:text-slate-300">
            {new Date(r.createdAt).toLocaleString(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
          </span>
        )}
      />
      <Column
        header="Actions"
        alignHeader="left"
        headerClassName={headerCellClass}
        bodyClassName={`${bodyCellClass} !text-left`}
        body={actionsBody}
      />
    </DataTable>
  );
}
