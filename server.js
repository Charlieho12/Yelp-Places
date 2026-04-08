require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const YELP_API_KEY = process.env.YELP_API_KEY;
const FIVE_MILES_IN_METERS = 8047;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/restaurants', async (req, res) => {
  try {
    if (!YELP_API_KEY) {
      return res.status(500).json({
        error: 'Missing YELP_API_KEY. Add it to your .env file.'
      });
    }

    const city = (req.query.city || '').trim();
    if (!city) {
      return res.status(400).json({ error: 'City is required.' });
    }

    const yelpUrl = new URL('https://api.yelp.com/v3/businesses/search');
    yelpUrl.searchParams.set('location', city);
    yelpUrl.searchParams.set('categories', 'restaurants');
    yelpUrl.searchParams.set('limit', '20');
    yelpUrl.searchParams.set('radius', String(FIVE_MILES_IN_METERS));
    yelpUrl.searchParams.set('sort_by', 'best_match');

    const yelpResponse = await fetch(yelpUrl, {
      headers: {
        Authorization: `Bearer ${YELP_API_KEY}`
      }
    });

    if (!yelpResponse.ok) {
      const errorBody = await yelpResponse.text();
      return res.status(yelpResponse.status).json({
        error: 'Yelp API request failed.',
        details: errorBody
      });
    }

    const data = await yelpResponse.json();
    const cityLower = city.toLowerCase();

    const restaurants = (data.businesses || [])
      .filter((b) => {
        const businessCity = (b.location?.city || '').toLowerCase();
        const inSameCity = businessCity === cityLower;
        const inRadius = typeof b.distance === 'number' && b.distance <= FIVE_MILES_IN_METERS;
        return inSameCity || inRadius;
      })
      .map((b) => ({
        id: b.id,
        name: b.name,
        rating: b.rating,
        address: (b.location?.display_address || []).join(', '),
        coordinates: {
          latitude: b.coordinates?.latitude ?? null,
          longitude: b.coordinates?.longitude ?? null
        }
      }));

    return res.json({ city, count: restaurants.length, restaurants });
  } catch (error) {
    return res.status(500).json({
      error: 'Unexpected server error.',
      details: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
