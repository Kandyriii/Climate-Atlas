import React from 'react';
import { Thermometer, Droplets, Wind, Compass, Cloud, MapPin } from 'lucide-react';
import { useFarmContext } from '../context/FarmContext';

export default function CurrentConditions() {
  const { selectedCounty, weatherData, isLoadingWeather } = useFarmContext();

  if (!selectedCounty) {
    return (
      <div>
        <h2 className="text-xl font-semibold mb-4">Current Conditions</h2>
        <div className="text-center py-8 text-gray-500">
          <MapPin className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Select a county to view current weather conditions</p>
        </div>
      </div>
    );
  }

  if (isLoadingWeather) {
    return (
      <div>
        <h2 className="text-xl font-semibold mb-4">Current Conditions</h2>
        <div className="text-center py-8">
          <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
          <p className="text-gray-600">Loading weather data...</p>
        </div>
      </div>
    );
  }

  if (!weatherData) {
    return (
      <div>
        <h2 className="text-xl font-semibold mb-4">Current Conditions</h2>
        <div className="text-center py-8 text-gray-500">
          <Cloud className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Unable to load weather data</p>
        </div>
      </div>
    );
  }

  const { current } = weatherData;
  const locationName = selectedCounty.name;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Current Conditions</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <MapPin className="h-4 w-4" />
          <span>{locationName}</span>
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="flex items-center space-x-3 bg-blue-50 p-4 rounded-lg">
          <Thermometer className="h-6 w-6 text-blue-600" />
          <div>
            <p className="text-sm text-gray-500">Temperature</p>
            <p className="text-xl font-semibold">{current.temperature}°C</p>
          </div>
        </div>
        <div className="flex items-center space-x-3 bg-blue-50 p-4 rounded-lg">
          <Droplets className="h-6 w-6 text-blue-600" />
          <div>
            <p className="text-sm text-gray-500">Humidity</p>
            <p className="text-xl font-semibold">{current.humidity}%</p>
          </div>
        </div>
        <div className="flex items-center space-x-3 bg-blue-50 p-4 rounded-lg">
          <Wind className="h-6 w-6 text-blue-600" />
          <div>
            <p className="text-sm text-gray-500">Wind Speed</p>
            <p className="text-xl font-semibold">{current.windSpeed} km/h</p>
          </div>
        </div>
        <div className="flex items-center space-x-3 bg-blue-50 p-4 rounded-lg">
          <Compass className="h-6 w-6 text-blue-600" />
          <div>
            <p className="text-sm text-gray-500">Wind Direction</p>
            <p className="text-xl font-semibold">{current.windDirection}</p>
          </div>
        </div>
      </div>

      {/* Weather Description */}
      <div className="mt-4 p-4 bg-gradient-to-r from-blue-100 to-green-100 rounded-lg">
        <div className="flex items-center space-x-3">
          <span className="text-3xl">{current.icon}</span>
          <div>
            <p className="text-lg font-medium text-gray-800">{current.description}</p>
            {current.precipitation > 0 && (
              <p className="text-sm text-gray-600">
                Precipitation: {current.precipitation} mm
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}