// Tylko potrzebne części biblioteki (mniejszy plik). Ładowane wyłącznie z bledy.ts, po pierwszym błędzie.
export { captureException, dedupeIntegration, httpContextIntegration, init } from '@sentry/browser';
