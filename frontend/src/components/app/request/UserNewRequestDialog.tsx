import { Dialog } from 'primereact/dialog';
import CustomButton from '../../common/CustomButton';
import CustomInput from '../../common/CustomInput';
import { userRequestDialogPt } from './userRequestDialogPt';

type Props = {
  visible: boolean;
  content: string;
  error: string;
  onHide: () => void;
  onContentChange: (value: string) => void;
  onSubmit: () => void;
};

export default function UserNewRequestDialog({
  visible,
  content,
  error,
  onHide,
  onContentChange,
  onSubmit,
}: Props) {
  return (
    <Dialog
      header="New Request"
      visible={visible}
      style={{ width: 'min(480px, 95vw)' }}
      pt={userRequestDialogPt}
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
      <div className="flex flex-col gap-3">
        <CustomInput
          label="Your message"
          inputId="new-request-body"
          value={content}
          onValueChange={onContentChange}
          leadingIconClassName={null}
          showClear={false}
          clearOnEscape={false}
          multiline
          rows={6}
          autoResize
          shellClassName="items-start rounded-xl bg-[#F8F9FA] p-3 shadow-inner dark:bg-[#171c24]"
          inputClassName="!min-h-[8rem] !p-1"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            {content.trim().length} / 500
            <span className="text-slate-400 dark:text-slate-500">
              {' '}
              (min 20)
            </span>
          </span>
          {error ? (
            <span className="font-medium text-red-600 dark:text-red-400">
              {error}
            </span>
          ) : null}
        </div>
      </div>
    </Dialog>
  );
}
