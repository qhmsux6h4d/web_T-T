import {StrictMode, useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {getCurrentWeather} from './weather.js';
import './styles.css';

const DEFAULT_CITY = 'Москва';

function App() {
  const [cityInput, setCityInput] = useState(DEFAULT_CITY);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function loadWeather(city) {
    setLoading(true);
    setError('');

    try {
      const result = await getCurrentWeather(city);
      setWeather(result);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Не удалось загрузить погоду.',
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
        <button
          data-testid="weather-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? 'Загрузка...' : 'Найти'}
        </button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p>Загрузка погоды...</p>}

      {weather && (
        <section className="weather" data-testid="weather-current">
          <h2>{weather.city}, {weather.country}</h2>
          <p className="description">{weather.description}</p>
          <p className="temperature">{weather.temperature} °C</p>

          <div className="details">
            <p>Ощущается как: {weather.apparentTemperature} °C</p>
            <p>Влажность: {weather.humidity}%</p>
            <p>Скорость ветра: {weather.windSpeed} м/с</p>
          </div>
        </section>
      )}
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
