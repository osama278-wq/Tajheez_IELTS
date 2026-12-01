interface ResetConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRestoreDemo: () => void;
  onClearAll: () => void;
}

export function ResetConfirmModal({
  isOpen,
  onClose,
  onRestoreDemo,
  onClearAll,
}: ResetConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4">
        <h2
          id="reset-modal-title"
          className="font-serif text-xl font-semibold text-slate-900 dark:text-white"
        >
          Reset Saved Study Data
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Choose whether to clear all local progress to a blank slate or restore the default sample academic study records.
        </p>

        <div className="flex flex-col sm:flex-row sm:justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onRestoreDemo();
              onClose();
            }}
            className="px-4 py-2 text-xs font-semibold text-navy-900 dark:text-navy-200 border border-navy-200 dark:border-navy-700 hover:bg-navy-50 dark:hover:bg-navy-900/50 rounded-lg transition-colors whitespace-nowrap"
          >
            Restore Sample Data
          </button>
          <button
            type="button"
            onClick={() => {
              onClearAll();
              onClose();
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg transition-colors whitespace-nowrap"
          >
            Clear All Data
          </button>
        </div>
      </div>
    </div>
  );
}
