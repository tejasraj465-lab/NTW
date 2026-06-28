/* ==========================================================
   Nellore District Tourism Portal — Home Page Logic (main.js)
   ========================================================== */

document.addEventListener('DOMContentLoaded', function () {

  // ---- Render Category Shortcuts ----
  renderCategories();

  // ---- Render Featured Places ----
  renderFeaturedPlaces();

});

/* ---------- Categories Grid ---------- */
function renderCategories() {
  const grid = document.getElementById('category-grid');
  if (!grid) return;

  const html = CATEGORIES.map(cat => {
    const count = getCategoryCount(cat.name);
    return `
      <div class="col-lg col-md-4 col-6">
        <a href="places.html?category=${encodeURIComponent(cat.name)}" class="category-card" id="cat-${cat.name.toLowerCase()}">
          <div class="category-icon" style="background-color:${cat.color}">
            <i class="bi ${cat.icon}"></i>
          </div>
          <p class="category-name">${cat.name}</p>
          <p class="category-count">${count} Place${count !== 1 ? 's' : ''}</p>
        </a>
      </div>
    `;
  }).join('');

  grid.innerHTML = html;
}

/* ---------- Featured Places Grid ---------- */
function renderFeaturedPlaces() {
  const grid = document.getElementById('featured-grid');
  if (!grid) return;

  const featured = getFeaturedPlaces();
  grid.innerHTML = featured.map(place => createPlaceCard(place)).join('');
}

/* ---------- Shared Card Template ---------- */
function createPlaceCard(place) {
  return `
    <div class="col-lg-4 col-md-6">
      <a href="details.html?id=${place.id}" class="text-decoration-none" id="card-${place.id}">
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
