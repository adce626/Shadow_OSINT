(function () {
  'use strict';

  window.formatNumber = formatNumber;
  window.escapeHtml = escapeHtml;
  window.getResourceCostClass = getResourceCostClass;
  window.getPlatformClass = getPlatformClass;
  window.validateResource = validateResource;
  window.setCostFilter = setCostFilter;
  window.setPlatformFilter = setPlatformFilter;
  window.getActiveFilters = getActiveFilters;
  window.selectCategory = selectCategory;
  window.closeModal = closeModal;
  window.showToast = showToast;
  window.submitSuggestion = submitSuggestion;
  window.renderSuggestResourceForm = renderSuggestResourceForm;

  document.addEventListener('DOMContentLoaded', initApp);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
    if (e.ctrlKey && e.key === 'k') { e.preventDefault(); document.getElementById('searchInput').focus(); }
  });

  async function initApp() {
    const data = await loadResources();
    if (!data) {
      document.getElementById('categoriesGrid').innerHTML =
        '<div class="no-results"><i class="fas fa-exclamation-triangle"></i><h3>Failed to load resources</h3><p>Please refresh the page or try again later.</p></div>';
      return;
    }

    window.appData = data;

    document.getElementById('totalCategories').textContent = data.categories.length;
    document.getElementById('totalResources').textContent = formatNumber(data.total_resources);

    initSearch(data);
    initFilters();
    renderCategoryCards(data);
    window.filterAndRenderCards = makeFilterAndRender(data);
  }

  function renderCategoryCards(data) {
    const grid = document.getElementById('categoriesGrid');
    grid.innerHTML = data.categories.map(cat => `
      <div class="category-card" data-category="${cat.id}">
        <div class="card-header">
          <i class="fas ${cat.icon}"></i>
          <h3>${escapeHtml(cat.title)}</h3>
        </div>
        <p>${escapeHtml(cat.description)}</p>
        <div class="res-count">${formatNumber(cat.count)} resources</div>
      </div>
    `).join('');

    grid.querySelectorAll('.category-card').forEach(card => {
      card.addEventListener('click', () => selectCategory(card.dataset.category));
    });
  }

  function makeFilterAndRender(data) {
    return function (query) {
      const cards = document.querySelectorAll('.category-card');
      const q = (query || '').toLowerCase().trim();
      const filters = getActiveFilters();

      data.categories.forEach((cat, i) => {
        let show = true;

        if (q) {
          const catMatch = cat.title.toLowerCase().includes(q) || cat.description.toLowerCase().includes(q);
          const resMatch = cat.resources.some(r =>
            r.name.toLowerCase().includes(q) ||
            r.description.toLowerCase().includes(q) ||
            (r.tags || []).some(t => t.toLowerCase().includes(q))
          );
          if (!catMatch && !resMatch) show = false;
        }

        if (filters.cost) {
          const hasCost = cat.resources.some(r => r.cost === filters.cost);
          if (!hasCost) show = false;
        }

        if (filters.platform) {
          const hasPlatform = cat.resources.some(r => r.platform === filters.platform);
          if (!hasPlatform) show = false;
        }

        cards[i].classList.toggle('hidden', !show);
      });
    };
  }
})();
