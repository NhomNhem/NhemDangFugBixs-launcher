/**
 * authService.ts — thin wrapper, delegates to apiService
 * Kept for backward compatibility with existing hooks/contexts.
 */
export { login, logout, fetchUserProfile } from './apiService';
