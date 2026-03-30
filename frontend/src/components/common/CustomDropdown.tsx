import { useMemo } from 'react';
import {
  Dropdown,
  type DropdownPassThroughOptions,
  type DropdownProps,
} from 'primereact/dropdown';
import { twMerge } from 'tailwind-merge';

export const customDropdownPt: DropdownPassThroughOptions = {
  item: {
    className:
      'mx-0.5 my-0.5 cursor-pointer rounded-lg py-2 pl-3 pr-3 text-sm font-medium text-[#2D3748] transition-[background-color,color] duration-150 hover:bg-[#F0F2F5] focus-visible:outline-none dark:text-white dark:hover:bg-[#262B37] [&.p-focus]:bg-[#F0F2F5] dark:[&.p-focus]:bg-[#262B37] [&.p-highlight]:bg-[#2D7A6D]/12 [&.p-highlight]:text-[#1e5c52] dark:[&.p-highlight]:bg-teal-500/15 dark:[&.p-highlight]:text-white',
  },
};

const triggerClassName =
  'w-full min-h-[2.5rem] rounded-xl border border-slate-200/90 bg-white px-3 py-1 shadow-sm dark:!border-slate-600 dark:!bg-slate-800/90';

const panelClassNameDefault =
  'rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-600 dark:!bg-[#1A1D26]';

const labelClassNameDefault =
  'text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400';

const containerClassNameDefault =
  'flex min-w-0 flex-1 flex-col gap-1.5';

function mergeDropdownPt(
  base: DropdownPassThroughOptions,
  override?: DropdownPassThroughOptions,
): DropdownPassThroughOptions {
  if (!override) return base;
  const bItem = base.item;
  const oItem = override.item;
  if (typeof oItem === 'function' || typeof bItem === 'function') {
    return { ...base, ...override, item: oItem ?? bItem };
  }
  const bCls =
    typeof bItem === 'object' && bItem && 'className' in bItem
      ? String((bItem as { className?: string }).className ?? '')
      : '';
  const oCls =
    typeof oItem === 'object' && oItem && 'className' in oItem
      ? String((oItem as { className?: string }).className ?? '')
      : '';
  return {
    ...base,
    ...override,
    item: {
      ...(typeof bItem === 'object' ? bItem : {}),
      ...(typeof oItem === 'object' ? oItem : {}),
      className: twMerge(bCls, oCls),
    },
  };
}

export type CustomDropdownProps = DropdownProps & {
  /** Optional caption above the control; pairs with `inputId` for a11y. */
  label?: string;
  labelClassName?: string;
  /** Wrapper when `label` is set. @default flex column gap (toolbar-style). */
  containerClassName?: string;
};

export default function CustomDropdown({
  label,
  labelClassName,
  containerClassName,
  className,
  panelClassName,
  pt,
  inputId,
  ...dropdownProps
}: CustomDropdownProps) {
  const mergedPt = useMemo(
    () => mergeDropdownPt(customDropdownPt, pt),
    [pt],
  );

  const control = (
    <Dropdown
      inputId={inputId}
      className={twMerge(triggerClassName, className)}
      panelClassName={twMerge(panelClassNameDefault, panelClassName)}
      pt={mergedPt}
      {...dropdownProps}
    />
  );

  if (label == null || label === '') {
    return control;
  }

  return (
    <div
      className={twMerge(containerClassNameDefault, containerClassName)}
    >
      <label
        htmlFor={inputId}
        className={twMerge(labelClassNameDefault, labelClassName)}
      >
        {label}
      </label>
      {control}
    </div>
  );
}
