/* ==========================================================
   Nellore District Tourism Portal — Details Page Logic (details.js)
   ========================================================== */

document.addEventListener('DOMContentLoaded', function () {

  // Get place ID from URL
  const urlParams = new URLSearchParams(window.location.search);
  const placeId = urlParams.get('id');

  if (!placeId) {
    showError('No place specified. Please select a place from the listing.');
    return;
  }

  const place = getPlaceById(placeId);

  if (!place) {
    showError('Place not found. It may have been removed or the link is incorrect.');
    return;
  }

  // Render the page
  renderPlaceDetail(place);
  renderRelatedPlaces(place);
  updatePageMeta(place);

});

/* ---------- Render Place Detail ---------- */
function renderPlaceDetail(place) {
  // Hero image
  const hero = document.getElementById('detail-hero');
  if (hero) {
    hero.style.backgroundImage = `url('${place.image}')`;
    // Fallback color if image fails
    hero.style.backgroundColor = '#003366';
  }

  // Breadcrumb
  const bcName = document.getElementById('breadcrumb-place-name');
  if (bcName) bcName.textContent = place.name;

  // Detail content
  const content = document.getElementById('detail-content');
  if (!content) return;

  const highlightsHTML = place.highlights
    ? place.highlights.map(h => `
        <span class="d-inline-flex align-items-center gap-1 me-3 mb-2" style="font-size:0.875rem;color:#555">
          <i class="bi bi-check-circle-fill" style="color:#27ae60"></i> ${h}
        </span>
      `).join('')
    : '';

  content.innerHTML = `
    <span class="detail-category">${place.category}</span>
    <h1>${place.name}</h1>

    <div class="detail-meta">
      <div class="meta-item">
        <i class="bi bi-geo-alt-fill"></i>
        <span>${place.mandal} Mandal, ${place.location}</span>
      </div>
      <div class="meta-item">
        <i class="bi bi-calendar3"></i>
        <span>Best Time: ${place.bestTime}</span>
      </div>
      <div class="meta-item">
        <i class="bi bi-tag-fill"></i>
        <span>${place.tourismType}</span>
      </div>
    </div>

    <div class="detail-description">
      <p>${place.description}</p>
      ${place.wikiLink ? `
        <a href="${place.wikiLink}" target="_blank" rel="noopener noreferrer" class="read-more-link">
          Read More <i class="bi bi-box-arrow-up-right"></i>
        </a>
      ` : ''}
    </div>

    ${highlightsHTML ? `
      <div class="mt-4 mb-4">
        <h4 style="font-size:1.1rem;margin-bottom:0.75rem">
          <i class="bi bi-stars text-gov-accent"></i> Highlights
        </h4>
        <div class="d-flex flex-wrap">
          ${highlightsHTML}
        </div>
      </div>
    ` : ''}

    ${place.mapEmbed ? `
      <div class="mt-4 mb-4">
        <h4 style="font-size:1.1rem;margin-bottom:0.75rem">
          <i class="bi bi-geo-alt-fill text-gov-accent"></i> Location on Map
        </h4>
        <div style="border-radius:8px;overflow:hidden;border:1px solid #dee2e6;">
          <iframe
            src="${place.mapEmbed}"
            width="100%"
            height="200"
            style="border:0;display:block;"
            allowfullscreen=""
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            title="${place.name} Location Map">
          </iframe>
        </div>
      </div>
    ` : ''}

    ${place.nearbyStay ? `
      <div class="mt-4 mb-4">
        <h4 style="font-size:1.1rem;margin-bottom:0.75rem">
          <i class="bi bi-building text-gov-accent"></i> Where to Stay
        </h4>
        <p>${place.nearbyStay.description}</p>
        <div style="border-radius:8px;overflow:hidden;border:1px solid #dee2e6;">
          <iframe
            src="${place.nearbyStay.mapEmbed}"
            width="100%"
            height="200"
            style="border:0;display:block;"
            allowfullscreen=""
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            title="${place.nearbyStay.name} Location Map">
          </iframe>
        </div>
      </div>
    ` : ''}

    <div class="d-flex flex-wrap gap-3 mt-4 pt-3" style="border-top:1px solid #dee2e6">
      <a href="places.html" class="btn btn-gov-outline" id="back-to-places-btn">
        <i class="bi bi-arrow-left"></i> Back to All Places
      </a>
      <a href="places.html?category=${encodeURIComponent(place.category)}" class="btn btn-gov-primary" id="browse-category-btn">
        <i class="bi bi-grid-3x3-gap"></i> More ${place.category}
      </a>
    </div>
  `;
}


/* ---------- Render Related Places ---------- */
function renderRelatedPlaces(place) {
  const grid = document.getElementById('related-grid');
  const section = document.getElementById('related-section');
  if (!grid || !section) return;

  let related = getRelatedPlaces(place.id, 3);

  // If not enough related from same category, fill from others
  if (related.length < 3) {
    const others = TOURISM_PLACES
      .filter(p => p.id !== place.id && !related.some(r => r.id === p.id))
      .slice(0, 3 - related.length);
    related = [...related, ...others];
  }

  if (related.length === 0) {
    section.classList.add('d-none');
    return;
  }

  grid.innerHTML = related.map(p => `
    <div class="col-lg-4 col-md-6">
      <a href="details.html?id=${p.id}" class="text-decoration-none" id="related-${p.id}">
        <div class="place-card">
          <div class="card-image">
            <img src="${p.image}" alt="${p.name}" 
                 loading="lazy"
                 onerror="this.src='https://placehold.co/600x400/003366/ffffff?text=${encodeURIComponent(p.name)}'">
            <span class="card-badge">${p.category}</span>
          </div>
          <div class="card-body">
            <h3 class="card-title">${p.name}</h3>
            <p class="card-location"><i class="bi bi-geo-alt-fill"></i> ${p.mandal} Mandal</p>
            <p class="card-text">${p.shortDescription}</p>
          </div>
          <div class="card-footer-custom">
            <span class="best-time"><i class="bi bi-calendar3"></i> ${p.bestTime}</span>
            <span class="view-btn">View Details <i class="bi bi-arrow-right"></i></span>
          </div>
        </div>
      </a>
    </div>
  `).join('');
}

/* ---------- Update Page Title & Meta ---------- */
function updatePageMeta(place) {
  document.title = `${place.name} | Nellore District Tourism Portal`;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', place.shortDescription + ' — Nellore District, Andhra Pradesh.');
  }
}



/* ---------- Error State ---------- */
function showError(message) {
  const content = document.getElementById('detail-content');
  const relatedSection = document.getElementById('related-section');
  const hero = document.getElementById('detail-hero');

  if (hero) hero.style.display = 'none';
  if (relatedSection) relatedSection.style.display = 'none';

  if (content) {
    content.innerHTML = `
      <div class="text-center py-5">
        <i class="bi bi-exclamation-triangle" style="font-size:3rem;color:#dc3545"></i>
        <h3 class="mt-3">Oops!</h3>
        <p class="text-muted">${message}</p>
        <a href="places.html" class="btn btn-gov-primary mt-3">
          <i class="bi bi-arrow-left"></i> Browse All Places
        </a>
      </div>
    `;
  }
}