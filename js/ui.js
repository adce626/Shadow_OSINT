let currentModalOpen = false;

function selectCategory(categoryId) {
  const data = window.appData;
  if (!data) return;
  const cat = data.categories.find(c => c.id === categoryId);
  if (cat) showCategoryModal(cat);
}

function showCategoryModal(category) {
  if (currentModalOpen) closeModal();
  currentModalOpen = true;

  const filters = window.getActiveFilters ? window.getActiveFilters() : {};
  let resources = category.resources;

  if (filters.cost) resources = resources.filter(r => r.cost === filters.cost);
  if (filters.platform) resources = resources.filter(r => r.platform === filters.platform);

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.onclick = closeModal;

  const costOpts = [...new Set(category.resources.map(r => r.cost))];
  const platOpts = [...new Set(category.resources.map(r => r.platform))];

  modal.innerHTML = `
    <div class="modal-content" onclick="event.stopPropagation()">
      <div class="modal-header">
        <h2><i class="fas ${category.icon}"></i> ${escapeHtml(category.title)}</h2>
        <button class="close-btn" onclick="closeModal()"><i class="fas fa-times"></i></button>
      </div>
      <div class="modal-body">
        <div class="modal-filters">
          ${costOpts.map(c => `<button class="modal-filter-btn" onclick="window.setCostFilter('${c}')">${c}</button>`).join('')}
          ${platOpts.map(p => `<button class="modal-filter-btn" onclick="window.setPlatformFilter('${p}')">${p}</button>`).join('')}
        </div>
        <p style="color:var(--text-muted);margin-bottom:16px;font-size:0.85rem;">
          Showing ${resources.length} of ${category.resources.length} resources
        </p>
        <div class="resources-grid">
          ${resources.map(r => `
            <div class="resource-item">
              <div class="resource-item-header">
                <h4>${escapeHtml(r.name)}</h4>
                <span class="link-status" style="font-size:0.8rem;cursor:pointer;" onclick="validateResource('${escapeHtml(r.url)}', this)">🔗</span>
              </div>
              <p>${escapeHtml(r.description)}</p>
              <div class="resource-meta">
                ${r.cost ? `<span class="tag ${getResourceCostClass(r.cost)}">${escapeHtml(r.cost)}</span>` : ''}
                ${r.platform ? `<span class="tag ${getPlatformClass(r.platform)}">${escapeHtml(r.platform)}</span>` : ''}
                ${r.status ? `<span class="tag status-${r.status}">${r.status}</span>` : ''}
                ${(r.tags || []).slice(0, 3).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
              </div>
              <a href="${escapeHtml(r.url)}" target="_blank" rel="noopener" class="resource-link">
                Visit <i class="fas fa-external-link-alt external-icon"></i>
              </a>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  requestAnimationFrame(() => { modal.style.opacity = '1'; });
}

function closeModal() {
  const modal = document.querySelector('.modal-overlay');
  if (modal) {
    modal.style.opacity = '0';
    setTimeout(() => { modal.remove(); currentModalOpen = false; }, 300);
  } else {
    currentModalOpen = false;
  }
}

function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400); }, 3000);
}

function renderSuggestResourceForm() {
  if (currentModalOpen) closeModal();
  currentModalOpen = true;

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.onclick = closeModal;

  modal.innerHTML = `
    <div class="modal-content" onclick="event.stopPropagation()">
      <div class="modal-header">
        <h2><i class="fas fa-plus-circle"></i> Suggest a Resource</h2>
        <button class="close-btn" onclick="closeModal()"><i class="fas fa-times"></i></button>
      </div>
      <div class="modal-body">
        <form id="suggestForm" onsubmit="submitSuggestion(event)" style="display:flex;flex-direction:column;gap:16px;">
          <div style="display:flex;flex-direction:column;gap:6px;">
            <label style="color:var(--primary);font-weight:600;font-size:0.9rem;">Resource Name *</label>
            <input type="text" id="suggestName" required style="padding:10px 14px;background:var(--bg-dark);border:1px solid var(--text-muted);border-radius:var(--radius-sm);color:var(--text-primary);font-size:0.95rem;">
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            <label style="color:var(--primary);font-weight:600;font-size:0.9rem;">URL *</label>
            <input type="url" id="suggestUrl" required style="padding:10px 14px;background:var(--bg-dark);border:1px solid var(--text-muted);border-radius:var(--radius-sm);color:var(--text-primary);font-size:0.95rem;">
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            <label style="color:var(--primary);font-weight:600;font-size:0.9rem;">Description *</label>
            <textarea id="suggestDesc" rows="3" required style="padding:10px 14px;background:var(--bg-dark);border:1px solid var(--text-muted);border-radius:var(--radius-sm);color:var(--text-primary);font-size:0.95rem;"></textarea>
          </div>
          <button type="submit" style="padding:12px 24px;background:linear-gradient(135deg,var(--primary),var(--secondary));border:none;border-radius:25px;color:var(--bg-dark);font-weight:700;font-size:1rem;cursor:pointer;">
            <i class="fas fa-paper-plane"></i> Submit Suggestion
          </button>
        </form>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  requestAnimationFrame(() => { modal.style.opacity = '1'; });
}

function submitSuggestion(e) {
  e.preventDefault();
  const name = document.getElementById('suggestName').value;
  const url = document.getElementById('suggestUrl').value;
  const desc = document.getElementById('suggestDesc').value;

  const subject = encodeURIComponent(`Shadow OSINT Resource Suggestion: ${name}`);
  const body = encodeURIComponent(
    `Resource Suggestion for Shadow OSINT\n\nName: ${name}\nURL: ${url}\nDescription: ${desc}\n---\nSubmitted via Shadow OSINT`
  );
  window.open(`mailto:adce626@gmail.com?subject=${subject}&body=${body}`, '_blank');
  closeModal();
  showToast('Thank you! Your suggestion has been submitted.');
}
