function checkLinkStatus(url) {
  return new Promise((resolve) => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    fetch(url, { method: 'HEAD', mode: 'no-cors', signal: controller.signal })
      .then(resp => {
        clearTimeout(timeout);
        resolve({ url, status: 'active', httpStatus: resp.status });
      })
      .catch(() => {
        clearTimeout(timeout);
        fetch(url, { method: 'GET', mode: 'no-cors', signal: controller.signal })
          .then(resp => {
            resolve({ url, status: 'active', httpStatus: resp.status });
          })
          .catch(() => {
            resolve({ url, status: 'down', httpStatus: 0 });
          });
      });
  });
}

async function validateResource(url, indicatorEl) {
  if (!indicatorEl) return;
  indicatorEl.innerHTML = '⏳';
  const result = await checkLinkStatus(url);
  indicatorEl.innerHTML = result.status === 'active' ? '✅' : '❌';
  indicatorEl.title = result.status === 'active' ? 'Link is reachable' : 'Link may be down';
}
