import { useEffect, useId, useRef } from 'react';
import { ActionButton } from './ActionButton';
import { useLanguage } from '@/app/LanguageContext';

interface ConfirmationDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmationDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = 'primary',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmationDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();
  const { lang } = useLanguage();
  const resolvedConfirm = confirmLabel ?? (lang === 'ar' ? 'تأكيد' : 'Onayla');
  const resolvedCancel = cancelLabel ?? (lang === 'ar' ? 'تراجع' : 'Vazgeç');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onCancel={(e) => {
        e.preventDefault();
        if (!loading) onCancel();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-[360px] rounded-2xl bg-[var(--bg-card)] text-[var(--text-primary)] p-5 shadow-2xl border border-[var(--border-subtle)]"
    >
      <h2 id={titleId} className="text-base font-semibold">
        {title}
      </h2>
      <p id={descId} className="mt-2 text-sm text-[var(--text-secondary)]">
        {description}
      </p>
      <div className="mt-5 flex gap-2">
        <ActionButton
          variant="secondary"
          fullWidth
          disabled={loading}
          onClick={onCancel}
        >
          {resolvedCancel}
        </ActionButton>
        <ActionButton
          variant={variant === 'danger' ? 'danger' : 'primary'}
          fullWidth
          loading={loading}
          onClick={onConfirm}
        >
          {resolvedConfirm}
        </ActionButton>
      </div>
    </dialog>
  );
}
