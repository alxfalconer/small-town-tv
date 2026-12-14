import { WEATHER, WEATHER_MS } from './config.js';

// Live conditions from Open-Meteo, refreshed every 15 min; keeps the last good line on failure.
const API = `https://api.open-meteo.com/v1/forecast?latitude=${WEATHER.lat}&longitude=${WEATHER.lon}&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m&temperature_unit=fahrenheit&wind_speed_unit=mph`;
const SKY = [[0, 'CLEAR'], [2, 'PARTLY CLOUDY'], [3, 'OVERCAST'], [48, 'FOG'], [57, 'DRIZZLE'], [67, 'RAIN'], [77, 'SNOW'], [82, 'SHOWERS'], [86, 'SNOW SHOWERS'], [99, 'THUNDERSTORMS']];
const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
let line = '';

async function update() {
  try {
    const c = (await (await fetch(API)).json()).current;
    const wind = Math.round(c.wind_speed_10m);
    line = `${WEATHER.name} ${Math.round(c.temperature_2m)}°F, ${SKY.find(([max]) => c.weather_code <= max)[1]}, ${wind ? `WIND ${COMPASS[Math.round(c.wind_direction_10m / 45) % 8]} ${wind} MPH` : 'CALM'}`;
  } catch {}
}
update();
setInterval(update, WEATHER_MS);
export const weather = () => line;
