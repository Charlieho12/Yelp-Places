const form = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const statusEl = document.getElementById('status');
const resultsEl = document.getElementById('results');
const paginationEl = document.getElementById('pagination');
const prevPageBtn = document.getElementById('prev-page');
const nextPageBtn = document.getElementById('next-page');
const pageInfoEl = document.getElementById('page-info');

const PAGE_SIZE = 5;
let allRestaurants = [];
let currentPage = 1;

function setStatus(message) {
  statusEl.textContent = message;
}

function clearResults() {
  resultsEl.innerHTML = '';
}

function updatePagination() {
  const totalPages = Math.ceil(allRestaurants.length / PAGE_SIZE);

  if (allRestaurants.length <= PAGE_SIZE) {
    paginationEl.classList.add('hidden');
    return;
  }

  paginationEl.classList.remove('hidden');
  prevPageBtn.disabled = currentPage <= 1;
  nextPageBtn.disabled = currentPage >= totalPages;
  pageInfoEl.textContent = `Page ${currentPage} of ${totalPages}`;
}

function renderResults(restaurants, totalCount) {
  clearResults();

  if (!restaurants.length) {
    setStatus('No restaurants found for that city in the current search scope.');
    paginationEl.classList.add('hidden');
    return;
  }

  restaurants.forEach((r) => {
    const item = document.createElement('li');
    item.className = 'result-item';

    const name = document.createElement('h2');
    name.textContent = r.name;

    const rating = document.createElement('p');
    rating.className = 'meta';
    rating.textContent = `Rating: ${r.rating}`;

    const address = document.createElement('p');
    address.className = 'meta';
    address.textContent = `Address: ${r.address || 'N/A'}`;

    const coords = document.createElement('p');
    coords.className = 'meta';
    const lat = r.coordinates?.latitude;
    const lng = r.coordinates?.longitude;
    coords.textContent = `Coordinates: ${lat ?? 'N/A'}, ${lng ?? 'N/A'}`;

    item.appendChild(name);
    item.appendChild(rating);
    item.appendChild(address);
    item.appendChild(coords);
    resultsEl.appendChild(item);
  });

  setStatus(`Found ${totalCount} restaurant(s). Showing ${restaurants.length} on this page.`);
  updatePagination();
}

function renderCurrentPage() {
  const start = (currentPage - 1) * PAGE_SIZE;
  const end = start + PAGE_SIZE;
  const pageItems = allRestaurants.slice(start, end);
  renderResults(pageItems, allRestaurants.length);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();

  if (!city) {
    setStatus('Please enter a city.');
    clearResults();
    paginationEl.classList.add('hidden');
    return;
  }

  setStatus('Searching...');
  clearResults();
  paginationEl.classList.add('hidden');

  try {
    const response = await fetch(`/api/restaurants?city=${encodeURIComponent(city)}`);
    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || 'Failed to fetch restaurants.');
    }

    allRestaurants = payload.restaurants || [];
    currentPage = 1;
    renderCurrentPage();
  } catch (error) {
    clearResults();
    paginationEl.classList.add('hidden');
    setStatus(error.message || 'An error occurred.');
  }
});

prevPageBtn.addEventListener('click', () => {
  if (currentPage <= 1) {
    return;
  }
  currentPage -= 1;
  renderCurrentPage();
});

nextPageBtn.addEventListener('click', () => {
  const totalPages = Math.ceil(allRestaurants.length / PAGE_SIZE);
  if (currentPage >= totalPages) {
    return;
  }
  currentPage += 1;
  renderCurrentPage();
});
