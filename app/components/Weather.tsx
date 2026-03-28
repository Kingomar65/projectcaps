import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { getCurrentWeather, WeatherData } from '../services/weather';
import { Cloud, Droplets, Wind, ThermometerSun } from 'lucide-react';

interface WeatherProps {
  latitude?: number;
  longitude?: number;
}

export function Weather({ latitude, longitude }: WeatherProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWeather() {
      setLoading(true);
      const data = latitude && longitude 
        ? await getCurrentWeather(latitude, longitude)
        : await getCurrentWeather(14.5995, 120.9842); // Default to Manila
      setWeather(data);
      setLoading(false);
    }

    fetchWeather();
    // Refresh weather every 10 minutes
    const interval = setInterval(fetchWeather, 600000);
    return () => clearInterval(interval);
  }, [latitude, longitude]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5" />
            Weather Conditions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-8 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!weather) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5" />
            Weather Conditions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Unable to load weather data</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cloud className="h-5 w-5" />
          Weather Conditions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Main weather display */}
          <div className="flex items-center gap-4">
            <div className="text-5xl">{weather.icon}</div>
            <div>
              <div className="text-3xl font-bold">{weather.temperature}°C</div>
              <div className="text-sm text-muted-foreground">{weather.description}</div>
            </div>
          </div>

          {/* Weather details grid */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
            <div className="flex items-center gap-2">
              <ThermometerSun className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-xs text-muted-foreground">Humidity</div>
                <div className="font-semibold">{weather.humidity}%</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Droplets className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-xs text-muted-foreground">Precipitation</div>
                <div className="font-semibold">{weather.precipitation} mm</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Wind className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-xs text-muted-foreground">Wind Speed</div>
                <div className="font-semibold">{weather.windSpeed} km/h</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Cloud className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-xs text-muted-foreground">Conditions</div>
                <div className="font-semibold text-xs">{getRainRisk(weather.precipitation)}</div>
              </div>
            </div>
          </div>

          {/* Rain warning if applicable */}
          {weather.precipitation > 5 && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm text-amber-800 font-medium">
                ⚠️ Heavy rainfall detected. Monitor drainage levels closely.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function getRainRisk(precipitation: number): string {
  if (precipitation === 0) return 'No rain';
  if (precipitation < 2) return 'Light rain';
  if (precipitation < 5) return 'Moderate rain';
  return 'Heavy rain';
}
