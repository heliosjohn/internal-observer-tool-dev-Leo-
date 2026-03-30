import { Dialog } from 'primereact/dialog';
import CustomButton from '../../common/CustomButton';
import api from '../../../lib/api';
import {
  userRequestDialogInsetClass,
  userRequestDialogPt,
} from './userRequestDialogPt';

export type UserRequestDetailModel = {
  id: number;
  fullname: string | null;
  username: string;
  content: string;
  status: number;
  createdAt: string;
};

type Props = {
  request: UserRequestDetailModel | null;
  onHide: () => void;
  /** Called after a pending request is cancelled (e.g. refresh list). */
  onAfterMutate?: () => void;
};

export default function UserRequestDetailDialog({
  request,
  onHide,
  onAfterMutate,
}: Props) {
  return (
    <Dialog
      header="Request Details"
      visible={!!request}
      style={{ width: 'min(520px, 95vw)' }}
      pt={userRequestDialogPt}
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
              className="!rounded-lg !border !border-slate-300 !bg-white !text-slate-700 hover:!bg-slate-50 hover:!brightness-100 dark:!border-slate-600 dark:!bg-slate-800 dark:!text-slate-200 dark:hover:!bg-slate-700 dark:hover:!brightness-100"
              onClick={onHide}
            />
            {request.status === 0 ? (
              <CustomButton
                type="button"
                label="Cancel request"
                accentColor="#E07A6B"
                accentColorDark="#b85c52"
                className="!rounded-lg !border-0 hover:!brightness-95 dark:hover:!brightness-105"
                onClick={async () => {
                  await api.delete(`/personal-requests/${request.id}`);
                  onHide();
                  onAfterMutate?.();
                }}
              />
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
              className={`${userRequestDialogInsetClass} max-h-[min(40vh,16rem)] overflow-y-auto whitespace-pre-wrap`}
            >
              {request.content}
            </div>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}
