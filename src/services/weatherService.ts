import { WeatherData, DayForecast, WeatherAlert } from '../types';

export const getWeatherData = async (county: string): Promise<WeatherData> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Generate mock weather data based on county
  const baseTemp = 20 + Math.random() * 10; // 20-30°C base
  const baseHumidity = 60 + Math.random() * 20; // 60-80% base
  const baseWindSpeed = 5 + Math.random() * 15; // 5-20 km/h base

  // Generate 7-day forecast with realistic precipitation patterns
  const forecast: DayForecast[] = [];
  for (let i = 0; i < 7; i++) {
    const dayTemp = baseTemp + (Math.random() - 0.5) * 8; // ±4°C variation
    const dayHumidity = baseHumidity + (Math.random() - 0.5) * 20; // ±10% variation
    const dayWindSpeed = baseWindSpeed + (Math.random() - 0.5) * 10; // ±5 km/h variation
    
    // Generate realistic precipitation (more likely on some days)
    let precipitation = 0;
    if (Math.random() < 0.3) { // 30% chance of rain
      precipitation = Math.random() * 15; // 0-15mm
    }
    
    const forecastDate = new Date();
    forecastDate.setDate(forecastDate.getDate() + i);
    
    forecast.push({
      date: forecastDate,
      highTemp: Math.round(dayTemp + 3),
      lowTemp: Math.round(dayTemp - 3),
      humidity: Math.round(dayHumidity),
      windSpeed: Math.round(dayWindSpeed * 10) / 10,
      windDirection: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.floor(Math.random() * 8)],
      precipitation: Math.round(precipitation * 10) / 10,
      description: getWeatherDescription(dayTemp, dayHumidity),
      icon: getWeatherIcon(dayTemp, dayHumidity)
    });
  }

  const weatherData: WeatherData = {
    current: {
      temperature: Math.round(baseTemp),
      humidity: Math.round(baseHumidity),
      windSpeed: Math.round(baseWindSpeed * 10) / 10,
      windDirection: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.floor(Math.random() * 8)],
      description: getWeatherDescription(baseTemp, baseHumidity),
      icon: getWeatherIcon(baseTemp, baseHumidity),
      precipitation: Math.round(Math.random() * 10 * 10) / 10
    },
    forecast,
    alerts: generateWeatherAlerts(county, baseTemp, baseHumidity)
  };

  return weatherData;
};

const getWeatherDescription = (temp: number, humidity: number): string => {
  if (temp < 15) return 'Cold';
  if (temp < 20) return 'Cool';
  if (temp < 25) return 'Mild';
  if (temp < 30) return 'Warm';
  if (temp < 35) return 'Hot';
  return 'Very Hot';
};

const getWeatherIcon = (temp: number, humidity: number): string => {
  if (temp < 15) return '❄️';
  if (temp < 20) return '🌤️';
  if (temp < 25) return '☀️';
  if (temp < 30) return '🌡️';
  if (temp < 35) return '🔥';
  return '🌋';
};

const generateWeatherAlerts = (county: string, temp: number, humidity: number): WeatherAlert[] => {
  const alerts: WeatherAlert[] = [];
  
  // Temperature alerts
  if (temp > 32) {
    alerts.push({
      id: '1',
      type: 'Heat Warning',
      severity: 'medium',
      message: `High temperatures expected in ${county}. Stay hydrated and avoid outdoor activities during peak hours.`,
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      county
    });
  }
  
  if (temp < 12) {
    alerts.push({
      id: '2',
      type: 'Cold Warning',
      severity: 'medium',
      message: `Low temperatures expected in ${county}. Protect sensitive crops and livestock.`,
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      county
    });
  }
  
  // Humidity alerts
  if (humidity > 85) {
    alerts.push({
      id: '3',
      type: 'High Humidity Alert',
      severity: 'low',
      message: `High humidity conditions in ${county}. Monitor crops for fungal diseases.`,
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
      county
    });
  }
  
  // Wind alerts
  if (Math.random() < 0.2) { // 20% chance of wind alert
    alerts.push({
      id: '4',
      type: 'Wind Advisory',
      severity: 'low',
      message: `Moderate winds expected in ${county}. Secure loose items and protect young plants.`,
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
      county
    });
  }
  
  return alerts;
};

export const getWeatherIconByDescription = (description: string): string => {
  const iconMap: { [key: string]: string } = {
    'Cold': '❄️',
    'Cool': '🌤️',
    'Mild': '☀️',
    'Warm': '🌡️',
    'Hot': '🔥',
    'Very Hot': '🌋'
  };
  
  return iconMap[description] || '🌤️';
};
