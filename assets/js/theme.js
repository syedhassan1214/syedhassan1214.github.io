/* Runs before first paint: applies the saved or system theme to avoid a flash. */
(function () {
  try {
    var t = localStorage.getItem('sh-theme');
    if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
  } catch (e) { document.documentElement.dataset.theme = 'dark'; }
})();
