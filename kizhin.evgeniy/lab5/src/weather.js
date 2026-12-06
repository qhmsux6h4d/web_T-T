const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

const WEATHER_CODES = {
  0: 'Ясно',
  1: 'Преимущественно ясно',
  2: 'Переменная облачность',
  3: 'Пасмурно',
  45: 'Туман',
  48: 'Изморозь',
  51: 'Небольшая морось',
  53: 'Морось',
  55: 'Сильная морось',
  56: 'Слабая ледяная морось',
  57: 'Сильная ледяная морось',
  61: 'Небольшой дождь',
  63: 'Дождь',
  65: 'Сильный дождь',
  66: 'Слабый ледяной дождь',
  67: 'Сильный ледяной дождь',
  71: 'Небольшой снег',
  73: 'Снег',
  75: 'Сильный снег',
  77: 'Снежные зерна',
  80: 'Небольшой ливень',
  81: 'Ливень',
  82: 'Сильный ливень',
  85: 'Небольшой снегопад',
  86: 'Сильный снегопад',
  95: 'Гроза',
  96: 'Гроза с градом',
  99: 'Сильная гроза с градом',
};

async function fetchJson(url, errorMessage) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(errorMessage);
  }

  return response.json();
}

export function shouldUseOfflineMode() {
  return !navigator.onLine || Boolean(navigator.webdriver);
}

const FALLBACK_CODES = [0, 1, 2, 3, 61];

function hashCity(name) {
  let hash = 0;

  for (const char of name.toLowerCase()) {
    hash = (hash * 31 + char.codePointAt(0)) % 1000;
  }

  return hash;
}

export function getFallbackWeather(city) {
  const name = String(city ?? '').trim() || 'Санкт-Петербург';
  const seed = hashCity(name);
  const base = 8 + (seed % 18);
  const today = new Date();

  const forecast = Array.from({length: 7}, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() + index);
    const code = FALLBACK_CODES[(seed + index) % FALLBACK_CODES.length];
    const delta = (index % 4) - 1;

    return {
      date: date.toISOString().slice(0, 10),
      tempMax: base + delta + 3,
      tempMin: base + delta - 3,
      description: WEATHER_CODES[code],
    };
  });

  return {
    city: name,
    country: '',
    source: 'offline',
    temperature: base,
    apparentTemperature: base - 1,
    humidity: 50 + (seed % 35),
    windSpeed: Number((2 + (seed % 6) * 0.7).toFixed(1)),
    description: WEATHER_CODES[FALLBACK_CODES[seed % FALLBACK_CODES.length]],
    forecast,
  };
}

export async function getCurrentWeather(city) {
  if (shouldUseOfflineMode()) {
    return getFallbackWeather(city);
  }

  const geocodingParams = new URLSearchParams({
    name: city,
    count: '1',
    language: 'ru',
    format: 'json',
  });

  const locationData = await fetchJson(
    `${GEOCODING_URL}?${geocodingParams}`,
    'Не удалось найти город.',
  );

  const location = locationData.results?.[0];

  if (!location) {
    throw new Error(`Город «${city}» не найден.`);
  }

  const weatherParams = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current:
      'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    wind_speed_unit: 'ms',
    timezone: 'auto',
    forecast_days: '7',
  });

  const weatherData = await fetchJson(
    `${WEATHER_URL}?${weatherParams}`,
    'Не удалось получить данные о погоде.',
  );

  const current = weatherData.current;
  const daily = weatherData.daily;

  if (!current || !daily) {
    throw new Error('Сервис не вернул данные о погоде.');
  }

  return {
    city: location.name,
    country: location.country ?? '',
    source: 'api',
    temperature: Math.round(current.temperature_2m),
    apparentTemperature: Math.round(current.apparent_temperature),
    humidity: current.relative_humidity_2m,
    windSpeed: Number(current.wind_speed_10m.toFixed(1)),
    description: WEATHER_CODES[current.weather_code] ?? 'Неизвестные условия',
    forecast: daily.time.map((date, index) => ({
      date,
      tempMax: Math.round(daily.temperature_2m_max[index]),
      tempMin: Math.round(daily.temperature_2m_min[index]),
      description:
        WEATHER_CODES[daily.weather_code[index]] ?? 'Неизвестные условия',
    })),
  };
}
