import { CropInsight } from '../types';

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
    start: string; // Month name
    end: string;   // Month name
  };
  altitudeRange: {
    min: number;
    max: number;
  };
  droughtTolerance: 'low' | 'medium' | 'high';
  frostSensitivity: 'low' | 'medium' | 'high';
}

export const cropWeatherRequirements: CropWeatherRequirement[] = [
  {
    cropName: 'Bananas',
    optimalTemp: { min: 20, max: 35 },
    optimalHumidity: { min: 60, max: 90 },
    optimalRainfall: { min: 120, max: 200 },
    optimalWindSpeed: { max: 15 },
    growingSeason: { start: 'January', end: 'December' },
    altitudeRange: { min: 0, max: 1200 },
    droughtTolerance: 'low',
    frostSensitivity: 'high'
  },
  {
    cropName: 'Maize',
    optimalTemp: { min: 18, max: 32 },
    optimalHumidity: { min: 50, max: 80 },
    optimalRainfall: { min: 500, max: 800 },
    optimalWindSpeed: { max: 20 },
    growingSeason: { start: 'March', end: 'September' },
    altitudeRange: { min: 0, max: 2500 },
    droughtTolerance: 'medium',
    frostSensitivity: 'medium'
  },
  {
    cropName: 'Coffee',
    optimalTemp: { min: 15, max: 25 },
    optimalHumidity: { min: 60, max: 80 },
    optimalRainfall: { min: 1500, max: 2500 },
    optimalWindSpeed: { max: 10 },
    growingSeason: { start: 'March', end: 'November' },
    altitudeRange: { min: 1000, max: 2500 },
    droughtTolerance: 'low',
    frostSensitivity: 'high'
  },
  {
    cropName: 'Tea',
    optimalTemp: { min: 18, max: 30 },
    optimalHumidity: { min: 70, max: 90 },
    optimalRainfall: { min: 1500, max: 3000 },
    optimalWindSpeed: { max: 12 },
    growingSeason: { start: 'January', end: 'December' },
    altitudeRange: { min: 1200, max: 2500 },
    droughtTolerance: 'low',
    frostSensitivity: 'medium'
  },
  {
    cropName: 'Tomatoes',
    optimalTemp: { min: 20, max: 30 },
    optimalHumidity: { min: 50, max: 70 },
    optimalRainfall: { min: 400, max: 600 },
    optimalWindSpeed: { max: 15 },
    growingSeason: { start: 'March', end: 'October' },
    altitudeRange: { min: 0, max: 2000 },
    droughtTolerance: 'medium',
    frostSensitivity: 'high'
  },
  {
    cropName: 'Potatoes',
    optimalTemp: { min: 15, max: 25 },
    optimalHumidity: { min: 60, max: 80 },
    optimalRainfall: { min: 500, max: 800 },
    optimalWindSpeed: { max: 18 },
    growingSeason: { start: 'March', end: 'October' },
    altitudeRange: { min: 1500, max: 3000 },
    droughtTolerance: 'medium',
    frostSensitivity: 'medium'
  },
  {
    cropName: 'Beans',
    optimalTemp: { min: 20, max: 30 },
    optimalHumidity: { min: 60, max: 80 },
    optimalRainfall: { min: 400, max: 700 },
    optimalWindSpeed: { max: 20 },
    growingSeason: { start: 'March', end: 'October' },
    altitudeRange: { min: 1000, max: 2500 },
    droughtTolerance: 'medium',
    frostSensitivity: 'high'
  },
  {
    cropName: 'Sugarcane',
    optimalTemp: { min: 25, max: 35 },
    optimalHumidity: { min: 70, max: 90 },
    optimalRainfall: { min: 1000, max: 2000 },
    optimalWindSpeed: { max: 25 },
    growingSeason: { start: 'January', end: 'December' },
    altitudeRange: { min: 0, max: 1500 },
    droughtTolerance: 'high',
    frostSensitivity: 'high'
  },
  {
    cropName: 'Kale (Sukuma Wiki)',
    optimalTemp: { min: 15, max: 30 },
    optimalHumidity: { min: 50, max: 80 },
    optimalRainfall: { min: 300, max: 600 },
    optimalWindSpeed: { max: 20 },
    growingSeason: { start: 'January', end: 'December' },
    altitudeRange: { min: 0, max: 2500 },
    droughtTolerance: 'high',
    frostSensitivity: 'low'
  },
  {
    cropName: 'Mangoes',
    optimalTemp: { min: 20, max: 35 },
    optimalHumidity: { min: 50, max: 80 },
    optimalRainfall: { min: 800, max: 1500 },
    optimalWindSpeed: { max: 18 },
    growingSeason: { start: 'January', end: 'December' },
    altitudeRange: { min: 0, max: 1200 },
    droughtTolerance: 'high',
    frostSensitivity: 'high'
  }
];

