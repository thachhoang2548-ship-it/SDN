const API_URL = process.env.EXPO_PUBLIC_WEATHER_API_URL;
const API_KEY = process.env.EXPO_PUBLIC_WEATHER_API_KEY;

export interface WeatherData {
  name: string;
  country: string;
  temp: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDeg: number;
  description: string;
  mainCondition: string;
  icon: string;
  sunrise: number;
  sunset: number;
  timezone: number;
  dt: number;
}

export interface HourlyForecast {
  time: string;
  temp: number;
  icon: string;
  condition: string;
}

export interface DailyForecast {
  dayName: string;
  dateStr: string;
  tempMin: number;
  tempMax: number;
  icon: string;
  condition: string;
}

export interface ForecastData {
  hourly: HourlyForecast[];
  daily: DailyForecast[];
}

// Helper to fetch with timeout
async function fetchWithTimeout(url: string, options = {}, timeout = 8000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (error: any) {
    clearTimeout(id);
    if (error.name === 'AbortError') {
      throw new Error('Network timeout. Please check your internet connection.');
    }
    throw error;
  }
}

export async function getCurrentWeather(city: string): Promise<WeatherData> {
  if (!API_URL || !API_KEY) {
    throw new Error('API URL or API Key is missing in environment variables.');
  }

  const url = `${API_URL}/weather?q=${encodeURIComponent(city.trim())}&units=metric&appid=${API_KEY}`;

  try {
    const response = await fetchWithTimeout(url);
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('City not found. Please try another name.');
      }
      throw new Error(`Failed to fetch weather data: ${response.statusText}`);
    }

    const data = await response.json();
    return {
      name: data.name,
      country: data.sys.country,
      temp: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      tempMin: Math.round(data.main.temp_min),
      tempMax: Math.round(data.main.temp_max),
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      windSpeed: data.wind.speed,
      windDeg: data.wind.deg,
      description: data.weather[0].description,
      mainCondition: data.weather[0].main,
      icon: data.weather[0].icon,
      sunrise: data.sys.sunrise,
      sunset: data.sys.sunset,
      timezone: data.timezone,
      dt: data.dt,
    };
  } catch (error: any) {
    if (error.message.includes('TypeError') || error.message.includes('Failed to fetch')) {
      throw new Error('No internet connection. Please connect to the internet and try again.');
    }
    throw error;
  }
}

export async function getWeatherForecast(city: string): Promise<ForecastData> {
  if (!API_URL || !API_KEY) {
    throw new Error('API URL or API Key is missing in environment variables.');
  }

  const url = `${API_URL}/forecast?q=${encodeURIComponent(city.trim())}&units=metric&appid=${API_KEY}`;

  try {
    const response = await fetchWithTimeout(url);
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('City not found. Please try another name.');
      }
      throw new Error(`Failed to fetch forecast: ${response.statusText}`);
    }

    const data = await response.json();
    
    // Parse Hourly Forecast (interpolate to show every hour instead of 3-hour steps)
    const rawHourly = data.list.slice(0, 9); // Look at first 9 items (24 hours)
    const hourly: HourlyForecast[] = [];
    
    const timezoneOffset = data.city.timezone;
    
    const formatHour = (timestamp: number, offset: number): string => {
      const localTimeMs = (timestamp + offset) * 1000;
      const date = new Date(localTimeMs);
      let hours = date.getUTCHours();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      return `${hours} ${ampm}`;
    };

    for (let i = 0; i < rawHourly.length - 1; i++) {
      const current = rawHourly[i];
      const next = rawHourly[i + 1];
      
      const currentTimestamp = current.dt;
      
      // Hour 0 (Current raw item)
      hourly.push({
        time: formatHour(currentTimestamp, timezoneOffset),
        temp: Math.round(current.main.temp),
        icon: current.weather[0].icon,
        condition: current.weather[0].main,
      });
      
      // Interpolate Hour 1
      hourly.push({
        time: formatHour(currentTimestamp + 3600, timezoneOffset),
        temp: Math.round(current.main.temp + (next.main.temp - current.main.temp) * (1 / 3)),
        icon: current.weather[0].icon,
        condition: current.weather[0].main,
      });
      
      // Interpolate Hour 2
      hourly.push({
        time: formatHour(currentTimestamp + 7200, timezoneOffset),
        temp: Math.round(current.main.temp + (next.main.temp - current.main.temp) * (2 / 3)),
        icon: next.weather[0].icon,
        condition: next.weather[0].main,
      });
    }

    // Add the last raw hourly item to wrap up the hours
    if (rawHourly.length > 0) {
      const lastItem = rawHourly[rawHourly.length - 1];
      hourly.push({
        time: formatHour(lastItem.dt, timezoneOffset),
        temp: Math.round(lastItem.main.temp),
        icon: lastItem.weather[0].icon,
        condition: lastItem.weather[0].main,
      });
    }

    // Parse Daily Forecast (group by day)
    const dailyMap: { [key: string]: any[] } = {};
    data.list.forEach((item: any) => {
      const date = new Date(item.dt * 1000);
      const dateKey = date.toISOString().split('T')[0];
      if (!dailyMap[dateKey]) {
        dailyMap[dateKey] = [];
      }
      dailyMap[dateKey].push(item);
    });

    const daily: DailyForecast[] = [];
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    // Get current date key to compare
    const todayKey = new Date().toISOString().split('T')[0];

    Object.keys(dailyMap).forEach((dateKey) => {
      const items = dailyMap[dateKey];
      // Skip today if we want 5 future days, or include it if the assignment wants Today + next days.
      // The design has: Today, Tomorrow, Tuesday, Wednesday, Thursday...
      // Let's create proper day names.
      const dateObj = new Date(dateKey);
      let dayName = daysOfWeek[dateObj.getDay()];
      
      const isToday = dateKey === todayKey;
      const tomorrowObj = new Date();
      tomorrowObj.setDate(tomorrowObj.getDate() + 1);
      const tomorrowKey = tomorrowObj.toISOString().split('T')[0];
      const isTomorrow = dateKey === tomorrowKey;

      if (isToday) {
        dayName = 'Today';
      } else if (isTomorrow) {
        dayName = 'Tomorrow';
      }

      // Calculate Min & Max temp for the day
      let minTemp = Infinity;
      let maxTemp = -Infinity;
      items.forEach((item) => {
        if (item.main.temp_min < minTemp) minTemp = item.main.temp_min;
        if (item.main.temp_max > maxTemp) maxTemp = item.main.temp_max;
      });

      // Find item closest to 12 PM (midday) for weather condition and icon
      let bestItem = items[0];
      let minDiff = Infinity;
      items.forEach((item) => {
        const date = new Date(item.dt * 1000);
        const diff = Math.abs(date.getHours() - 12);
        if (diff < minDiff) {
          minDiff = diff;
          bestItem = item;
        }
      });

      const dateStr = `${dateObj.getDate()} ${months[dateObj.getMonth()]}`;

      daily.push({
        dayName,
        dateStr,
        tempMin: Math.round(minTemp),
        tempMax: Math.round(maxTemp),
        icon: bestItem.weather[0].icon,
        condition: bestItem.weather[0].main,
      });
    });

    // Ensure we only return up to 6 days (Today + next 5 days)
    return {
      hourly,
      daily: daily.slice(0, 6),
    };
  } catch (error: any) {
    if (error.message.includes('TypeError') || error.message.includes('Failed to fetch')) {
      throw new Error('No internet connection. Please connect to the internet and try again.');
    }
    throw error;
  }
}
