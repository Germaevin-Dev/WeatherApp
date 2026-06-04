// Weather Pro - Premium Weather App JavaScript

// DOM Elements
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const unitToggle = document.getElementById('unitToggle');
const favoritesBtn = document.getElementById('favoritesBtn');
const favoritesDrawer = document.getElementById('favoritesDrawer');
const closeFavorites = document.getElementById('closeFavorites');
const favoritesList = document.getElementById('favoritesList');
const addFavoriteBtn = document.getElementById('addFavoriteBtn');
const recentSearches = document.getElementById('recentSearches');
const recentTags = document.getElementById('recentTags');
const searchAutocomplete = document.getElementById('searchAutocomplete');
const weatherParticles = document.getElementById('weatherParticles');
const pullToRefresh = document.getElementById('pullToRefresh');
const appContainer = document.getElementById('appContainer');
const ambientBg = document.getElementById('ambientBg');
const themeToggle = document.getElementById('themeToggle');
const shareBtn = document.getElementById('shareBtn');
const offlineIndicator = document.getElementById('offlineIndicator');
const weatherAlerts = document.getElementById('weatherAlerts');
const tempChart = document.getElementById('tempChart');

// Weather Content Elements
const weatherContent = document.getElementById('weatherContent');
const notFoundSection = document.querySelector('.not-found');
const searchCitySection = document.querySelector('.search-city');
const loadingSection = document.querySelector('.loading-section');

const countryTxt = document.getElementById('countryTxt');
const tempTxt = document.getElementById('temperature');
const conditionTxt = document.getElementById('conditionText');
const humidityValueTxt = document.getElementById('humidityValue');
const windValueTxt = document.getElementById('windValue');
const visibilityValueTxt = document.getElementById('visibilityValue');
const pressureValueTxt = document.getElementById('pressureValue');
const weatherSummaryImg = document.getElementById('weatherIcon');
const currentDateTxt = document.getElementById('currentDate');
const tempHigh = document.getElementById('tempHigh');
const tempLow = document.getElementById('tempLow');
const sunriseTime = document.getElementById('sunriseTime');
const sunsetTime = document.getElementById('sunsetTime');
const uvValue = document.getElementById('uvValue');
const uvFill = document.getElementById('uvFill');
const uvLevel = document.getElementById('uvLevel');
const uvIndicator = document.getElementById('uvIndicator');
const feelsLike = document.getElementById('feelsLike');
const precipChance = document.getElementById('precipChance');
const aqiValue = document.getElementById('aqiValue');
const aqiBadge = document.getElementById('aqiBadge');
const windCompass = document.getElementById('windCompass');
const chartMaxTemp = document.getElementById('chartMaxTemp');
const chartMinTemp = document.getElementById('chartMinTemp');

const hourlyItemsContainer = document.getElementById('hourlyItems');
const forecastList = document.getElementById('forecastList');

// Configuration
// API key is stored in localStorage and configured via Settings modal.
// For production, use a backend proxy to protect your API key.
let apiKey = localStorage.getItem('weatherPro_apiKey') || '';
let isCelsius = true;

// Utility: escape HTML to prevent XSS in innerHTML
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Utility: debounce function for performance
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
let isDarkMode = localStorage.getItem('weatherPro_darkMode') === 'true';
let currentCity = null;
let currentWeatherData = null;
let favorites = JSON.parse(localStorage.getItem('weatherPro_favorites')) || [];
let recentCities = JSON.parse(localStorage.getItem('weatherPro_recent')) || [];
let pullStartY = 0;
let isPulling = false;
let recentNotifications = new Set();

// City database for autocomplete
const cityDatabase = [
    'London', 'New York', 'Tokyo', 'Paris', 'Sydney', 'Dubai', 'Singapore', 'Barcelona',
    'Amsterdam', 'Berlin', 'Moscow', 'Toronto', 'Los Angeles', 'Chicago', 'Miami',
    'San Francisco', 'Vancouver', 'Mexico City', 'Sao Paulo', 'Buenos Aires',
    'Mumbai', 'Delhi', 'Bangkok', 'Hong Kong', 'Seoul', 'Shanghai', 'Beijing',
    'Istanbul', 'Rome', 'Madrid', 'Lisbon', 'Vienna', 'Prague', 'Budapest',
    'Cairo', 'Cape Town', 'Nairobi', 'Lagos', 'Casablanca', 'Accra',
    'Cameroon', 'Yaounde', 'Douala', 'Bamenda', 'Bafoussam', 'Limbe', 'Kumba',
    'Manchester', 'Liverpool', 'Birmingham', 'Glasgow', 'Edinburgh', 'Leeds',
    'Frankfurt', 'Munich', 'Hamburg', 'Cologne', 'Stuttgart', 'Dusseldorf',
    'Milan', 'Naples', 'Turin', 'Florence', 'Venice', 'Verona',
    'Zurich', 'Geneva', 'Basel', 'Lausanne', 'Bern', 'Lucerne',
    'Brussels', 'Antwerp', 'Ghent', 'Bruges', 'Leuven', 'Namur',
    'Warsaw', 'Krakow', 'Gdansk', 'Wroclaw', 'Poznan', 'Lodz',
    'Stockholm', 'Oslo', 'Copenhagen', 'Helsinki', 'Gothenburg', 'Malmo',
    'Athens', 'Thessaloniki', 'Patras', 'Heraklion', 'Larissa', 'Volos',
    'Dublin', 'Cork', 'Galway', 'Limerick', 'Waterford', 'Kilkenny'
];