export interface WeatherFavorabilityScore {
  cropName: string;
  overallScore: number; // 0-100
  temperatureScore: number;
  humidityScore: number;
  rainfallScore: number;
  windScore: number;
  seasonalScore: number;
  recommendations: string[];
  riskFactors: string[];
}

export const calculateCropFavorability = (
  cropName: string,
  weatherData: any,
  currentMonth: string
): WeatherFavorabilityScore | null => {
  const requirement = cropWeatherRequirements.find(
    req => req.cropName.toLowerCase() === cropName.toLowerCase()
  );

  if (!requirement || !weatherData) {
    return null;
  }

  const { current, forecast } = weatherData;
  
  // Calculate temperature favorability
  const tempScore = calculateTemperatureScore(current.temperature, requirement.optimalTemp);
  
  // Calculate humidity favorability
  const humidityScore = calculateHumidityScore(current.humidity, requirement.optimalHumidity);
  
  // Calculate rainfall favorability (7-day forecast)
  const rainfallScore = calculateRainfallScore(forecast, requirement.optimalRainfall);
  
  // Calculate wind favorability
  const windScore = calculateWindScore(current.windSpeed, requirement.optimalWindSpeed);
  
  // Calculate seasonal favorability
  const seasonalScore = calculateSeasonalScore(currentMonth, requirement.growingSeason);
  
  // Calculate overall score
  const overallScore = Math.round(
    (tempScore + humidityScore + rainfallScore + windScore + seasonalScore) / 5
  );

  // Generate recommendations and risk factors
  const { recommendations, riskFactors } = generateRecommendations(
    requirement,
    { tempScore, humidityScore, rainfallScore, windScore, seasonalScore },
    weatherData
  );

  return {
    cropName,
    overallScore,
    temperatureScore: tempScore,
    humidityScore,
    rainfallScore,
    windScore,
    seasonalScore,
    recommendations,
    riskFactors
  };
};

const calculateTemperatureScore = (currentTemp: number, optimal: { min: number; max: number }): number => {
  if (currentTemp >= optimal.min && currentTemp <= optimal.max) {
    return 100; // Optimal temperature
  }
  
  const tolerance = 5; // 5°C tolerance
  
  if (currentTemp < optimal.min - tolerance || currentTemp > optimal.max + tolerance) {
    return 0; // Too extreme
  }
  
  // Calculate score based on distance from optimal range
  let score = 0;
  if (currentTemp < optimal.min) {
    score = Math.max(0, 100 - ((optimal.min - currentTemp) / tolerance) * 50);
  } else {
    score = Math.max(0, 100 - ((currentTemp - optimal.max) / tolerance) * 50);
  }
  return Math.round(score); // Round to nearest integer
};

const calculateHumidityScore = (currentHumidity: number, optimal: { min: number; max: number }): number => {
  if (currentHumidity >= optimal.min && currentHumidity <= optimal.max) {
    return 100;
  }
  
  const tolerance = 10;
  
  if (currentHumidity < optimal.min - tolerance || currentHumidity > optimal.max + tolerance) {
    return 0;
  }
  
  let score = 0;
  if (currentHumidity < optimal.min) {
    score = Math.max(0, 100 - ((optimal.min - currentHumidity) / tolerance) * 50);
  } else {
    score = Math.max(0, 100 - ((currentHumidity - optimal.max) / tolerance) * 50);
  }
  return Math.round(score); // Round to nearest integer
};

const calculateRainfallScore = (forecast: any[], optimal: { min: number; max: number }): number => {
  const totalRainfall = forecast.reduce((sum, day) => sum + (day.precipitation || 0), 0);
  const weeklyRainfall = totalRainfall * 7; // Convert to weekly mm
  
  if (weeklyRainfall >= optimal.min && weeklyRainfall <= optimal.max) {
    return 100;
  }
  
  if (weeklyRainfall < optimal.min * 0.5 || weeklyRainfall > optimal.max * 1.5) {
    return 0;
  }
  
  let score = 0;
  if (weeklyRainfall < optimal.min) {
    score = Math.max(0, 100 - ((optimal.min - weeklyRainfall) / optimal.min) * 50);
  } else {
    score = Math.max(0, 100 - ((weeklyRainfall - optimal.max) / optimal.max) * 50);
  }
  return Math.round(score); // Round to nearest integer
};

const calculateWindScore = (currentWind: number, optimal: { max: number }): number => {
  if (currentWind <= optimal.max) {
    return 100;
  }
  
  const tolerance = optimal.max * 0.5;
  const score = Math.max(0, 100 - ((currentWind - optimal.max) / tolerance) * 50);
  return Math.round(score); // Round to nearest integer
};

