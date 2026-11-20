import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

// Remove the static boot screen before React takes over the container
document.getElementById('boot-fallback')?.remove();

// A lazy page chunk that 404s after a deploy would leave the app blank:
// reload once so the browser fetches the new build.
window.addEventListener('vite:preloadError', () => {
  try {
    if (sessionStorage.getItem('mes-boot-reload') === '1') return;
    sessionStorage.setItem('mes-boot-reload', '1');
  } catch (e) {}
  window.location.reload();
});

ReactDOM.createRoot(document.getElementById('root')).render(
  // <React.StrictMode>
  <App />
  // </React.StrictMode>,
)

if (import.meta.hot) {
  import.meta.hot.on('vite:beforeUpdate', () => {
    window.parent?.postMessage({ type: 'sandbox:beforeUpdate' }, '*');
  });
  import.meta.hot.on('vite:afterUpdate', () => {
    window.parent?.postMessage({ type: 'sandbox:afterUpdate' }, '*');
  });
}