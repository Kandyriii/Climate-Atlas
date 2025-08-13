import React from 'react';
import { Calendar, MapPin, Cloud } from 'lucide-react';
import { useFarmContext } from '../context/FarmContext';

export default function ForecastSection() {
  const { selectedCounty, weatherData, isLoadingWeather } = useFarmContext();

  if (!selectedCounty) {
    return (
      <div>
        <h2 className="text-xl font-semibold mb-4">7-Day Forecast</h2>
        <div className="text-center py-8 text-gray-500">
          <Calendar className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Select a county to view weather forecast</p>
        </div>
      </div>
    );
  }

  if (isLoadingWeather) {
    return (
      <div>
        <h2 className="text-xl font-semibold mb-4">7-Day Forecast</h2>
        <div className="text-center py-8">
          <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
          <p className="text-gray-600">Loading forecast data...</p>
        </div>
      </div>
    );
  }

  if (!weatherData?.forecast) {
    return (
      <div>
        <h2 className="text-xl font-semibold mb-4">7-Day Forecast</h2>
        <div className="text-center py-8 text-gray-500">
          <Cloud className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Unable to load forecast data</p>
        </div>
      </div>
    );
  }

  const locationName = selectedCounty.name;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">7-Day Forecast</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <MapPin className="h-4 w-4" />
          <span>{locationName}</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
        {weatherData.forecast.map((day, index) => (
          <div key={index} className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 text-center">
            <div className="text-sm font-medium text-gray-600 mb-2">
              {day.date.toLocaleDateString('en-US', { weekday: 'short' })}
            </div>
            <div className="text-xs text-gray-500 mb-2">
              {day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </div>
            
            <div className="text-2xl mb-2">{day.icon}</div>
            
            <div className="text-lg font-semibold text-gray-800 mb-1">
              {day.highTemp}°C
            </div>
            <div className="text-sm text-gray-600 mb-2">
              {day.lowTemp}°C
            </div>
            
            <div className="text-xs text-gray-500 mb-2">
              {day.description}
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">💧</span>
                <span className="text-gray-700">{day.precipitation}mm</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">💨</span>
                <span className="text-gray-700">{day.windSpeed} km/h</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">💧</span>
                <span className="text-gray-700">{day.humidity}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}