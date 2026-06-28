/* ==========================================================
   Nellore District Tourism Portal — Places Page Logic (places.js)
   ========================================================== */

document.addEventListener('DOMContentLoaded', function () {

  // State
  let currentCategory = 'All';
  let currentSearch = '';
  let currentSort = 'name-asc';

  // Read URL params for initial category
  const urlParams = new URLSearchParams(window.location.search);
  const paramCategory = urlParams.get('category');
  if (paramCategory) {
    currentCategory = paramCategory;
    // Activate the correct pill
    document.querySelectorAll('.filter-pill').forEach(pill => {
      pill.classList.toggle('active', pill.dataset.category === currentCategory);
    });
    // Update breadcrumb
    const bc = document.getElementById('breadcrumb-current');
    if (bc) bc.textContent = currentCategory;
  }

  // Initial render
  renderPlaces();

  // ---- Filter Pills ----
  document.getElementById('filter-bar').addEventListener('click', function (e) {
    const pill = e.target.closest('.filter-pill');
    if (!pill) return;

    currentCategory = pill.dataset.category;

    // Update active state
    document.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');

    // Update breadcrumb
    const bc = document.getElementById('breadcrumb-current');
    if (bc) bc.textContent = currentCategory === 'All' ? 'All Places' : currentCategory;

    renderPlaces();
  });

  // ---- Search Input ----
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      currentSearch = this.value.trim().toLowerCase();
      renderPlaces();
    });
  }

  // ---- Sort Options ----
  document.querySelectorAll('.sort-option').forEach(option => {
    option.addEventListener('click', function (e) {
      e.preventDefault();
      currentSort = this.dataset.sort;
      document.querySelectorAll('.sort-option').forEach(o => o.classList.remove('active'));
      this.classList.add('active');
      renderPlaces();
    });
  });

  // ---- Reset Filters Button ----
  const resetBtn = document.getElementById('reset-filters-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      currentCategory = 'All';
      currentSearch = '';
      searchInput.value = '';
      document.querySelectorAll('.filter-pill').forEach(p => {
        p.classList.toggle('active', p.dataset.category === 'All');
      });
      renderPlaces();
    });
  }

  /* ---------- Render Places Grid ---------- */
  function renderPlaces() {
    const grid = document.getElementById('places-grid');
    const noResults = document.getElementById('no-results');
    const countEl = document.getElementById('results-count');
    if (!grid) return;

    // Filter
    let filtered = TOURISM_PLACES.filter(place => {
      const matchCategory = currentCategory === 'All' || place.category === currentCategory;
      const matchSearch = !currentSearch ||
        place.name.toLowerCase().includes(currentSearch) ||
        place.mandal.toLowerCase().includes(currentSearch) ||
        place.description.toLowerCase().includes(currentSearch) ||
        place.category.toLowerCase().includes(currentSearch);
      return matchCategory && matchSearch;
    });

    // Sort
    filtered = sortPlaces(filtered, currentSort);

    // Update count
    if (countEl) {
      const catLabel = currentCategory === 'All' ? 'all categories' : currentCategory;
      countEl.textContent = `Showing ${filtered.length} place${filtered.length !== 1 ? 's' : ''} in ${catLabel}`;
    }

    // Render or show no-results
    if (filtered.length === 0) {
      grid.innerHTML = '';
      noResults.classList.remove('d-none');
    } else {
      noResults.classList.add('d-none');
      grid.innerHTML = filtered.map(place => createPlaceCard(place)).join('');
    }
  }

  /* ---------- Sort Helper ---------- */
  function sortPlaces(places, sortKey) {
    const sorted = [...places];
    switch (sortKey) {
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        sorted.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'category':
        sorted.sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
        break;
    }
    return sorted;
  }

  /* ---------- Card Template (same as main.js) ---------- */
  function createPlaceCard(place) {
    return `
      <div class="col-lg-4 col-md-6">
        <a href="details.html?id=${place.id}" class="text-decoration-none" id="card-place-${place.id}">
          <div class="place-card">
            <div class="card-image">
              <img src="${place.image}" alt="${place.name}" 
                   loading="lazy"
                   onerror="this.src='https://placehold.co/600x400/003366/ffffff?text=${encodeURIComponent(place.name)}'">
              <span class="card-badge">${place.category}</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">${place.name}</h3>
              <p class="card-location"><i class="bi bi-geo-alt-fill"></i> ${place.mandal} Mandal</p>
              <p class="card-text">${place.shortDescription}</p>
            </div>
            <div class="card-footer-custom">
              <span class="best-time"><i class="bi bi-calendar3"></i> ${place.bestTime}</span>
              <span class="view-btn">View Details <i class="bi bi-arrow-right"></i></span>
            </div>
          </div>
        </a>
      </div>
    `;
  }

});
