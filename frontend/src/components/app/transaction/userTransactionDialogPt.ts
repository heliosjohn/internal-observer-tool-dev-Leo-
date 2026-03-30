/** Shared Prime Dialog `pt` for user transaction modals (My Transactions page). */
export const userTransactionDialogPt = {
  mask: {
    className:
      '!backdrop-blur-[2px] !bg-slate-900/45 dark:!bg-black/55',
  },
  root: {
    className:
      '!m-4 !overflow-hidden !rounded-2xl !border !border-slate-200/90 !bg-white !p-0 !shadow-[0_25px_50px_-12px_rgba(15,23,42,0.28)] dark:!border-slate-600/45 dark:!bg-[#252b36]',
  },
  header: {
    className:
      '!m-0 !flex !items-center !justify-between !gap-3 !border-0 !border-b !border-slate-200 !bg-transparent !px-6 !py-4 dark:!border-slate-600/70',
  },
  headerTitle: {
    className:
      '!text-lg !font-semibold !leading-tight !text-slate-900 dark:!text-white',
  },
  headerIcons: {
    className: '!ml-0 !gap-1',
  },
  closeButton: {
    className:
      '!flex !h-9 !w-9 !shrink-0 !items-center !justify-center !rounded-full !border-0 !bg-transparent !text-slate-500 transition-colors hover:!bg-slate-100 hover:!text-slate-800 dark:!text-slate-400 dark:hover:!bg-slate-700 dark:hover:!text-white',
  },
  closeButtonIcon: {
    className: '!text-base',
  },
  content: {
    className: '!px-6 !pb-2 !pt-5',
  },
  footer: {
    className:
      '!m-0 !border-0 !border-t !border-slate-200 !bg-[#F8F9FA]/90 !px-6 !py-4 dark:!border-slate-600/70 dark:!bg-[#1a1f28]',
  },
};

export const userTransactionDialogInsetClass =
  'rounded-xl border border-slate-200/90 bg-[#F8F9FA] p-4 text-sm leading-relaxed text-slate-800 shadow-inner dark:border-slate-600/50 dark:bg-[#171c24] dark:text-slate-100';
