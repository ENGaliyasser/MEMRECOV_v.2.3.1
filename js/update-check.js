(function () {
  if (window.location.protocol !== 'https:' && window.location.protocol !== 'http:') return;

  const scriptUrl = document.currentScript && document.currentScript.src;
  const currentVersion = scriptUrl ? new URL(scriptUrl).searchParams.get('build') : null;
  if (!currentVersion) {
    console.error('MEMRECOV update check is missing its build version.');
    return;
  }

  const versionUrl = new URL('../site-version.json', scriptUrl);
  versionUrl.searchParams.set('check', Date.now().toString());

  fetch(versionUrl, { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) throw new Error('Version check returned HTTP ' + response.status);
      return response.json();
    })
    .then(function (release) {
      if (!release || typeof release.version !== 'string' || !release.version) {
        throw new Error('Version file is missing a valid version.');
      }
      const currentUrl = new URL(window.location.href);
      if (release.version === currentVersion) {
        if (currentUrl.searchParams.has('memrecov-update')) {
          currentUrl.searchParams.delete('memrecov-update');
          currentUrl.searchParams.delete('memrecov-retry');
          currentUrl.searchParams.delete('refresh');
          window.history.replaceState(null, '', currentUrl.pathname + currentUrl.search + currentUrl.hash);
        }
        return;
      }

      if (currentUrl.searchParams.get('memrecov-retry') === '1') {
        currentUrl.searchParams.delete('memrecov-update');
        currentUrl.searchParams.delete('memrecov-retry');
        currentUrl.searchParams.delete('refresh');
        window.history.replaceState(null, '', currentUrl.pathname + currentUrl.search + currentUrl.hash);
        return;
      }

      currentUrl.searchParams.set('memrecov-update', release.version);
      currentUrl.searchParams.set('memrecov-retry', '1');
      currentUrl.searchParams.set('refresh', Date.now().toString());
      window.location.replace(currentUrl.href);
    })
    .catch(function (error) {
      console.warn('MEMRECOV could not verify the latest version:', error);
    });
}());
