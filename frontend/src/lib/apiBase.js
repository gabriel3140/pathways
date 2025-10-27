export const getApiBase = () => {
  let envUrl;
  try {
    // Vite exposes env vars via import.meta.env
    // This will be replaced at build time
    envUrl = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL
      ? import.meta.env.VITE_API_URL
      : undefined;
  } catch (e) {
    envUrl = undefined;
  }
  if (envUrl) return envUrl.replace(/\/$/, '');

  try {
    const currentUrl = new URL(window.location.href);
    const override = currentUrl.searchParams.get('api');
    if (override) return override.replace(/\/$/, '');
  } catch (e) {
    // ignore if window or URL is unavailable
  }

  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  if (host === 'localhost' || host === '127.0.0.1') {
    return 'http://127.0.0.1:8000/api';
  }
  return 'https://nulipapathways.com/api';
};


