export interface Farm {
  id: string;
  name: string;
  location: {
    latitude: number;
    longitude: number;
  };
  size: number; // in acres
  crops: Crop[];
  county?: string; // Kenyan county name
}

export interface Crop {
  id: string;
  name: string;
  type: string;
  plantingDate: Date;
  harvestDate: Date;
  irrigationType: 'sprinkler' | 'drip' | 'rainfed';
}

export interface KenyanCounty {
  id: string;
  name: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  region: string;
  population: number;
  area: number; // in square kilometers
}

export interface WeatherData {
  current: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    windDirection: string;
    precipitation: number;
    description: string;
    icon: string;
  };
  forecast: DayForecast[];
  alerts: WeatherAlert[];
}

export interface DayForecast {
  date: Date;
  highTemp: number;
  lowTemp: number;
  humidity: number;
  windSpeed: number;
  windDirection: string;
  precipitation: number;
  description: string;
  icon: string;
}

export interface WeatherAlert {
  id: string;
  type: string; // Allow any string type for flexibility
  severity: 'low' | 'medium' | 'high';
  message: string;
  startTime: string; // Use ISO string format
  endTime: string;   // Use ISO string format
  county: string;
}

export interface CropInsight {
  id: string;
  cropName: string;
  insight: string;
  category: string;
  relevance: string;
}

export interface WeatherFavorabilityScore {
  cropName: string;
  overallScore: number;
  temperatureScore: number;
  humidityScore: number;
  rainfallScore: number;
  windScore: number;
  seasonalScore: number;
  recommendations: string[];
  riskFactors: string[];
}

export interface CropWeatherRequirement {
  cropName: string;
  optimalTemp: {
    min: number;
    max: number;
  };
  optimalHumidity: {
    min: number;
    max: number;
  };
  optimalRainfall: {
    min: number;
    max: number;
  };
  optimalWindSpeed: {
    max: number;
  };
  growingSeason: {
    start: string;
    end: string;
  };
  altitudeRange: {
    min: number;
    max: number;
  };
  droughtTolerance: 'low' | 'medium' | 'high';
  frostSensitivity: 'low' | 'medium' | 'high';
}