// Initialize
function init() {
    loadTheme();
    loadRecentSearches();
    setupEventListeners();
    setupPullToRefresh();
    setupTiltEffect();
    setupNetworkListener();
    registerServiceWorker();
    autoGeolocation();
}

// Event Listeners
function setupEventListeners() {
    searchBtn.addEventListener('click', handleSearch);
    cityInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && cityInput.value.trim() !== '') {
            handleSearch();
        }
    });
    cityInput.addEventListener('input', debounce(handleAutocomplete, 200));
    
    // Unit toggle
    unitToggle.addEventListener('click', toggleUnit);
    
    // Favorites
    favoritesBtn.addEventListener('click', openFavorites);
    closeFavorites.addEventListener('click', closeFavoritesDrawer);
    addFavoriteBtn.addEventListener('click', () => {
        if (currentCity) addToFavorites(currentCity);
    });
    
    // Search autocomplete
    cityInput.addEventListener('input', handleAutocomplete);
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-wrapper')) {
            searchAutocomplete.classList.remove('active');
        }
    });
    
    // Close favorites on outside click
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.favorites-drawer') && !e.target.closest('.favorites-btn')) {
            closeFavoritesDrawer();
        }
    });
}

// Unit Toggle
function toggleUnit() {
    isCelsius = !isCelsius;
    unitToggle.classList.toggle('celsius', isCelsius);
    unitToggle.classList.toggle('fahrenheit', !isCelsius);
    
    if (currentCity && currentWeatherData) {
        updateTemperatureDisplay();
    }
}

function convertTemp(celsius) {
    if (isCelsius) return Math.round(celsius);
    return Math.round((celsius * 9/5) + 32);
}

function getUnit() {
    return isCelsius ? '°C' : '°F';
}

// Search & Autocomplete
async function handleSearch() {
    const city = cityInput.value.trim();
    if (!city) return;
    
    if (!checkApiKey()) return;
    
    // Validate city name: only letters, spaces, hyphens, and apostrophes
    const cityPattern = /^[a-zA-Z\s\-']+$/;
    if (!cityPattern.test(city)) {
        showNotification('Please enter a valid city name');
        return;
    }
    
    addToRecent(city);
    searchAutocomplete.classList.remove('active');
    showLoading();
    
    try {
        await updateWeatherInfo(city);
        cityInput.value = '';
        cityInput.blur();
    } catch (err) {
        console.error('Search failed:', err);
        showNotFound();
    }
}

function handleAutocomplete() {
    const value = cityInput.value.trim().toLowerCase();
    if (!value) {
        searchAutocomplete.classList.remove('active');
        return;
    }
    
    const matches = cityDatabase.filter(city => 
        city.toLowerCase().includes(value)
    ).slice(0, 5);
    
    if (matches.length > 0) {
        searchAutocomplete.innerHTML = matches.map(city => `
            <div class="autocomplete-item" data-city="${escapeHtml(city)}">
                <span class="material-symbols-rounded">location_on</span>
                ${escapeHtml(city)}
            </div>
        `).join('');
        
        searchAutocomplete.querySelectorAll('.autocomplete-item').forEach(item => {
            item.addEventListener('click', () => {
                cityInput.value = item.dataset.city;
                handleSearch();
            });
        });
        
        searchAutocomplete.classList.add('active');
    } else {
        searchAutocomplete.classList.remove('active');
    }
}

// Recent Searches
function addToRecent(city) {
    recentCities = recentCities.filter(c => c.toLowerCase() !== city.toLowerCase());
    recentCities.unshift(city);
    if (recentCities.length > 5) recentCities.pop();
    localStorage.setItem('weatherPro_recent', JSON.stringify(recentCities));
    loadRecentSearches();
}

function loadRecentSearches() {
    if (recentCities.length === 0) {
        recentSearches.classList.remove('has-items');
        return;
    }
    
    recentSearches.classList.add('has-items');
    recentTags.innerHTML = recentCities.map(city => `
        <span class="recent-tag" data-city="${escapeHtml(city)}">${escapeHtml(city)}</span>
    `).join('');
    
    recentTags.querySelectorAll('.recent-tag').forEach(tag => {
        tag.addEventListener('click', () => {
            cityInput.value = tag.dataset.city;
            handleSearch();
        });
    });
}

// Favorites System
function openFavorites() {
    renderFavorites();
    favoritesDrawer.classList.add('open');
}

function closeFavoritesDrawer() {
    favoritesDrawer.classList.remove('open');
}

function addToFavorites(city) {
    if (favorites.includes(city)) {
        showNotification(`${city} is already in your favorites!`);
        return;
    }
    favorites.push(city);
    localStorage.setItem('weatherPro_favorites', JSON.stringify(favorites));
    renderFavorites();
    showNotification(`${city} added to favorites!`);
}

function removeFromFavorites(city) {
    favorites = favorites.filter(c => c !== city);
    localStorage.setItem('weatherPro_favorites', JSON.stringify(favorites));
    renderFavorites();
}

function renderFavorites() {
    if (favorites.length === 0) {
        favoritesList.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 20px;">No favorites yet</p>';
        return;
    }
    
    favoritesList.innerHTML = favorites.map(city => `
        <div class="favorite-city" data-city="${escapeHtml(city)}">
            <div class="favorite-info">
                <span class="favorite-name">${escapeHtml(city)}</span>
            </div>
            <button class="remove-favorite" data-city="${escapeHtml(city)}">
                <span class="material-symbols-rounded">close</span>
            </button>
        </div>
    `).join('');
    
    favoritesList.querySelectorAll('.favorite-city').forEach(item => {
        item.addEventListener('click', (e) => {
            if (!e.target.closest('.remove-favorite')) {
                cityInput.value = item.dataset.city;
                handleSearch();
                closeFavoritesDrawer();
            }
        });
    });
    
    favoritesList.querySelectorAll('.remove-favorite').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeFromFavorites(btn.dataset.city);
        });
    });
}

