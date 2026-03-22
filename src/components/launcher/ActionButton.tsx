import { useI18nContext } from '../../context/I18nContext';
import { LoadingSpinner } from '../common/LoadingSpinner';
import type { GameStatus } from '../../types/game';

interface ActionButtonProps {
  status: GameStatus;
  onPlay?: () => void;
  onInstall?: () => void;
  onUpdate?: () => void;
  onRetry?: () => void;
}

export function ActionButton({ status, onPlay, onInstall, onUpdate: _onUpdate, onRetry: _onRetry }: ActionButtonProps) {
  const { t } = useI18nContext();

  const baseClass =
    'flex items-center justify-center gap-2 px-6 py-2 rounded font-semibold transition-colors';

  switch (status) {
    case 'not_installed':
      return (
        <button
          onClick={onInstall}
          className={`${baseClass} bg-blue-600 hover:bg-blue-700 text-white`}
        >
          {t.launcher.install}
        </button>
      );

    case 'ready':
      return (
        <button
          onClick={onPlay}
          className={`${baseClass} bg-green-600 hover:bg-green-700 text-white`}
        >
          {t.launcher.play}
        </button>
      );

    case 'downloading':
      return (
        <button disabled className={`${baseClass} bg-gray-600 text-gray-300 cursor-not-allowed`}>
          {t.launcher.downloading}
        </button>
      );

    case 'patching':
      return (
        <button disabled className={`${baseClass} bg-gray-600 text-gray-300 cursor-not-allowed`}>
          {t.launcher.patching}
        </button>
      );

    case 'launching':
      return (
        <button disabled className={`${baseClass} bg-green-700 text-gray-300 cursor-not-allowed`}>
          <LoadingSpinner size="sm" />
          {t.launcher.launching}
        </button>
      );

    default:
      return null;
  }
}
