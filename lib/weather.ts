export type WeatherCodeInfo = {
  label: string;
  icon: 'sun' | 'cloud' | 'rain' | 'storm' | 'snow' | 'fog';
};

export function describeWeatherCode(code: number): WeatherCodeInfo {
  // Open-Meteo weather codes: https://open-meteo.com/en/docs
  if (code === 0) return { label: 'Clear sky', icon: 'sun' };
  if ([1, 2].includes(code)) return { label: 'Partly cloudy', icon: 'cloud' };
  if (code === 3) return { label: 'Overcast', icon: 'cloud' };
  if ([45, 48].includes(code)) return { label: 'Fog', icon: 'fog' };
  if ([51, 53, 55, 56, 57].includes(code)) return { label: 'Drizzle', icon: 'rain' };
  if ([61, 63, 65, 66, 67].includes(code)) return { label: 'Rain', icon: 'rain' };
  if ([71, 73, 75, 77].includes(code)) return { label: 'Snow', icon: 'snow' };
  if ([80, 81, 82].includes(code)) return { label: 'Rain showers', icon: 'rain' };
  if ([85, 86].includes(code)) return { label: 'Snow showers', icon: 'snow' };
  if ([95, 96, 99].includes(code)) return { label: 'Thunderstorm', icon: 'storm' };
  return { label: 'Weather', icon: 'cloud' };
}

export type CurrentWeather = {
  temperature: number;
  windspeed: number;
  weathercode: number;
  time: string;
};

export async function fetchCurrentWeather(lat: number, lon: number): Promise<CurrentWeather> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current_weather=true`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch weather');
  const json = await res.json();
  const cw = json?.current_weather;
  if (!cw) throw new Error('Weather unavailable');
  return {
    temperature: Number(cw.temperature),
    windspeed: Number(cw.windspeed),
    weathercode: Number(cw.weathercode),
    time: String(cw.time),
  };
}
