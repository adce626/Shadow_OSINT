function debounce(fn, delay = 300) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function formatNumber(n) {
  return n.toLocaleString();
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

function getResourceCostClass(cost) {
  const map = { Free: 'cost-free', Freemium: 'cost-freemium', Paid: 'cost-paid' };
  return map[cost] || '';
}

function getPlatformClass(platform) {
  return `platform-${platform}`;
}
