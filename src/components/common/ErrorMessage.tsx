import { useI18nContext } from '../../context/I18nContext';

interface ErrorMessageProps {
  messageKey: 'authentication' | 'network' | 'generic';
  onRetry?: () => void;
}

export function ErrorMessage({ messageKey, onRetry }: ErrorMessageProps) {
  const { t } = useI18nContext();

  const messages: Record<ErrorMessageProps['messageKey'], string> = {
    authentication: t('loginError'),
    network: 'Network error. Please check your connection.',
    generic: 'Something went wrong.',
  };

  return (
    <div className="flex flex-col items-center gap-3 text-red-400">
      <p>{messages[messageKey]}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
        >
          Retry
        </button>
      )}
    </div>
  );
}
