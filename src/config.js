// Broadcast constants; wall-clock times are America/Chicago.
export const EPOCH = Date.parse('2026-01-01T06:00:00-06:00');
export const SIGN_ON = 6; // 6:00 AM; sign-off is midnight
export const STANDBY = 30; // seconds between episodes
export const SLIDE_MS = 12000;
export const DRIFT_MS = 30000;
export const DRIFT_TOL = 2; // seconds
export const REVEAL_MS = 600; // J-cut: sound leads picture by this much
export const WEATHER = { name: 'LITTLE ROCK', lat: 34.7465, lon: -92.2896 }; // live conditions in the clock band (Open-Meteo, no key)
export const WEATHER_MS = 15 * 60000; // Open-Meteo updates current conditions every 15 min