// Pull to Refresh
function setupPullToRefresh() {
    appContainer.addEventListener('touchstart', (e) => {
        if (appContainer.scrollTop === 0) {
            pullStartY = e.touches[0].clientY;
            isPulling = true;
        }
    }, { passive: true });
    
    appContainer.addEventListener('touchmove', (e) => {
        if (!isPulling) return;
        
        const pullDistance = e.touches[0].clientY - pullStartY;
        if (pullDistance > 0 && pullDistance < 100) {
            pullToRefresh.style.transform = `translateY(${pullDistance}px)`;
            pullToRefresh.classList.add('visible');
        }
        
        if (pullDistance > 80) {
            pullToRefresh.querySelector('span').textContent = 'Release to refresh';
        }
    }, { passive: true });
    
    appContainer.addEventListener('touchend', () => {
        if (!isPulling) return;
        isPulling = false;
        
        const currentTransform = pullToRefresh.style.transform;
        if (currentTransform && parseInt(currentTransform.replace('translateY(', '')) > 80) {
            if (currentCity) {
                showLoading();
                updateWeatherInfo(currentCity).catch(() => showNotFound());
            }
        }
        
        pullToRefresh.style.transform = '';
        pullToRefresh.classList.remove('visible');
        pullToRefresh.querySelector('span').textContent = 'Pull to refresh';
    });
}

// 3D Tilt Effect
function setupTiltEffect() {
    document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
        });
    });
}

// Weather Particles
function createParticles(type) {
    weatherParticles.innerHTML = '';
    if (type !== 'rain' && type !== 'snow') return;
    
    const particleCount = type === 'rain' ? 50 : 30;
    const particleClass = type === 'rain' ? 'rain-drop' : 'snow-flake';
    const duration = type === 'rain' ? '0.8s' : '3s';
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = `particle ${particleClass}`;
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.animationDuration = `${Math.random() * 0.5 + 0.5}s`;
        particle.style.animationDelay = `${Math.random() * 2}s`;
        weatherParticles.appendChild(particle);
    }
}

// Dynamic Theme
function updateWeatherTheme(weatherId) {
    document.body.className = '';
    
    if (weatherId <= 232) {
        document.body.classList.add('weather-theme-thunderstorm');
        createParticles('rain');
    } else if (weatherId <= 321) {
        document.body.classList.add('weather-theme-rain');
        createParticles('rain');
    } else if (weatherId <= 532) {
        document.body.classList.add('weather-theme-rain');
        createParticles('rain');
    } else if (weatherId <= 622) {
        document.body.classList.add('weather-theme-snow');
        createParticles('snow');
    } else if (weatherId <= 721) {
        document.body.classList.add('weather-theme-clouds');
    } else if (weatherId === 800) {
        document.body.classList.add('weather-theme-clear');
    } else {
        document.body.classList.add('weather-theme-clouds');
    }
}

// Auto Geolocation
function autoGeolocation() {
    if (!checkApiKey()) {
        showSearchCity();
        return;
    }
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                fetch(`https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${apiKey}`)
                    .then(res => res.json())
                    .then(data => {
                        if (data && data[0] && data[0].name) {
                            updateWeatherInfo(data[0].name);
                        }
                    })
                    .catch(() => showSearchCity());
            },
            () => showSearchCity()
        );
    } else {
        showSearchCity();
    }
}

// UV Index
function estimateUV(weatherId, sunriseTs, sunsetTs, tzOffset) {
    const now = Math.floor(Date.now() / 1000);
    const dayLength = sunsetTs - sunriseTs;
    if (dayLength <= 0) return 0;
    
    // Calculate sun elevation as fraction of day progress
    const dayProgress = (now - sunriseTs) / dayLength;
    if (dayProgress < 0 || dayProgress > 1) return 0; // night
    
    // Peak UV at solar noon (progress ~0.5), using sine curve
    const sunElevation = Math.sin(dayProgress * Math.PI);
    
    // Base UV from elevation (max ~10 at equator/summer)
    let uv = Math.round(sunElevation * 10);
    
    // Reduce for cloud cover
    if (weatherId <= 232) uv = Math.round(uv * 0.2);       // thunderstorm
    else if (weatherId <= 321) uv = Math.round(uv * 0.4);  // drizzle
    else if (weatherId <= 532) uv = Math.round(uv * 0.3);  // rain
    else if (weatherId <= 622) uv = Math.round(uv * 0.4);  // snow
    else if (weatherId <= 721) uv = Math.round(uv * 0.5);  // haze/mist
    else if (weatherId > 800) uv = Math.round(uv * 0.6);   // clouds
    
    return Math.max(0, Math.min(11, uv));
}

