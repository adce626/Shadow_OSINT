let activeCostFilter = null;
let activePlatformFilter = null;

function initFilters() {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.category;
      if (cat === 'all') {
        activeCostFilter = null;
        activePlatformFilter = null;
      }
      updateActiveTags();
      window.filterAndRenderCards(document.getElementById('searchInput').value);
    });
  });
}

function setCostFilter(cost) {
  activeCostFilter = activeCostFilter === cost ? null : cost;
  updateActiveTags();
  window.filterAndRenderCards(document.getElementById('searchInput').value);
}

function setPlatformFilter(platform) {
  activePlatformFilter = activePlatformFilter === platform ? null : platform;
  updateActiveTags();
  window.filterAndRenderCards(document.getElementById('searchInput').value);
}

function updateActiveTags() {
  const container = document.getElementById('activeFilters');
  container.innerHTML = '';

  if (activeCostFilter) {
    container.innerHTML += `<span class="filter-tag">$${activeCostFilter} <span class="remove-tag" data-type="cost">✕</span></span>`;
  }
  if (activePlatformFilter) {
    container.innerHTML += `<span class="filter-tag">${activePlatformFilter} <span class="remove-tag" data-type="platform">✕</span></span>`;
  }

  container.querySelectorAll('.remove-tag').forEach(el => {
    el.addEventListener('click', () => {
      if (el.dataset.type === 'cost') { activeCostFilter = null; }
      if (el.dataset.type === 'platform') { activePlatformFilter = null; }
      updateActiveTags();
      window.filterAndRenderCards(document.getElementById('searchInput').value);
    });
  });
}

function getActiveFilters() {
  return { cost: activeCostFilter, platform: activePlatformFilter };
}
