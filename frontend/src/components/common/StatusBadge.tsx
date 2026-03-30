type Status = 'pending' | 'approved' | 'rejected';

/** Light: pastel fill + saturated text (dashboard reference); dark: tinted surface + light text */
const styles: Record<Status, string> = {
  pending:
    'bg-[#FFF1E6] text-[#9A3412] dark:bg-amber-950/40 dark:text-amber-100',
  approved:
    'bg-[#E6F4F1] text-[#115E59] dark:bg-[#28836C]/25 dark:text-teal-100',
  rejected:
    'bg-[#FEF1F2] text-[#9F1239] dark:bg-rose-950/45 dark:text-rose-100',
};

export default function StatusBadge({ label }: { label: Status }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold capitalize leading-none ${styles[label]}`}
    >
      {label}
    </span>
  );
}