function getUVLevel(uv) {
    if (uv <= 2) return { level: 'Low', color: '#22c55e' };
    if (uv <= 5) return { level: 'Moderate', color: '#eab308' };
    if (uv <= 7) return { level: 'High', color: '#f97316' };
    if (uv <= 10) return { level: 'Very High', color: '#ef4444' };
    return { level: 'Extreme', color: '#a855f7' };
}

// Sunrise/Sunset
function formatTime(timestamp, timezoneOffset) {
    if (!timestamp) return '--:--';
    const date = new Date((timestamp + (timezoneOffset || 0)) * 1000);
    const utc = date.getTime() + (date.getTimezoneOffset() * 60000);
    const localDate = new Date(utc + (timezoneOffset || 0) * 1000);
    return localDate.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
    });
}

// Temperature Display Update
function updateTemperatureDisplay() {
    if (!currentWeatherData) return;
    
    const { main: { temp, temp_max, temp_min } } = currentWeatherData;
    tempTxt.textContent = convertTemp(temp);
    tempHigh.textContent = `H: ${convertTemp(temp_max)}`;
    tempLow.textContent = `L: ${convertTemp(temp_min)}`;
    
    // Update feels like
    if (feelsLike && currentWeatherData.main.feels_like !== undefined) {
        feelsLike.textContent = `Feels like ${convertTemp(currentWeatherData.main.feels_like)}°`;
    }
    
    // Update forecast/hourly temps using stored celsius data attributes
    document.querySelectorAll('.day-high, .day-low, .hour-temp').forEach(el => {
        const celsiusVal = el.dataset.celsius;
        if (celsiusVal !== undefined && celsiusVal !== '') {
            el.textContent = `${convertTemp(parseFloat(celsiusVal))}°`;
        }
    });
}

// Section Management
function showLoading() {
    hideAllSections();
    loadingSection.classList.add('active');
}

function showSearchCity() {
    hideAllSections();
    searchCitySection.classList.add('active');
}

function showNotFound() {
    hideAllSections();
    notFoundSection.classList.add('active');
}

function showWeatherContent() {
    hideAllSections();
    weatherContent.classList.add('active');
}

function hideAllSections() {
    loadingSection.classList.remove('active');
    searchCitySection.classList.remove('active');
    notFoundSection.classList.remove('active');
    weatherContent.classList.remove('active');
}

// API Functions
async function getFetchData(endPoint, queryString) {
    const unitsParam = endPoint === 'air_pollution' ? '' : '&units=metric';
    const apiUrl = `https://api.openweathermap.org/data/2.5/${endPoint}?${queryString}&appid=${apiKey}${unitsParam}`;
    
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
    } catch (e) {
        console.error('fetch error for', apiUrl, e);
        throw e;
    }
}

