import { useState, useEffect } from 'react';
import { Eye, EyeOff, LogIn, Globe } from 'lucide-react';
import { openUrl } from '@tauri-apps/plugin-opener';
import { useAuth } from '../hooks/useAuth';
import { useI18nContext } from '../context/I18nContext';
import { getRememberedUser } from '../services/authService';
import { ErrorMessage } from './common/ErrorMessage';
import { LoadingSpinner } from './common/LoadingSpinner';

const FORGOT_PASSWORD_URL = 'https://nhomtoong.com/forgot-password';
const REGISTER_URL = 'https://nhomtoong.com/register';

export function LoginScreen() {
  const { t, language, changeLanguage } = useI18nContext();
  const { session, login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    getRememberedUser().then((remembered) => {
      if (remembered) setUsername(remembered);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(username, password, rememberMe);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center p-8">
      <div className="absolute top-4 right-4">
        <button
          onClick={() => changeLanguage(language === 'en' ? 'vi' : 'en')}
          className="flex items-center space-x-2 px-3 py-2 bg-gray-800/50 backdrop-blur-sm rounded-lg hover:bg-gray-700/50 transition-colors"
        >
          <Globe className="w-4 h-4 text-gray-300" />
          <span className="text-sm text-gray-300">
            {language === 'en' ? 'VI' : 'EN'}
          </span>
        </button>
      </div>

      <div className="w-full max-w-md">
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white mb-2">
              {t.login.title}
            </h1>
            <p className="text-gray-400 text-sm">
              {t.welcome}
            </p>
          </div>

          {session.error && (
            <div className="mb-4">
              <ErrorMessage messageKey={session.error as 'authentication' | 'network'} />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                {t.login.username}
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                placeholder={t.login.username}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                {t.login.password}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-12 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder={t.login.password}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center">
              <input
                id="rememberMe"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-purple-500 focus:ring-purple-500"
              />
              <label htmlFor="rememberMe" className="ml-2 text-sm text-gray-300">
                {t.login.rememberMe}
              </label>
            </div>

            <button
              type="submit"
              disabled={session.isLoading}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-medium rounded-lg hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
            >
              {session.isLoading ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>{t.login.submit}</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center space-y-2">
            <button
              onClick={() => openUrl(FORGOT_PASSWORD_URL)}
              className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
            >
              {t.login.forgotPassword}
            </button>
            <div className="text-gray-500 text-sm">•</div>
            <button
              onClick={() => openUrl(REGISTER_URL)}
              className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
            >
              {t.login.register}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
