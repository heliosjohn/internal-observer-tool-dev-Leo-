import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { twMerge } from 'tailwind-merge';

const labelClassNameDefault =
  'text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400';

const shellClassNameDefault =
  'group flex min-h-[2.5rem] w-full items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/90 px-3 shadow-sm transition-[border-color,box-shadow,background-color] duration-200 focus-within:border-[#2D7A6D] focus-within:bg-white focus-within:shadow-md focus-within:ring-2 focus-within:ring-[#2D7A6D]/15 dark:border-slate-600 dark:bg-slate-800/60 dark:focus-within:border-teal-500 dark:focus-within:bg-slate-900 dark:focus-within:ring-teal-500/20';

const inputClassNameDefault =
  'w-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-slate-800 shadow-none outline-none ring-0 placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500';

export type CustomInputProps = {
  label: string;
  inputId: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  /** PrimeIcons class (e.g. `pi pi-search`). Pass `null` to hide the leading icon. */
  leadingIconClassName?: string | null;
  showClear?: boolean;
  clearButtonAriaLabel?: string;
  clearOnEscape?: boolean;
  multiline?: boolean;
  rows?: number;
  autoResize?: boolean;
  /** When provided and `value !== pendingCompare`, `pendingHint` is shown under the field. */
  pendingCompare?: string;
  pendingHint?: string;
  containerClassName?: string;
  labelClassName?: string;
  shellClassName?: string;
  inputClassName?: string;
};

export default function CustomInput({
  label,
  inputId,
  value,
  onValueChange,
  placeholder = '',
  autoComplete = 'off',
  leadingIconClassName = 'pi pi-search',
  showClear = true,
  clearButtonAriaLabel = 'Clear',
  clearOnEscape = true,
  multiline = false,
  rows = 3,
  autoResize = true,
  pendingCompare,
  pendingHint = 'Updating results…',
  containerClassName,
  labelClassName,
  shellClassName,
  inputClassName,
}: CustomInputProps) {
  const showPending =
    pendingCompare !== undefined && value !== pendingCompare;

  return (
    <div
      className={twMerge(
        'flex min-w-0 flex-1 flex-col gap-1.5',
        containerClassName,
      )}
    >
      <label
        htmlFor={inputId}
        className={twMerge(labelClassNameDefault, labelClassName)}
      >
        {label}
      </label>
      <div className={twMerge(shellClassNameDefault, shellClassName)}>
        {leadingIconClassName ? (
          <i
            className={twMerge(
              'shrink-0 text-slate-400 transition-colors duration-200 group-focus-within:text-[#2D7A6D] dark:group-focus-within:text-teal-400',
              leadingIconClassName,
            )}
            aria-hidden
          />
        ) : null}
        {multiline ? (
          <InputTextarea
            id={inputId}
            rows={rows}
            autoResize={autoResize}
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            onKeyDown={(e) => {
              if (clearOnEscape && e.key === 'Escape') {
                onValueChange('');
                (e.target as HTMLTextAreaElement).blur();
              }
            }}
            placeholder={placeholder}
            className={twMerge(
              inputClassNameDefault,
              '!min-h-[5.5rem] !resize-y',
              inputClassName,
            )}
          />
        ) : (
          <InputText
            id={inputId}
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            onKeyDown={(e) => {
              if (clearOnEscape && e.key === 'Escape') {
                onValueChange('');
                (e.target as HTMLInputElement).blur();
              }
            }}
            placeholder={placeholder}
            autoComplete={autoComplete}
            className={twMerge(inputClassNameDefault, inputClassName)}
          />
        )}
        {!multiline && showClear && value ? (
          <button
            type="button"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/80 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-200"
            onClick={() => onValueChange('')}
            aria-label={clearButtonAriaLabel}
          >
            <i className="pi pi-times text-xs" />
          </button>
        ) : null}
      </div>
      {showPending ? (
        <p className="text-[11px] text-slate-400 dark:text-slate-500">
          {pendingHint}
        </p>
      ) : null}
    </div>
  );
}