const calculateSeasonalScore = (currentMonth: string, growingSeason: { start: string; end: string }): number => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const currentMonthIndex = months.indexOf(currentMonth);
  const startIndex = months.indexOf(growingSeason.start);
  const endIndex = months.indexOf(growingSeason.end);
  
  if (startIndex <= endIndex) {
    // Growing season spans same year
    if (currentMonthIndex >= startIndex && currentMonthIndex <= endIndex) {
      return 100;
    }
  } else {
    // Growing season spans across year end
    if (currentMonthIndex >= startIndex || currentMonthIndex <= endIndex) {
      return 100;
    }
  }
  
  // Calculate how far we are from the growing season
  let distanceFromSeason = 0;
  if (startIndex <= endIndex) {
    // Same year season
    if (currentMonthIndex < startIndex) {
      distanceFromSeason = startIndex - currentMonthIndex;
    } else {
      distanceFromSeason = currentMonthIndex - endIndex;
    }
  } else {
    // Cross-year season
    if (currentMonthIndex >= startIndex) {
      distanceFromSeason = currentMonthIndex - startIndex;
    } else {
      distanceFromSeason = startIndex - currentMonthIndex;
    }
  }
  
  // Return score based on distance from growing season
  if (distanceFromSeason <= 1) return 70; // 1 month away
  if (distanceFromSeason <= 2) return 50; // 2 months away
  if (distanceFromSeason <= 3) return 30; // 3 months away
  return 20; // More than 3 months away
};

const generateRecommendations = (
  requirement: CropWeatherRequirement,
  scores: any,
  weatherData: any
): { recommendations: string[]; riskFactors: string[] } => {
  const recommendations: string[] = [];
  const riskFactors: string[] = [];

  // Temperature recommendations
  if (scores.tempScore < 50) {
    if (weatherData.current.temperature < requirement.optimalTemp.min) {
      recommendations.push('Consider using greenhouse or row covers to increase temperature');
      riskFactors.push('Low temperature stress');
    } else if (weatherData.current.temperature > requirement.optimalTemp.max) {
      recommendations.push('Provide shade or increase irrigation to reduce heat stress');
      riskFactors.push('High temperature stress');
    }
  }

  // Humidity recommendations
  if (scores.humidityScore < 50) {
    if (weatherData.current.humidity < requirement.optimalHumidity.min) {
      recommendations.push('Increase irrigation frequency to maintain soil moisture');
      riskFactors.push('Low humidity stress');
    } else if (weatherData.current.humidity > requirement.optimalHumidity.max) {
      recommendations.push('Improve ventilation and reduce irrigation to prevent fungal diseases');
      riskFactors.push('High humidity stress');
    }
  }

  // Rainfall recommendations
  if (scores.rainfallScore < 50) {
    const totalRainfall = weatherData.forecast.reduce((sum: number, day: any) => sum + (day.precipitation || 0), 0);
    if (totalRainfall * 7 < requirement.optimalRainfall.min) {
      recommendations.push('Implement supplementary irrigation to meet water requirements');
      riskFactors.push('Insufficient rainfall');
    } else if (totalRainfall * 7 > requirement.optimalRainfall.max) {
      recommendations.push('Ensure proper drainage to prevent waterlogging');
      riskFactors.push('Excessive rainfall');
    }
  }

  // Wind recommendations
  if (scores.windScore < 50) {
    recommendations.push('Install windbreaks or use staking to protect plants from wind damage');
    riskFactors.push('High wind stress');
  }

  // Seasonal recommendations
  if (scores.seasonalScore < 50) {
    recommendations.push('Consider adjusting planting schedule or using season extension techniques');
    riskFactors.push('Suboptimal growing season');
  }

  // General recommendations based on overall score
  if (scores.tempScore >= 80 && scores.humidityScore >= 80 && scores.rainfallScore >= 80) {
    recommendations.push('Weather conditions are highly favorable for optimal growth');
  }

  if (requirement.droughtTolerance === 'low' && scores.rainfallScore < 70) {
    recommendations.push('Monitor soil moisture closely and prepare for irrigation needs');
  }

  if (requirement.frostSensitivity === 'high' && weatherData.current.temperature < 10) {
    recommendations.push('Protect plants from potential frost damage');
    riskFactors.push('Frost risk');
  }

  return { recommendations, riskFactors };
};

export const getTopFavorableCrops = (weatherData: any, currentMonth: string): WeatherFavorabilityScore[] => {
  const allScores: WeatherFavorabilityScore[] = [];
  
  cropWeatherRequirements.forEach(requirement => {
    const score = calculateCropFavorability(requirement.cropName, weatherData, currentMonth);
    if (score) {
      allScores.push(score);
    }
  });
  
  // Sort by overall score (highest first)
  return allScores.sort((a, b) => b.overallScore - a.overallScore);
};

export const getCropsByFavorabilityLevel = (
  weatherData: any, 
  currentMonth: string,
  level: 'high' | 'medium' | 'low'
): WeatherFavorabilityScore[] => {
  const allScores = getTopFavorableCrops(weatherData, currentMonth);
  
  switch (level) {
    case 'high':
      return allScores.filter(score => score.overallScore >= 80);
    case 'medium':
      return allScores.filter(score => score.overallScore >= 50 && score.overallScore < 80);
    case 'low':
      return allScores.filter(score => score.overallScore < 50);
    default:
      return allScores;
  }
};

