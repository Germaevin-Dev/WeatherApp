// Unit Tests for Weather Pro
// Run with: node tests.js

const assert = require('assert');

// Mock utility functions
function escapeHtml(str) {
    const div = { textContent: '' };
    div.textContent = str;
    return div.textContent;
}

function convertTemp(celsius) {
    return Math.round(celsius);
}

function getWeatherIcon(id) {
    if (id <= 232) return 'thunderstorm.svg';
    if (id <= 321) return 'drizzle.svg';
    if (id <= 532) return 'rain.svg';
    if (id <= 622) return 'snow.svg';
    if (id <= 721) return 'atmosphere.svg';
    if (id === 800) return 'clear.svg';
    return 'clouds.svg';
}

function getConditionName(id) {
    if (id <= 232) return 'Thunderstorm';
    if (id <= 321) return 'Drizzle';
    if (id <= 532) return 'Rain';
    if (id <= 622) return 'Snow';
    if (id <= 721) return 'Haze';
    if (id === 800) return 'Clear';
    return 'Cloudy';
}

function getUVLevel(uv) {
    if (uv <= 2) return { level: 'Low', color: '#22c55e' };
    if (uv <= 5) return { level: 'Moderate', color: '#eab308' };
    if (uv <= 7) return { level: 'High', color: '#f97316' };
    if (uv <= 10) return { level: 'Very High', color: '#ef4444' };
    return { level: 'Extreme', color: '#a855f7' };
}

function getAQILevel(aqi) {
    if (aqi <= 50) return { label: 'Good', class: 'good', color: '#22c55e' };
    if (aqi <= 100) return { label: 'Moderate', class: 'moderate', color: '#eab308' };
    if (aqi <= 150) return { label: 'Unhealthy for Sensitive', class: 'unhealthy-sensitive', color: '#f97316' };
    if (aqi <= 200) return { label: 'Unhealthy', class: 'unhealthy', color: '#ef4444' };
    if (aqi <= 300) return { label: 'Very Unhealthy', class: 'very-unhealthy', color: '#a855f7' };
    return { label: 'Hazardous', class: 'hazardous', color: '#7f1d1d' };
}

// Tests
console.log('Running Weather Pro Unit Tests...\n');

// Test escapeHtml
assert.strictEqual(escapeHtml('<script>alert("xss")</script>'), '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;', 'escapeHtml should escape HTML');
assert.strictEqual(escapeHtml('normal text'), 'normal text', 'escapeHtml should leave normal text unchanged');
console.log('✓ escapeHtml tests passed');

// Test convertTemp (Celsius mode)
assert.strictEqual(convertTemp(25), 25, 'convertTemp should round celsius');
assert.strictEqual(convertTemp(25.6), 26, 'convertTemp should round up');
assert.strictEqual(convertTemp(25.4), 25, 'convertTemp should round down');
console.log('✓ convertTemp tests passed');

// Test getWeatherIcon
assert.strictEqual(getWeatherIcon(200), 'thunderstorm.svg', 'Should return thunderstorm for ID 200');
assert.strictEqual(getWeatherIcon(300), 'drizzle.svg', 'Should return drizzle for ID 300');
assert.strictEqual(getWeatherIcon(500), 'rain.svg', 'Should return rain for ID 500');
assert.strictEqual(getWeatherIcon(600), 'snow.svg', 'Should return snow for ID 600');
assert.strictEqual(getWeatherIcon(700), 'atmosphere.svg', 'Should return atmosphere for ID 700');
assert.strictEqual(getWeatherIcon(800), 'clear.svg', 'Should return clear for ID 800');
assert.strictEqual(getWeatherIcon(801), 'clouds.svg', 'Should return clouds for ID 801');
console.log('✓ getWeatherIcon tests passed');

// Test getConditionName
assert.strictEqual(getConditionName(200), 'Thunderstorm', 'Should return Thunderstorm for ID 200');
assert.strictEqual(getConditionName(800), 'Clear', 'Should return Clear for ID 800');
assert.strictEqual(getConditionName(801), 'Cloudy', 'Should return Cloudy for ID 801');
console.log('✓ getConditionName tests passed');

// Test getUVLevel
assert.strictEqual(getUVLevel(1).level, 'Low', 'UV 1 should be Low');
assert.strictEqual(getUVLevel(4).level, 'Moderate', 'UV 4 should be Moderate');
assert.strictEqual(getUVLevel(6).level, 'High', 'UV 6 should be High');
assert.strictEqual(getUVLevel(9).level, 'Very High', 'UV 9 should be Very High');
assert.strictEqual(getUVLevel(11).level, 'Extreme', 'UV 11 should be Extreme');
console.log('✓ getUVLevel tests passed');

// Test getAQILevel
assert.strictEqual(getAQILevel(25).label, 'Good', 'AQI 25 should be Good');
assert.strictEqual(getAQILevel(75).label, 'Moderate', 'AQI 75 should be Moderate');
assert.strictEqual(getAQILevel(125).label, 'Unhealthy for Sensitive', 'AQI 125 should be Unhealthy for Sensitive');
assert.strictEqual(getAQILevel(175).label, 'Unhealthy', 'AQI 175 should be Unhealthy');
assert.strictEqual(getAQILevel(250).label, 'Very Unhealthy', 'AQI 250 should be Very Unhealthy');
assert.strictEqual(getAQILevel(400).label, 'Hazardous', 'AQI 400 should be Hazardous');
console.log('✓ getAQILevel tests passed');

console.log('\n✅ All tests passed!');
