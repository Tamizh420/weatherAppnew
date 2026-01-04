import React, { useState, useEffect } from "react";
import axios from "axios";
import "./User.css"; // We'll create this CSS file

function WeatherApp() {
  const [city, setCity] = useState("New York");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [unit, setUnit] = useState("metric"); // metric for Celsius, imperial for Fahrenheit
  const [recentCities, setRecentCities] = useState([]);

  const API_KEY = "5d05f6d948a2bb69a317aa44eb47eba9";

  const fetchWeather = async (cityName = city) => {
    if (!cityName.trim()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=${unit}`
      );
      
      const data = response.data;
      const formattedData = {
        ...data,
        main: {
          ...data.main,
          temp_c: Math.round(data.main.temp),
          feels_like: Math.round(data.main.feels_like),
        },
        weather: data.weather[0],
      };
      
      setWeather(formattedData);
      addToRecentCities(cityName);
      
    } catch (err) {
      setError("City not found. Please try again.");
      console.error("Error fetching weather:", err);
    } finally {
      setLoading(false);
    }
  };

  const addToRecentCities = (cityName) => {
    setRecentCities(prev => {
      const filtered = prev.filter(city => city.toLowerCase() !== cityName.toLowerCase());
      return [cityName, ...filtered].slice(0, 5); // Keep only last 5 cities
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchWeather();
  };

  const toggleUnit = () => {
    setUnit(prev => prev === "metric" ? "imperial" : "metric");
  };

  const getBackgroundClass = () => {
    if (!weather) return "clear-day";
    
    const condition = weather.weather.main.toLowerCase();
    const hour = new Date(weather.dt * 1000).getHours();
    const isDay = hour > 6 && hour < 18;
    
    if (condition.includes("clear")) {
      return isDay ? "clear-day" : "clear-night";
    } else if (condition.includes("cloud")) {
      return isDay ? "cloudy-day" : "cloudy-night";
    } else if (condition.includes("rain")) {
      return "rainy";
    } else if (condition.includes("snow")) {
      return "snowy";
    } else if (condition.includes("thunderstorm")) {
      return "stormy";
    } else if (condition.includes("mist") || condition.includes("fog")) {
      return "misty";
    }
    return "clear-day";
  };

  const getWeatherIcon = (condition) => {
    switch (condition) {
      case "Clear":
        return "☀️";
      case "Clouds":
        return "☁️";
      case "Rain":
      case "Drizzle":
        return "🌧️";
      case "Thunderstorm":
        return "⛈️";
      case "Snow":
        return "❄️";
      case "Mist":
      case "Fog":
      case "Haze":
        return "🌫️";
      default:
        return "🌤️";
    }
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  useEffect(() => {
    fetchWeather("New York");
  }, []);

  useEffect(() => {
    if (weather) {
      fetchWeather(weather.name);
    }
  }, [unit]);

  if (loading && !weather) {
    return (
      <div className="weather-app loading">
        <div className="loader"></div>
        <p>Loading weather data...</p>
      </div>
    );
  }

  return (
    <div className={`weather-app ${getBackgroundClass()}`}>
      <div className="weather-container">
        {/* Header */}
        <header className="weather-header">
          <h1>🌤️ Weather Forecast</h1>
          <button onClick={toggleUnit} className="unit-toggle">
            {unit === "metric" ? "°C → °F" : "°F → °C"}
          </button>
        </header>

        {/* Search Section */}
        <div className="search-section">
          <form onSubmit={handleSubmit} className="search-form">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter city name..."
              className="search-input"
            />
            <button type="submit" className="search-button">
              🔍 Search
            </button>
          </form>
          
          {recentCities.length > 0 && (
            <div className="recent-cities">
              <p>Recent searches:</p>
              <div className="recent-buttons">
                {recentCities.map((recentCity, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setCity(recentCity);
                      fetchWeather(recentCity);
                    }}
                    className="recent-city-button"
                  >
                    {recentCity}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="error-message">
            ❌ {error}
          </div>
        )}

        {/* Main Weather Display */}
        {weather && (
          <>
            <div className="main-weather">
              <div className="location-info">
                <h2 className="city-name">
                  {weather.name}, {weather.sys.country}
                  <span className="weather-icon">
                    {getWeatherIcon(weather.weather.main)}
                  </span>
                </h2>
                <p className="date-time">
                  {formatDate(weather.dt)} • {formatTime(weather.dt)}
                </p>
                <p className="weather-description">
                  {weather.weather.description}
                </p>
              </div>

              <div className="temperature-section">
                <div className="current-temp">
                  <span className="temp-value">
                    {weather.main.temp_c}°
                  </span>
                  <span className="temp-unit">
                    {unit === "metric" ? "C" : "F"}
                  </span>
                </div>
                <p className="feels-like">
                  Feels like {weather.main.feels_like}°
                </p>
              </div>
            </div>

            {/* Weather Details Grid */}
            <div className="weather-details">
              <div className="detail-card">
                <div className="detail-icon">💧</div>
                <div className="detail-info">
                  <p className="detail-label">Humidity</p>
                  <p className="detail-value">{weather.main.humidity}%</p>
                </div>
              </div>

              <div className="detail-card">
                <div className="detail-icon">💨</div>
                <div className="detail-info">
                  <p className="detail-label">Wind Speed</p>
                  <p className="detail-value">
                    {weather.wind.speed} {unit === "metric" ? "m/s" : "mph"}
                  </p>
                </div>
              </div>

              <div className="detail-card">
                <div className="detail-icon">📊</div>
                <div className="detail-info">
                  <p className="detail-label">Pressure</p>
                  <p className="detail-value">{weather.main.pressure} hPa</p>
                </div>
              </div>

              <div className="detail-card">
                <div className="detail-icon">👁️</div>
                <div className="detail-info">
                  <p className="detail-label">Visibility</p>
                  <p className="detail-value">
                    {(weather.visibility / 1000).toFixed(1)} km
                  </p>
                </div>
              </div>

              <div className="detail-card">
                <div className="detail-icon">☁️</div>
                <div className="detail-info">
                  <p className="detail-label">Cloudiness</p>
                  <p className="detail-value">{weather.clouds.all}%</p>
                </div>
              </div>

              <div className="detail-card">
                <div className="detail-icon">🌡️</div>
                <div className="detail-info">
                  <p className="detail-label">Min/Max Temp</p>
                  <p className="detail-value">
                    {Math.round(weather.main.temp_min)}° / {Math.round(weather.main.temp_max)}°
                  </p>
                </div>
              </div>
            </div>

            {/* Sunrise/Sunset */}
            <div className="sun-times">
              <div className="sun-time">
                <div className="sun-icon">🌅</div>
                <div>
                  <p className="sun-label">Sunrise</p>
                  <p className="sun-value">{formatTime(weather.sys.sunrise)}</p>
                </div>
              </div>
              <div className="sun-time">
                <div className="sun-icon">🌇</div>
                <div>
                  <p className="sun-label">Sunset</p>
                  <p className="sun-value">{formatTime(weather.sys.sunset)}</p>
                </div>
              </div>
            </div>

            {/* Coordinates */}
            <div className="coordinates">
              <p>
                <span>📍 Coordinates:</span> Lat: {weather.coord.lat.toFixed(2)}, 
                Lon: {weather.coord.lon.toFixed(2)}
              </p>
            </div>
          </>
        )}

        {/* Footer */}
        <footer className="weather-footer">
          <p>Data provided by OpenWeatherMap</p>
          <p>Last updated: {weather ? formatTime(weather.dt) : '--:--'}</p>
        </footer>
      </div>
    </div>
  );
}

export default WeatherApp;