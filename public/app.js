const form = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const statusEl = document.getElementById('status');
const resultsEl = document.getElementById('results');

function setStatus(message) {
  statusEl.textContent = message;
}

function clearResults() {
  resultsEl.innerHTML = '';
}

function renderResults(restaurants) {
  clearResults();

  if (!restaurants.length) {
    setStatus('No restaurants found for that city in the current search scope.');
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

  setStatus(`Found ${restaurants.length} restaurant(s).`);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();

  if (!city) {
    setStatus('Please enter a city.');
    clearResults();
    return;
  }

  setStatus('Searching...');
  clearResults();

  try {
    const response = await fetch(`/api/restaurants?city=${encodeURIComponent(city)}`);
    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || 'Failed to fetch restaurants.');
    }

    renderResults(payload.restaurants || []);
  } catch (error) {
    clearResults();
    setStatus(error.message || 'An error occurred.');
  }
});
