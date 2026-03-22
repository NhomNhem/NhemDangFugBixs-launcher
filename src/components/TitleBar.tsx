import { X, Minus, Square } from 'lucide-react';
import { getCurrentWindow } from '@tauri-apps/api/window';

const appWindow = getCurrentWindow();

export function TitleBar() {
  const handleMinimize = () => appWindow.minimize();
  const handleMaximize = () => appWindow.toggleMaximize();
  const handleClose = () => appWindow.close();

  return (
    <div className="flex items-center justify-between h-12 bg-gray-900/50 backdrop-blur-sm border-b border-gray-700/50 px-4 select-none">
      <div className="flex items-center space-x-2">
        <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded" />
        <span className="text-white text-sm font-medium">NhomToongTenzz Launcher</span>
      </div>
      
      <div className="flex items-center space-x-1">
        <button
          onClick={handleMinimize}
          className="p-2 hover:bg-gray-700/50 rounded transition-colors"
        >
          <Minus className="w-4 h-4 text-gray-300" />
        </button>
        <button
          onClick={handleMaximize}
          className="p-2 hover:bg-gray-700/50 rounded transition-colors"
        >
          <Square className="w-4 h-4 text-gray-300" />
        </button>
        <button
          onClick={handleClose}
          className="p-2 hover:bg-red-500/50 rounded transition-colors"
        >
          <X className="w-4 h-4 text-gray-300" />
        </button>
      </div>
    </div>
  );
}