async function geocodeCity(cityQuery) {
    const encoded = encodeURIComponent(cityQuery.trim());
    const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encoded}&limit=1&appid=${apiKey}`;
    
    try {
        const response = await fetch(geoUrl);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const results = await response.json();
        if (!Array.isArray(results) || results.length === 0) return null;
        return results[0];
    } catch (e) {
        console.error('geocode error for', geoUrl, e);
        throw e;
    }
}

function getWeatherIcon(id) {
    if (id <= 232) return 'thunderstorm.svg';
    if (id <= 321) return 'drizzle.svg';
    if (id <= 532) return 'rain.svg';
    if (id <= 622) return 'snow.svg';
    if (id <= 721) return 'atmosphere.svg';
    if (id === 800) return 'clear.svg';
    else return 'clouds.svg';
}

function getConditionName(id) {
    if (id <= 232) return 'Thunderstorm';
    if (id <= 321) return 'Drizzle';
    if (id <= 532) return 'Rain';
    if (id <= 622) return 'Snow';
    if (id <= 721) return 'Haze';
    if (id === 800) return 'Clear';
    else return 'Cloudy';
}

function getFullDate() {
    const currentDate = new Date();
    return currentDate.toLocaleDateString('en-US', { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'long' 
    });
}

function getDayName(date) {
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();
    if (isToday) return 'Today';
    return date.toLocaleDateString('en-US', { weekday: 'short' });
}

// Main Weather Update
async function updateWeatherInfo(city) {
    currentCity = city;
    
    const location = await geocodeCity(city);
    if (!location || typeof location.lat !== 'number' || typeof location.lon !== 'number') {
        showNotFound();
        return;
    }
    
    let weatherData;
    try {
        weatherData = await getFetchData('weather', `lat=${location.lat}&lon=${location.lon}`);
    } catch (e) {
        console.error('error fetching weather data', e);
        showNotFound();
        return;
    }
    
    if (weatherData.cod !== 200) {
        console.warn('API returned non-200 code', weatherData);
        showNotFound();
        return;
    }
    
    currentWeatherData = weatherData;
    
    const {
        name,
        sys: { country: countryCode, sunrise, sunset },
        main: { temp, humidity, temp_max, temp_min, pressure },
        weather: [{ id, main }],
        wind: { speed },
        visibility,
        coord: { lat, lon },
        timezone
    } = weatherData;
    
    // Update theme and particles
    updateWeatherTheme(id);
    
    // Update current weather display
    const locationLabel = countryCode ? `${name}, ${countryCode}` : name;
    countryTxt.textContent = locationLabel;
    tempTxt.textContent = convertTemp(temp);
    conditionTxt.textContent = getConditionName(id);
    humidityValueTxt.textContent = humidity + '%';
    windValueTxt.textContent = Math.round(speed * 3.6);
    pressureValueTxt.textContent = pressure;
    
    // Wind compass
    if (weatherData.wind.deg) {
        updateWindCompass(weatherData.wind.deg);
    }
    
    // Feels like temperature (use API value if available, otherwise calculate)
    const feelsLikeTemp = weatherData.main.feels_like ?? calculateFeelsLike(temp, humidity, speed);
    if (feelsLike) {
        feelsLike.textContent = `Feels like ${convertTemp(feelsLikeTemp)}°`;
    }
    
    // Precipitation chance (from API if available, otherwise mock)
    const pop = weatherData.pop ?? (Math.floor(Math.random() * 40) + 10) / 100;
    if (precipChance) {
        precipChance.textContent = `💧 ${Math.round(pop * 100)}%`;
    }
    
    if (visibility) {
        visibilityValueTxt.textContent = Math.round(visibility / 1000);
    }
    
    if (temp_max && temp_min) {
        if (tempHigh) tempHigh.textContent = `H: ${convertTemp(temp_max)}`;
        if (tempLow) tempLow.textContent = `L: ${convertTemp(temp_min)}`;
    }
    
    // Sunrise/Sunset
    if (sunrise && sunset) {
        sunriseTime.textContent = formatTime(sunrise, timezone);
        sunsetTime.textContent = formatTime(sunset, timezone);
    }
    
    // UV Index & AQI - fetch from Air Pollution API
    try {
        const pollutionData = await getFetchData('air_pollution', `lat=${lat}&lon=${location.lon}`);
        if (pollutionData && pollutionData.list && pollutionData.list[0]) {
            const aqiData = pollutionData.list[0];
            // AQI from API (1-5 scale, map to 0-500 EPA scale)
            const apiAQI = aqiData.main.aqi;
            const aqiMap = { 1: 25, 2: 75, 3: 125, 4: 175, 5: 300 };
            updateAQI(aqiMap[apiAQI] || 50);
        }
    } catch (e) {
        console.warn('Could not fetch air pollution data:', e);
        updateAQI(50);
    }
    
    // UV Index - estimate from sun position and cloud cover (no free UV API available)
    const estimatedUV = estimateUV(id, sunrise, sunset, timezone);
    if (uvValue) uvValue.textContent = estimatedUV;
    if (uvFill) uvFill.style.width = `${(estimatedUV / 11) * 100}%`;
    const uvInfo = getUVLevel(estimatedUV);
    if (uvLevel) uvLevel.textContent = uvInfo.level;
    if (uvIndicator) uvIndicator.style.color = uvInfo.color;
    
    // Check for severe weather alerts
    if (id >= 200 && id < 300) {
        showWeatherAlert('Thunderstorm warning in effect', 'severe');
    } else if (id >= 500 && id < 600 && speed > 10) {
        showWeatherAlert('Heavy rain and strong winds expected', 'warning');
    }
    
    currentDateTxt.textContent = getFullDate();
    weatherSummaryImg.src = `assets/weather/${getWeatherIcon(id)}`;
    
    // Fetch forecast data once and reuse for chart, hourly, and daily
    const forecastData = await getFetchData('forecast', `lat=${lat}&lon=${location.lon}`);
    if (forecastData && forecastData.list) {
        drawTempChart(forecastData.list.slice(0, 8));
        updateHourlyForecast(forecastData.list);
        updateForecastInfo(forecastData.list);
    }
    showWeatherContent();
    
    // Update add favorite button state
    if (favorites.includes(name)) {
        addFavoriteBtn.innerHTML = '<span class="material-symbols-rounded">check</span> In Favorites';
        addFavoriteBtn.disabled = true;
    } else {
        addFavoriteBtn.innerHTML = '<span class="material-symbols-rounded">add</span> Add Current City';
        addFavoriteBtn.disabled = false;
    }
}

function updateHourlyForecast(forecastListData) {
    try {
        const hourlyData = forecastListData.slice(0, 8);
        
        hourlyItemsContainer.innerHTML = '';
        
        hourlyData.forEach((item, index) => {
            const date = new Date(item.dt * 1000);
            const hour = date.getHours();
            const formattedHour = index === 0 ? 'Now' : 
                hour === 0 ? '12 AM' : hour <= 12 ? hour + (hour === 12 ? ' PM' : ' AM') : (hour - 12) + ' PM';
            
            const temp = convertTemp(item.main.temp);
            const icon = getWeatherIcon(item.weather[0].id);
            const condition = getConditionName(item.weather[0].id);
            
            const hourlyItem = document.createElement('div');
            hourlyItem.className = 'hourly-item';
            hourlyItem.innerHTML = `
                <span class="hour-time">${formattedHour}</span>
                <img src="assets/weather/${icon}" class="hour-icon" alt="${condition}">
                <span class="hour-temp" data-celsius="${item.main.temp}">${temp}°</span>
            `;
            hourlyItemsContainer.appendChild(hourlyItem);
        });
    } catch (e) {
        console.error('error fetching hourly forecast', e);
    }
}

function updateForecastInfo(forecastListData) {
    try {
        const dailyForecasts = {};
        forecastListData.forEach(item => {
            const date = new Date(item.dt * 1000);
            const dateStr = date.toDateString();
            const hour = date.getHours();
            
            if (!dailyForecasts[dateStr] || Math.abs(hour - 12) < Math.abs(new Date(dailyForecasts[dateStr].dt * 1000).getHours() - 12)) {
                dailyForecasts[dateStr] = item;
            }
        });
        
        const dailyArray = Object.values(dailyForecasts).slice(0, 7);
        
        let globalMin = Infinity;
        let globalMax = -Infinity;
        dailyArray.forEach(day => {
            const min = day.main.temp_min;
            const max = day.main.temp_max;
            if (min < globalMin) globalMin = min;
            if (max > globalMax) globalMax = max;
        });
        
        forecastList.innerHTML = '';
        
        dailyArray.forEach((day, index) => {
            const date = new Date(day.dt * 1000);
            const dayName = index === 0 ? 'Today' : getDayName(date);
            const icon = getWeatherIcon(day.weather[0].id);
            const condition = getConditionName(day.weather[0].id);
            const high = convertTemp(day.main.temp_max);
            const low = convertTemp(day.main.temp_min);
            
            const range = globalMax - globalMin || 1;
            const barStart = ((day.main.temp_min - globalMin) / range) * 100;
            const barWidth = ((day.main.temp_max - day.main.temp_min) / range) * 100;
            
            const forecastDay = document.createElement('div');
            forecastDay.className = 'forecast-day';
            forecastDay.innerHTML = `
                <span class="day-name">${dayName}</span>
                <div class="day-condition">
                    <img src="assets/weather/${icon}" class="day-icon" alt="${condition}">
                    <span class="condition-name">${condition}</span>
                </div>
                <div class="day-temps">
                    <span class="day-low" data-celsius="${day.main.temp_min}">${low}°</span>
                    <div class="temp-bar">
                        <div class="temp-fill" style="left: ${barStart}%; width: ${Math.max(barWidth, 10)}%"></div>
                    </div>
                    <span class="day-high" data-celsius="${day.main.temp_max}">${high}°</span>
                </div>
            `;
            forecastList.appendChild(forecastDay);
        });
    } catch (e) {
        console.error('error fetching forecast data', e);
    }
}

// Initialize app
init();

// ========== NEW FEATURES ==========

// Theme Toggle
function loadTheme() {
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        themeToggle.querySelector('.material-symbols-rounded').textContent = 'light_mode';
    }
}

function toggleTheme() {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('weatherPro_darkMode', isDarkMode);
    themeToggle.querySelector('.material-symbols-rounded').textContent = isDarkMode ? 'light_mode' : 'dark_mode';
}

// Share Weather
async function shareWeather() {
    if (!currentCity || !currentWeatherData) return;
    
    const shareData = {
        title: `Weather in ${currentCity}`,
        text: `Current weather in ${currentCity}: ${convertTemp(currentWeatherData.main.temp)}°${isCelsius ? 'C' : 'F'}, ${getConditionName(currentWeatherData.weather[0].id)}`,
        url: window.location.href
    };
    
    try {
        if (navigator.share) {
            await navigator.share(shareData);
        } else {
            // Fallback - copy to clipboard
            await navigator.clipboard.writeText(`${shareData.text} - ${shareData.url}`);
            showNotification('Weather info copied to clipboard!');
        }
    } catch (err) {
        // Share cancelled or clipboard unavailable
    }
}

// Network Status
function setupNetworkListener() {
    window.addEventListener('online', () => {
        offlineIndicator.classList.remove('active');
        showNotification('Back online');
    });
    
    window.addEventListener('offline', () => {
        offlineIndicator.classList.add('active');
        showNotification('You are offline - using cached data');
    });
    
    if (!navigator.onLine) {
        offlineIndicator.classList.add('active');
    }
}

// Weather Alerts
function showWeatherAlert(message, type = 'warning') {
    weatherAlerts.innerHTML = `
        <span class="material-symbols-rounded">${type === 'severe' ? 'warning' : 'info'}</span>
        <span>${escapeHtml(message)}</span>
    `;
    weatherAlerts.classList.add('active');
    
    setTimeout(() => {
        weatherAlerts.classList.remove('active');
    }, 8000);
}

// Notification Toast
function showNotification(message) {
    const messageKey = message.toLowerCase().trim();
    if (recentNotifications.has(messageKey)) return; // Skip duplicates
    recentNotifications.add(messageKey);
    
    // Remove from set after 3 seconds to allow same message again later
    setTimeout(() => recentNotifications.delete(messageKey), 3000);
    
    const notification = document.createElement('div');
    notification.className = 'notification-toast';
    notification.innerHTML = `
        <span class="material-symbols-rounded">info</span>
        <span>${escapeHtml(message)}</span>
    `;
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--card-bg);
        backdrop-filter: blur(10px);
        border: 1px solid var(--glass-border);
        border-radius: 12px;
        padding: 12px 24px;
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 1000;
        animation: slideUp 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Draw Temperature Chart
function drawTempChart(hourlyData) {
    if (!tempChart) return;
    
    const ctx = tempChart.getContext('2d');
    const width = tempChart.width;
    const height = tempChart.height;
    const padding = { top: 25, right: 15, bottom: 10, left: 15 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    if (!hourlyData || hourlyData.length === 0) return;
    
    // Get temps and update min/max indicators
    const temps = hourlyData.map(item => item.main.temp);
    const actualMin = Math.min(...temps);
    const actualMax = Math.max(...temps);
    const minTemp = actualMin - 2;
    const maxTemp = actualMax + 2;
    const range = maxTemp - minTemp || 1;
    
    // Update min/max display
    if (chartMaxTemp) chartMaxTemp.textContent = convertTemp(actualMax);
    if (chartMinTemp) chartMinTemp.textContent = convertTemp(actualMin);
    
    // Draw grid lines
    const gridColor = isDarkMode ? 'rgba(148, 163, 184, 0.1)' : 'rgba(0, 60, 100, 0.08)';
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    
    // Horizontal grid lines
    for (let i = 0; i <= 4; i++) {
        const y = padding.top + (chartHeight / 4) * i;
        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(width - padding.right, y);
        ctx.stroke();
    }
    
    // Vertical grid lines
    for (let i = 0; i < temps.length; i++) {
        const x = padding.left + (i / (temps.length - 1)) * chartWidth;
        ctx.beginPath();
        ctx.moveTo(x, padding.top);
        ctx.lineTo(x, height - padding.bottom);
        ctx.stroke();
    }
    
    // Calculate points with padding
    const points = temps.map((temp, index) => ({
        x: padding.left + (index / (temps.length - 1)) * chartWidth,
        y: padding.top + chartHeight - ((temp - minTemp) / range) * chartHeight
    }));
    
    // Draw gradient fill area
    const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
    gradient.addColorStop(0, isDarkMode ? 'rgba(14, 165, 233, 0.4)' : 'rgba(14, 165, 233, 0.25)');
    gradient.addColorStop(0.5, isDarkMode ? 'rgba(14, 165, 233, 0.15)' : 'rgba(14, 165, 233, 0.1)');
    gradient.addColorStop(1, 'rgba(14, 165, 233, 0.0)');
    
    ctx.beginPath();
    ctx.moveTo(points[0].x, height - padding.bottom);
    
    // Smooth curve using bezier
    for (let i = 0; i < points.length - 1; i++) {
        const curr = points[i];
        const next = points[i + 1];
        const cpX = (curr.x + next.x) / 2;
        
        if (i === 0) {
            ctx.lineTo(curr.x, curr.y);
        }
        ctx.bezierCurveTo(cpX, curr.y, cpX, next.y, next.x, next.y);
    }
    
    ctx.lineTo(points[points.length - 1].x, height - padding.bottom);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Draw main line with glow effect
    ctx.save();
    ctx.shadowColor = isDarkMode ? 'rgba(14, 165, 233, 0.5)' : 'rgba(14, 165, 233, 0.3)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    
    ctx.beginPath();
    for (let i = 0; i < points.length - 1; i++) {
        const curr = points[i];
        const next = points[i + 1];
        const cpX = (curr.x + next.x) / 2;
        
        if (i === 0) {
            ctx.moveTo(curr.x, curr.y);
        }
        ctx.bezierCurveTo(cpX, curr.y, cpX, next.y, next.x, next.y);
    }
    
    ctx.strokeStyle = '#0ea5e9';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
    
    // Draw points with enhanced styling
    points.forEach((point, index) => {
        const isHigh = temps[index] === actualMax;
        const isLow = temps[index] === actualMin;
        const isSpecial = isHigh || isLow;
        
        // Outer glow
        ctx.beginPath();
        ctx.arc(point.x, point.y, isSpecial ? 8 : 6, 0, Math.PI * 2);
        ctx.fillStyle = isDarkMode ? 'rgba(14, 165, 233, 0.2)' : 'rgba(14, 165, 233, 0.15)';
        ctx.fill();
        
        // Main point
        ctx.beginPath();
        ctx.arc(point.x, point.y, isSpecial ? 5 : 4, 0, Math.PI * 2);
        ctx.fillStyle = isHigh ? '#f97316' : isLow ? '#0ea5e9' : '#0ea5e9';
        ctx.fill();
        
        // White border
        ctx.strokeStyle = isDarkMode ? '#1e293b' : '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Draw labels for special points (min/max) and every other point
        if (isSpecial || index % 2 === 0) {
            ctx.fillStyle = isDarkMode ? '#f1f5f9' : '#1e293b';
            ctx.font = isSpecial ? 'bold 12px Inter' : '500 11px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(convertTemp(temps[index]) + '°', point.x, point.y - (isSpecial ? 15 : 12));
        }
    });
    
    // Draw min/max labels on the sides
    const minIndex = temps.indexOf(actualMin);
    const maxIndex = temps.indexOf(actualMax);
    
    // Max label (left side)
    ctx.fillStyle = '#f97316';
    ctx.font = 'bold 11px Inter';
    ctx.textAlign = 'right';
    ctx.fillText('MAX', padding.left - 5, points[maxIndex].y + 4);
    
    // Min label (left side)
    ctx.fillStyle = '#0ea5e9';
    ctx.fillText('MIN', padding.left - 5, points[minIndex].y + 4);
}

// AQI Functions
function getAQILevel(aqi) {
    if (aqi <= 50) return { label: 'Good', class: 'good', color: '#22c55e' };
    if (aqi <= 100) return { label: 'Moderate', class: 'moderate', color: '#eab308' };
    if (aqi <= 150) return { label: 'Unhealthy for Sensitive', class: 'unhealthy-sensitive', color: '#f97316' };
    if (aqi <= 200) return { label: 'Unhealthy', class: 'unhealthy', color: '#ef4444' };
    if (aqi <= 300) return { label: 'Very Unhealthy', class: 'very-unhealthy', color: '#a855f7' };
    return { label: 'Hazardous', class: 'hazardous', color: '#7f1d1d' };
}

function updateAQI(aqi) {
    if (!aqiValue || !aqiBadge) return;
    
    aqiValue.textContent = aqi;
    const level = getAQILevel(aqi);
    aqiBadge.textContent = level.label;
    aqiBadge.className = 'aqi-badge ' + level.class;
}

// Wind Compass
function updateWindCompass(degrees) {
    if (!windCompass) return;
    
    const compassIcon = windCompass.querySelector('.material-symbols-rounded');
    if (compassIcon) {
        compassIcon.style.transform = `rotate(${degrees}deg)`;
    }
}

// Feels Like Calculation
function calculateFeelsLike(temp, humidity, windSpeed) {
    // Simplified heat index calculation
    let feelsLike = temp;
    
    if (temp >= 27 && humidity > 40) {
        // Heat index
        const hi = -8.784695 + 1.61139411 * temp + 2.338549 * humidity - 0.14611605 * temp * humidity
            - 0.012308094 * temp * temp - 0.016424828 * humidity * humidity
            + 0.002211732 * temp * temp * humidity + 0.00072546 * temp * humidity * humidity
            - 0.000003582 * temp * temp * humidity * humidity;
        feelsLike = hi;
    } else if (temp <= 10 && windSpeed > 4.8) {
        // Wind chill
        const wc = 13.12 + 0.6215 * temp - 11.37 * Math.pow(windSpeed, 0.16)
            + 0.3965 * temp * Math.pow(windSpeed, 0.16);
        feelsLike = wc;
    }
    
    return Math.round(feelsLike);
}

// Export Weather Data
function exportWeatherData() {
    if (!currentCity || !currentWeatherData) {
        showNotification('No weather data to export');
        return;
    }
    
    const safeCityName = currentCity.replace(/[^a-zA-Z0-9\s\-_]/g, '').trim().replace(/\s+/g, '_');
    const data = {
        city: currentCity,
        date: new Date().toLocaleString(),
        temperature: convertTemp(currentWeatherData.main.temp) + (isCelsius ? '°C' : '°F'),
        feelsLike: convertTemp(currentWeatherData.main.feels_like) + (isCelsius ? '°C' : '°F'),
        condition: getConditionName(currentWeatherData.weather[0].id),
        humidity: currentWeatherData.main.humidity + '%',
        windSpeed: Math.round(currentWeatherData.wind.speed * 3.6) + ' km/h',
        pressure: currentWeatherData.main.pressure + ' hPa',
        visibility: Math.round(currentWeatherData.visibility / 1000) + ' km',
        sunrise: new Date(currentWeatherData.sys.sunrise * 1000).toLocaleTimeString(),
        sunset: new Date(currentWeatherData.sys.sunset * 1000).toLocaleTimeString()
    };
    
    const jsonData = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `weather_${safeCityName}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('Weather data exported!');
}

