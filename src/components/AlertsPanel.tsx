import React from 'react';
import { AlertTriangle, MapPin, Bell } from 'lucide-react';
import { useFarmContext } from '../context/FarmContext';

export default function AlertsPanel() {
  const { selectedCounty, weatherData, isLoadingWeather } = useFarmContext();

  if (!selectedCounty) {
    return (
      <div>
        <h2 className="text-xl font-semibold mb-4">Weather Alerts</h2>
        <div className="text-center py-8 text-gray-500">
          <Bell className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Select a county to view weather alerts</p>
        </div>
      </div>
    );
  }

  if (isLoadingWeather) {
    return (
      <div>
        <h2 className="text-xl font-semibold mb-4">Weather Alerts</h2>
        <div className="text-center py-8">
          <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
          <p className="text-gray-600">Loading alerts...</p>
        </div>
      </div>
    );
  }

  const locationName = selectedCounty.name;
  const alerts = weatherData?.alerts || [];

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'storm': return '⛈️';
      case 'frost': return '❄️';
      case 'drought': return '🌵';
      case 'heatwave': return '🔥';
      case 'flood': return '🌊';
      case 'extreme': return '⚠️';
      default: return '⚠️';
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'border-red-500 bg-red-50';
      case 'medium': return 'border-yellow-500 bg-yellow-50';
      case 'low': return 'border-blue-500 bg-blue-50';
      default: return 'border-gray-500 bg-gray-50';
    }
  };

  const getSeverityText = (severity: string) => {
    switch (severity) {
      case 'high': return 'High Priority';
      case 'medium': return 'Medium Priority';
      case 'low': return 'Low Priority';
      default: return 'Unknown Priority';
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Weather Alerts</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <MapPin className="h-4 w-4" />
          <span>{locationName}</span>
        </div>
      </div>

      {alerts.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <AlertTriangle className="h-12 w-12 mx-auto mb-3 text-green-500" />
          <p className="text-green-600 font-medium">No active alerts</p>
          <p className="text-sm text-gray-500">Weather conditions are normal</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded-lg border-l-4 ${getAlertColor(alert.severity)}`}
            >
              <div className="flex items-start space-x-3">
                <span className="text-2xl">{getAlertIcon(alert.type)}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-900 capitalize">
                      {alert.type.replace('_', ' ')}
                    </h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      alert.severity === 'high' ? 'bg-red-100 text-red-800' :
                      alert.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {getSeverityText(alert.severity)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mb-2">{alert.message}</p>
                  <div className="text-xs text-gray-500">
                    <p>From: {alert.startTime.toLocaleString()}</p>
                    <p>To: {alert.endTime.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <AlertTriangle className="h-4 w-4" />
          <span>Alerts are automatically updated based on current weather conditions</span>
        </div>
      </div>
    </div>
  );
}