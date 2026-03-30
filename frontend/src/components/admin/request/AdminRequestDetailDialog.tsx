import { Dialog } from 'primereact/dialog';
import CustomButton from '../../common/CustomButton';
import {
  adminRequestDialogInsetClass,
  adminRequestDialogPt,
} from './adminRequestDialogPt';

export type AdminRequestDetailModel = {
  id: number;
  fullname: string | null;
  username: string;
  content: string;
  status: number;
  createdAt: string;
};

type Props = {
  request: AdminRequestDetailModel | null;
  onHide: () => void;
  onDecision?: (decision: 'approve' | 'reject') => void | Promise<void>;
  deciding?: boolean;
};

export default function AdminRequestDetailDialog({
  request,
  onHide,
  onDecision,
  deciding = false,
}: Props) {
  return (
    <Dialog
      header="Request Details"
      visible={!!request}
      style={{ width: 'min(520px, 95vw)' }}
      pt={adminRequestDialogPt}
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
                From
              </dt>
              <dd className="m-0 font-medium text-slate-900 dark:text-white">
                {request.fullname || request.username}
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
              Request
            </div>
            <div
              className={`${adminRequestDialogInsetClass} max-h-[min(40vh,16rem)] overflow-y-auto whitespace-pre-wrap`}
            >
              {request.content}
            </div>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}
