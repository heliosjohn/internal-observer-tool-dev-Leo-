import CustomButton from '../../common/CustomButton';
import CustomDropdown from '../../common/CustomDropdown';
import CustomInput from '../../common/CustomInput';
import { userTransactionDialogPt } from './userTransactionDialogPt';
import { Dialog } from 'primereact/dialog';

export type UserNewTransactionForm = {
  type: 'DEPOSIT' | 'WITHDRAW';
  amount: string;
  method: 'ERC20' | 'BEP20' | 'TRC20';
  address: string;
  description: string;
};

type Props = {
  visible: boolean;
  form: UserNewTransactionForm;
  error: string;
  onHide: () => void;
  onFormChange: (next: UserNewTransactionForm) => void;
  onSubmit: () => void;
};

const typeOptions = [
  { label: 'Deposit', value: 'DEPOSIT' },
  { label: 'Withdraw', value: 'WITHDRAW' },
];

const methodOptions = [
  { label: 'ERC20', value: 'ERC20' },
  { label: 'BEP20', value: 'BEP20' },
  { label: 'TRC20', value: 'TRC20' },
];

export default function UserNewTransactionDialog({
  visible,
  form,
  error,
  onHide,
  onFormChange,
  onSubmit,
}: Props) {
  return (
    <Dialog
      header="New transaction request"
      visible={visible}
      style={{ width: 'min(560px, 95vw)' }}
      pt={userTransactionDialogPt}
      draggable={false}
      dismissableMask
      blockScroll
      onHide={onHide}
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2">
          <CustomButton
            type="button"
            label="Cancel"
            variant="teal"
            className="!rounded-lg !border !border-slate-300 !bg-white !text-slate-700 hover:!bg-slate-50 hover:!brightness-100 dark:!border-slate-600 dark:!bg-slate-800 dark:!text-slate-200 dark:hover:!bg-slate-700 dark:hover:!brightness-100"
            onClick={onHide}
          />
          <CustomButton
            type="button"
            label="Send"
            icon="pi pi-send"
            iconPos="right"
            className="!rounded-lg !px-5"
            onClick={() => void onSubmit()}
          />
        </div>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <CustomDropdown
          label="Type"
          inputId="new-tx-type"
          value={form.type}
          options={typeOptions}
          onChange={(e) =>
            onFormChange({ ...form, type: e.value as UserNewTransactionForm['type'] })
          }
          containerClassName="sm:col-span-1"
        />

        <CustomDropdown
          label="Method"
          inputId="new-tx-method"
          value={form.method}
          options={methodOptions}
          onChange={(e) =>
            onFormChange({
              ...form,
              method: e.value as UserNewTransactionForm['method'],
            })
          }
          containerClassName="sm:col-span-1"
        />

        <CustomInput
          label="Amount (USD)"
          inputId="new-tx-amount"
          value={form.amount}
          onValueChange={(v) => onFormChange({ ...form, amount: v })}
          placeholder="0.00"
          leadingIconClassName={null}
          showClear={false}
          clearOnEscape={false}
          containerClassName="sm:col-span-1"
        />

        <CustomInput
          label="Address"
          inputId="new-tx-address"
          value={form.address}
          onValueChange={(v) => onFormChange({ ...form, address: v })}
          leadingIconClassName={null}
          showClear={false}
          clearOnEscape={false}
          containerClassName="sm:col-span-2"
        />

        <CustomInput
          label="Note"
          inputId="new-tx-description"
          value={form.description}
          onValueChange={(v) => onFormChange({ ...form, description: v })}
          leadingIconClassName={null}
          showClear={false}
          clearOnEscape={false}
          multiline
          rows={3}
          autoResize
          shellClassName="items-start py-2"
          inputClassName="!p-0"
          containerClassName="sm:col-span-2"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 sm:col-span-2">
          <span>Amount supports up to 2 decimal places.</span>
          {error ? (
            <span className="font-medium text-red-600 dark:text-red-400">{error}</span>
          ) : null}
        </div>
      </div>
    </Dialog>
  );
}