// Add event listeners for new features
if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
}

if (shareBtn) {
    shareBtn.addEventListener('click', shareWeather);
}

// Service Worker Registration
function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then((reg) => {
                console.log('Service Worker registered:', reg.scope);
            })
            .catch((err) => {
                console.warn('Service Worker registration failed:', err);
            });
    }
}

// Settings Modal
const settingsBtn = document.getElementById('settingsBtn');
const settingsOverlay = document.getElementById('settingsOverlay');
const settingsClose = document.getElementById('settingsClose');
const apiKeyInput = document.getElementById('apiKeyInput');
const apiKeySave = document.getElementById('apiKeySave');
const clearCacheBtn = document.getElementById('clearCacheBtn');
const resetAppBtn = document.getElementById('resetAppBtn');

function openSettings() {
    apiKeyInput.value = localStorage.getItem('weatherPro_apiKey') || '';
    settingsOverlay.classList.add('active');
}

function closeSettings() {
    settingsOverlay.classList.remove('active');
}

if (settingsBtn) {
    settingsBtn.addEventListener('click', openSettings);
}

if (settingsClose) {
    settingsClose.addEventListener('click', closeSettings);
}

if (settingsOverlay) {
    settingsOverlay.addEventListener('click', (e) => {
        if (e.target === settingsOverlay) closeSettings();
    });
}

if (apiKeySave) {
    apiKeySave.addEventListener('click', () => {
        const key = apiKeyInput.value.trim();
        if (key) {
            localStorage.setItem('weatherPro_apiKey', key);
            apiKey = key;
            showNotification('API key saved successfully!');
            closeSettings();
        } else {
            showNotification('Please enter a valid API key');
        }
    });
}

if (clearCacheBtn) {
    clearCacheBtn.addEventListener('click', () => {
        if ('caches' in window) {
            caches.keys().then((names) => {
                names.forEach((name) => caches.delete(name));
            });
        }
        showNotification('Cache cleared!');
    });
}

if (resetAppBtn) {
    resetAppBtn.addEventListener('click', () => {
        localStorage.removeItem('weatherPro_favorites');
        localStorage.removeItem('weatherPro_recent');
        localStorage.removeItem('weatherPro_darkMode');
        localStorage.removeItem('weatherPro_apiKey');
        showNotification('App data reset! Reloading...');
        setTimeout(() => location.reload(), 1500);
    });
}

// API key validation before search
function checkApiKey() {
    if (!apiKey || apiKey === '') {
        openSettings();
        showNotification('Please configure your API key in Settings');
        return false;
    }
    return true;
}

