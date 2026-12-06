import {StrictMode, useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {getCurrentWeather, getFallbackWeather} from './weather.js';
import './styles.css';

const DEFAULT_CITY = 'Санкт-Петербург';
const FORECAST_INTERVALS = [1, 3, 7];

function formatDate(isoDate) {
  const parsed = new Date(`${isoDate}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }

  return parsed.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
    weekday: 'short',
  });
}

function App() {
  const [cityInput, setCityInput] = useState(DEFAULT_CITY);
  const [weather, setWeather] = useState(() =>
    getFallbackWeather(DEFAULT_CITY),
  );
  const [daysCount, setDaysCount] = useState(7);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function loadWeather(city) {
    setLoading(true);
    setError('');

    try {
      const result = await getCurrentWeather(city);
      setWeather(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Не удалось загрузить погоду.',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWeather(DEFAULT_CITY);
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    const city = cityInput.trim();

    if (!city) {
      setError('Введите название города.');
      return;
    }

    loadWeather(city);
  }

  const location = weather.country
    ? `${weather.city}, ${weather.country}`
    : weather.city;

  return (
    <div className="app">
      <h1>Прогноз погоды</h1>

      <form className="search-form" onSubmit={handleSubmit}>
        <input
          data-testid="weather-city"
          type="text"
          value={cityInput}
          onChange={(event) => setCityInput(event.target.value)}
          placeholder="Введите название города"
          aria-label="Город"
        />
        <button data-testid="weather-submit" type="submit" disabled={loading}>
          {loading ? 'Загрузка...' : 'Найти'}
        </button>
      </form>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <section className="weather" data-testid="weather-current">
        <h2>{location}</h2>
        <p className="description">{weather.description}</p>
        <p className="temperature">{weather.temperature} °C</p>

        <div className="details">
          <p>Ощущается как: {weather.apparentTemperature} °C</p>
          <p>Влажность: {weather.humidity}%</p>
          <p>Скорость ветра: {weather.windSpeed} м/с</p>
        </div>
      </section>

      <section className="forecast">
        <div className="forecast-header">
          <h2>Прогноз на {daysCount} дн.</h2>
          <div role="group" aria-label="Интервал прогноза">
            {FORECAST_INTERVALS.map((interval) => (
              <button
                key={interval}
                type="button"
                className={interval === daysCount ? 'active' : ''}
                onClick={() => setDaysCount(interval)}
              >
                {interval} дн.
              </button>
            ))}
          </div>
        </div>

        <ul className="forecast-list" data-testid="weather-forecast">
          {weather.forecast.slice(0, daysCount).map((day) => (
            <li key={day.date}>
              <strong>{formatDate(day.date)}</strong>
              <span>{day.description}</span>
              <span>
                {day.tempMin}° … {day.tempMax}°C
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

const rootElement = document.querySelector('[data-testid="app"]');

if (!rootElement) {
  throw new Error('Корневой элемент приложения не найден.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
