/**
 * ThemeScript — dijalankan synchronous sebelum render apapun
 * untuk mencegah flash of wrong theme (FOWT).
 *
 * Script ini membaca localStorage dan menerapkan class .dark / .light
 * ke <html> SEBELUM JavaScript bundle dimuat, sehingga tidak ada kedip.
 *
 * Harus di-render sebagai Server Component di dalam <head> atau
 * di awal <body>.
 */

const themeScript = `
(function() {
  try {
    var stored = localStorage.getItem('cashflow-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = stored === 'light' ? 'light'
              : stored === 'dark'  ? 'dark'
              : prefersDark        ? 'dark'
              : 'dark'; // default: dark
    
    var html = document.documentElement;
    html.classList.remove('dark', 'light');
    html.classList.add(theme);
    html.style.colorScheme = theme;
  } catch(e) {
    // localStorage tidak tersedia (SSR atau private browsing)
    // tetap pakai dark sebagai default
    document.documentElement.classList.add('dark');
    document.documentElement.style.colorScheme = 'dark';
  }
})();
`

export function ThemeScript() {
  return (
    <script
      dangerouslySetInnerHTML={{ __html: themeScript }}
      suppressHydrationWarning
    />
  )
}
