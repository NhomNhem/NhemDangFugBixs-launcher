import { useI18nContext } from '../../context/I18nContext';
import { Translation } from '../../types/i18n';

interface ErrorMessageProps {
  messageKey: keyof Translation['errors'];
  onRetry?: () => void;
}

export function ErrorMessage({ messageKey, onRetry }: ErrorMessageProps) {
  const { t } = useI18nContext();

  return (
    <div className="flex flex-col items-center gap-3 text-red-400">
      <p>{t.errors[messageKey]}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
        >
          {t.launcher.retry}
        </button>
      )}
    </div>
  );
}
