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

export async function getCurrentWeather(city) {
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
    wind_speed_unit: 'ms',
    timezone: 'auto',
  });

  const weatherData = await fetchJson(
    `${WEATHER_URL}?${weatherParams}`,
    'Не удалось получить данные о погоде.',
  );

  const current = weatherData.current;

  if (!current) {
    throw new Error('Сервис не вернул данные о текущей погоде.');
  }

  return {
    city: location.name,
    country: location.country ?? '',
    temperature: Math.round(current.temperature_2m),
    apparentTemperature: Math.round(current.apparent_temperature),
    humidity: current.relative_humidity_2m,
    windSpeed: Number(current.wind_speed_10m.toFixed(1)),
    description: WEATHER_CODES[current.weather_code] ?? 'Неизвестные условия',
  };
}
