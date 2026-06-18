let searchFn = null;

function initSearch(data) {
  const input = document.getElementById('searchInput');
  const suggestions = document.getElementById('searchSuggestions');

  searchFn = debounce((query) => {
    const q = query.toLowerCase().trim();
    const results = [];

    if (q.length < 1) {
      suggestions.classList.remove('active');
      window.filterAndRenderCards('');
      return;
    }

    data.categories.forEach(cat => {
      cat.resources.forEach(r => {
        const matchName = r.name.toLowerCase().includes(q);
        const matchDesc = r.description.toLowerCase().includes(q);
        const matchTag = (r.tags || []).some(t => t.toLowerCase().includes(q));
        if (matchName || matchDesc || matchTag) {
          results.push({ ...r, categoryTitle: cat.title, categoryId: cat.id });
        }
      });
    });

    renderSuggestions(results.slice(0, 8), q);
    window.filterAndRenderCards(q);
  }, 250);

  input.addEventListener('input', (e) => searchFn(e.target.value));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') suggestions.classList.remove('active');
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) {
      suggestions.classList.remove('active');
    }
  });
}

function renderSuggestions(items, query) {
  const el = document.getElementById('searchSuggestions');
  if (items.length === 0 || query.length < 1) {
    el.classList.remove('active');
    return;
  }

  el.innerHTML = items.map(item => `
    <div class="suggestion-item" data-category="${item.categoryId}">
      <span class="name">${highlightMatch(escapeHtml(item.name), query)}</span>
      <span class="category-tag">${escapeHtml(item.categoryTitle)}</span>
    </div>
  `).join('');

  el.querySelectorAll('.suggestion-item').forEach(el => {
    el.addEventListener('click', () => {
      document.getElementById('searchInput').value = '';
      el.classList.remove('active');
      window.selectCategory(el.dataset.category);
    });
  });

  el.classList.add('active');
}

function highlightMatch(text, query) {
  const idx = text.toLowerCase().indexOf(query);
  if (idx === -1) return text;
  return text.slice(0, idx) + '<strong>' + text.slice(idx, idx + query.length) + '</strong>' + text.slice(idx + query.length);
}
