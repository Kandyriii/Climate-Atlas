import React, { createContext, useContext, useState, useEffect } from 'react';
import { Farm, WeatherData, KenyanCounty } from '../types';
import { getWeatherData } from '../services/weatherService';

interface FarmContextType {
  selectedFarm: Farm | null;
  setSelectedFarm: (farm: Farm | null) => void;
  selectedCounty: KenyanCounty | null;
  setSelectedCounty: (county: KenyanCounty | null) => void;
  weatherData: WeatherData | null;
  isLoadingWeather: boolean;
  refreshWeather: () => void;
}

const FarmContext = createContext<FarmContextType | undefined>(undefined);

export function FarmProvider({ children }: { children: React.ReactNode }) {
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [selectedCounty, setSelectedCounty] = useState<KenyanCounty | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);

  const fetchWeatherData = async (county: KenyanCounty) => {
    if (!county) return;
    
    setIsLoadingWeather(true);
    try {
      const data = await getWeatherData(county.name);
      setWeatherData(data);
    } catch (error) {
      console.error('Error fetching weather data:', error);
    } finally {
      setIsLoadingWeather(false);
    }
  };

  const refreshWeather = () => {
    if (selectedCounty) {
      fetchWeatherData(selectedCounty);
    }
  };

  useEffect(() => {
    if (selectedCounty) {
      fetchWeatherData(selectedCounty);
    }
  }, [selectedCounty]);

  return (
    <FarmContext.Provider value={{ 
      selectedFarm, 
      setSelectedFarm, 
      selectedCounty, 
      setSelectedCounty,
      weatherData,
      isLoadingWeather,
      refreshWeather
    }}>
      {children}
    </FarmContext.Provider>
  );
}

export function useFarmContext() {
  const context = useContext(FarmContext);
  if (context === undefined) {
    throw new Error('useFarmContext must be used within a FarmProvider');
  }
  return context;
}