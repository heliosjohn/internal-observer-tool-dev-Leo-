import { Dialog } from 'primereact/dialog';
import CustomButton from '../../common/CustomButton';
import {
  adminTransactionDialogInsetClass,
  adminTransactionDialogPt,
} from './adminTransactionDialogPt';

export type AdminTransactionDetailModel = {
  id: number;
  fullname: string | null;
  username: string;
  type: 'DEPOSIT' | 'WITHDRAW';
  amountUsd: string;
  method: 'ERC20' | 'BEP20' | 'TRC20';
  address: string;
  description: string | null;
  status: number;
  createdAt: string;
};

type Props = {
  request: AdminTransactionDetailModel | null;
  onHide: () => void;
  onDecision?: (decision: 'approve' | 'reject') => void | Promise<void>;
  deciding?: boolean;
};

export default function AdminTransactionDetailDialog({
  request,
  onHide,
  onDecision,
  deciding = false,
}: Props) {
  return (
    <Dialog
      header="Transaction details"
      visible={!!request}
      style={{ width: 'min(560px, 95vw)' }}
      pt={adminTransactionDialogPt}
      draggable={false}
      dismissableMask
      blockScroll
      onHide={onHide}
      footer={
        request ? (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <CustomButton
              type="button"
              label="Close"
              variant="teal"
              disabled={deciding}
              className="!rounded-lg !border !border-slate-300 !bg-white !text-slate-700 hover:!bg-slate-50 hover:!brightness-100 dark:!border-slate-600 dark:!bg-slate-800 dark:!text-slate-200 dark:hover:!bg-slate-700 dark:hover:!brightness-100"
              onClick={onHide}
            />
            {request.status === 0 && onDecision ? (
              <>
                <CustomButton
                  type="button"
                  label="Reject"
                  variant="destructive"
                  disabled={deciding}
                  icon={deciding ? 'pi pi-spin pi-spinner' : undefined}
                  className="!rounded-lg"
                  onClick={() => void onDecision('reject')}
                />
                <CustomButton
                  type="button"
                  label="Approve"
                  disabled={deciding}
                  icon={deciding ? 'pi pi-spin pi-spinner' : undefined}
                  className="!rounded-lg"
                  onClick={() => void onDecision('approve')}
                />
              </>
            ) : null}
          </div>
        ) : null
      }
    >
      {request ? (
        <div className="flex flex-col gap-5">
          <dl className="m-0 grid gap-3 text-sm">
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
              <dt className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                User
              </dt>
              <dd className="m-0 font-medium text-slate-900 dark:text-white">
                {request.fullname || request.username}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
              <dt className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Type
              </dt>
              <dd className="m-0 text-slate-700 dark:text-slate-300">
                {request.type === 'DEPOSIT' ? 'Deposit' : 'Withdraw'}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
              <dt className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Amount
              </dt>
              <dd className="m-0 text-slate-700 dark:text-slate-300">
                {Number(request.amountUsd || 0).toLocaleString('en-US', {
                  style: 'currency',
                  currency: 'USD',
                })}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
              <dt className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Method
              </dt>
              <dd className="m-0 text-slate-700 dark:text-slate-300">
                {request.method}
              </dd>
            </div>
            <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
              <dt className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Submitted
              </dt>
              <dd className="m-0 text-slate-700 dark:text-slate-300">
                {new Date(request.createdAt).toLocaleString(undefined, {
                  dateStyle: 'long',
                  timeStyle: 'short',
                })}
              </dd>
            </div>
          </dl>
          <div>
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Address
            </div>
            <div className={`${adminTransactionDialogInsetClass} break-all`}>
              {request.address}
            </div>
          </div>
          {request.description ? (
            <div>
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Note
              </div>
              <div
                className={`${adminTransactionDialogInsetClass} max-h-[min(32vh,12rem)] overflow-y-auto whitespace-pre-wrap`}
              >
                {request.description}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </Dialog>
  );
}
