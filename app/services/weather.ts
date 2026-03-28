// Open-Meteo Weather API Integration

export interface WeatherData {
  temperature: number;
  humidity: number;
  precipitation: number;
  windSpeed: number;
  weatherCode: number;
  description: string;
  icon: string;
  timestamp: string;
}

export interface WeatherForecast {
  date: string;
  tempMax: number;
  tempMin: number;
  precipitation: number;
  weatherCode: number;
  description: string;
}

// Weather code to description mapping
const weatherDescriptions: { [key: number]: { description: string; icon: string } } = {
  0: { description: 'Clear sky', icon: '☀️' },
  1: { description: 'Mainly clear', icon: '🌤️' },
  2: { description: 'Partly cloudy', icon: '⛅' },
  3: { description: 'Overcast', icon: '☁️' },
  45: { description: 'Foggy', icon: '🌫️' },
  48: { description: 'Depositing rime fog', icon: '🌫️' },
  51: { description: 'Light drizzle', icon: '🌦️' },
  53: { description: 'Moderate drizzle', icon: '🌦️' },
  55: { description: 'Dense drizzle', icon: '🌧️' },
  61: { description: 'Slight rain', icon: '🌧️' },
  63: { description: 'Moderate rain', icon: '🌧️' },
  65: { description: 'Heavy rain', icon: '⛈️' },
  71: { description: 'Slight snow', icon: '🌨️' },
  73: { description: 'Moderate snow', icon: '❄️' },
  75: { description: 'Heavy snow', icon: '❄️' },
  77: { description: 'Snow grains', icon: '🌨️' },
  80: { description: 'Slight rain showers', icon: '🌦️' },
  81: { description: 'Moderate rain showers', icon: '🌧️' },
  82: { description: 'Violent rain showers', icon: '⛈️' },
  85: { description: 'Slight snow showers', icon: '🌨️' },
  86: { description: 'Heavy snow showers', icon: '❄️' },
  95: { description: 'Thunderstorm', icon: '⛈️' },
  96: { description: 'Thunderstorm with hail', icon: '⛈️' },
  99: { description: 'Thunderstorm with heavy hail', icon: '⛈️' },
};

function getWeatherDescription(code: number): { description: string; icon: string } {
  return weatherDescriptions[code] || { description: 'Unknown', icon: '🌡️' };
}

// Fetch current weather for a location
export async function getCurrentWeather(latitude: number, longitude: number): Promise<WeatherData | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&timezone=auto`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to fetch weather data');
    }
    
    const data = await response.json();
    const current = data.current;
    const weatherInfo = getWeatherDescription(current.weather_code);
    
    return {
      temperature: Math.round(current.temperature_2m),
      humidity: Math.round(current.relative_humidity_2m),
      precipitation: current.precipitation || 0,
      windSpeed: Math.round(current.wind_speed_10m),
      weatherCode: current.weather_code,
      description: weatherInfo.description,
      icon: weatherInfo.icon,
      timestamp: current.time,
    };
  } catch (error) {
    console.error('Error fetching weather data:', error);
    return null;
  }
}

// Fetch 7-day weather forecast
export async function getWeatherForecast(latitude: number, longitude: number): Promise<WeatherForecast[]> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code&timezone=auto&forecast_days=7`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to fetch forecast data');
    }
    
    const data = await response.json();
    const daily = data.daily;
    
    return daily.time.map((date: string, index: number) => {
      const weatherInfo = getWeatherDescription(daily.weather_code[index]);
      return {
        date,
        tempMax: Math.round(daily.temperature_2m_max[index]),
        tempMin: Math.round(daily.temperature_2m_min[index]),
        precipitation: daily.precipitation_sum[index] || 0,
        weatherCode: daily.weather_code[index],
        description: weatherInfo.description,
      };
    });
  } catch (error) {
    console.error('Error fetching forecast data:', error);
    return [];
  }
}

// Get weather for city center (default location)
export async function getCityWeather(): Promise<WeatherData | null> {
  // Default to Manila, Philippines (adjust for your city)
  const DEFAULT_LAT = 14.5995;
  const DEFAULT_LON = 120.9842;
  
  return getCurrentWeather(DEFAULT_LAT, DEFAULT_LON);
}
