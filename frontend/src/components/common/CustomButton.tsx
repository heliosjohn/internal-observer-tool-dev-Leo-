import type { CSSProperties } from 'react';
import { Button, type ButtonProps } from 'primereact/button';
import { twMerge } from 'tailwind-merge';

const layoutClassName =
  'inline-flex w-fit shrink-0 items-center gap-2 py-2 px-4 !rounded-md text-white transition-[filter,background-color,border-color]';

export const customButtonVariants = {
  teal: 'bg-[#2D7A6D] border-[#2D7A6D] hover:!bg-[#256b5f] dark:!bg-[#28836C] dark:!border-[#28836C] dark:hover:!bg-[#237a5c]',
  rose:
    '!bg-rose-600 !border-rose-600 hover:!bg-rose-700 dark:!bg-rose-700 dark:!border-rose-600 dark:hover:!bg-rose-800',
  violet:
    '!bg-violet-600 !border-violet-600 hover:!bg-violet-700 dark:!bg-violet-600 dark:!border-violet-500 dark:hover:!bg-violet-700',
  amber:
    '!bg-amber-600 !border-amber-600 hover:!bg-amber-700 !text-slate-900 dark:!bg-amber-500 dark:!border-amber-500 dark:!text-slate-900 dark:hover:!bg-amber-600',
  slate:
    '!bg-slate-700 !border-slate-700 hover:!bg-slate-800 dark:!bg-slate-600 dark:!border-slate-600 dark:hover:!bg-slate-700',
  destructive:
    '!bg-red-600 !border-red-600 hover:!bg-red-700 dark:!bg-red-700 dark:!border-red-600 dark:hover:!bg-red-800',
  /** Transparent surface; use with `className` for split controls (e.g. `!rounded-l-lg`). */
  ghost:
    '!rounded-none !border-0 !bg-transparent text-sm font-medium !text-slate-700 hover:!bg-slate-100 dark:!text-[#EDF2F7] dark:hover:!bg-slate-600/60',
} as const;

export type CustomButtonVariant = keyof typeof customButtonVariants;

export type CustomButtonProps = Omit<ButtonProps, 'className'> & {
  variant?: CustomButtonVariant;
  accentColor?: string;
  accentColorDark?: string;
  className?: string;
};

export default function CustomButton({
  variant = 'teal',
  accentColor,
  accentColorDark,
  className,
  type = 'button',
  style,
  ...props
}: CustomButtonProps) {
  const customVars =
    accentColor != null && accentColor !== ''
      ? ({
          ['--cb-fill' as string]: accentColor,
          ['--cb-fill-dark' as string]: accentColorDark ?? accentColor,
        } as CSSProperties)
      : undefined;

  const colorClassName =
    customVars != null
      ? '!bg-[var(--cb-fill)] !border-[var(--cb-fill)] hover:brightness-[0.92] dark:!bg-[var(--cb-fill-dark)] dark:!border-[var(--cb-fill-dark)] dark:hover:brightness-[1.07]'
      : customButtonVariants[variant];

  return (
    <Button
      type={type}
      {...props}
      style={{ ...customVars, ...style }}
      className={twMerge(layoutClassName, colorClassName, className)}
    />
  );
}
