import { useState } from 'react';
import { useI18nContext } from '../../context/I18nContext';
import { setStoreValue } from '../../lib/tauriStore';
import { STORE_KEYS } from '../../lib/constants';

interface SettingsPanelProps {
  onClose: () => void;
}

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const { t, language, changeLanguage } = useI18nContext();
  const [selectedLanguage, setSelectedLanguage] = useState<'en' | 'vi'>(language);
  const [installDir, setInstallDir] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await setStoreValue(STORE_KEYS.INSTALL_DIR, installDir);
      await setStoreValue(STORE_KEYS.LANGUAGE, selectedLanguage);
      changeLanguage(selectedLanguage);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-gray-900 rounded-lg p-6 w-96 flex flex-col gap-4 border border-gray-700">
        <h2 className="text-lg font-bold text-white">{t.launcher.settings}</h2>

        <div className="flex flex-col gap-1">
          <label className="text-sm text-gray-400">Language</label>
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value as 'en' | 'vi')}
            className="bg-gray-800 text-white rounded px-3 py-2 text-sm border border-gray-600 focus:outline-none focus:border-blue-500"
          >
            <option value="en">English</option>
            <option value="vi">Tiếng Việt</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm text-gray-400">Install Directory</label>
          <input
            type="text"
            value={installDir}
            onChange={(e) => setInstallDir(e.target.value)}
            placeholder="/path/to/games"
            className="bg-gray-800 text-white rounded px-3 py-2 text-sm border border-gray-600 focus:outline-none focus:border-blue-500 placeholder-gray-500"
          />
        </div>

        <div className="flex justify-end gap-2 mt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
