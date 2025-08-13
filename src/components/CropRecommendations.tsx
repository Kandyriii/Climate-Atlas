import React, { useState, useEffect } from 'react';
import { Sprout, MapPin, RefreshCw, BookOpen, TrendingUp, AlertTriangle, Thermometer, Droplets, Wind, CloudRain } from 'lucide-react';
import { useFarmContext } from '../context/FarmContext';
import { commonKenyanCrops, getRandomCropInsight, getCropInsightsByCategory, getCropInsightsByCrop } from '../data/kenyanCrops';
import { 
  getTopFavorableCrops, 
  getCropsByFavorabilityLevel, 
  calculateCropFavorability,
  WeatherFavorabilityScore 
} from '../data/cropWeatherRequirements';
import { CropInsight } from '../types';

export default function CropRecommendations() {
  const { selectedCounty, weatherData } = useFarmContext();
  const [currentInsight, setCurrentInsight] = useState<CropInsight | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [favorableCrops, setFavorableCrops] = useState<WeatherFavorabilityScore[]>([]);
  const [selectedFavorabilityLevel, setSelectedFavorabilityLevel] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  useEffect(() => {
    if (selectedCounty && weatherData) {
      setCurrentInsight(getRandomCropInsight());
      
      // Calculate crop favorability based on current weather
      const currentMonth = new Date().toLocaleString('en-US', { month: 'long' });
      const crops = getTopFavorableCrops(weatherData, currentMonth);
      setFavorableCrops(crops);
    }
  }, [selectedCounty, weatherData]);

  const handleRefreshInsight = () => {
    setCurrentInsight(getRandomCropInsight());
  };

  const getFilteredInsights = (): CropInsight[] => {
    if (selectedCategory === 'all' || !currentInsight) {
      return currentInsight ? [currentInsight] : [];
    }
    return getCropInsightsByCategory(selectedCategory);
  };

  const getLocationName = () => {
    if (selectedCounty) return selectedCounty.name;
    return null;
  };

  const getFilteredFavorableCrops = () => {
    let crops = favorableCrops;
    
    // First filter by favorability level
    if (selectedFavorabilityLevel !== 'all') {
      crops = getCropsByFavorabilityLevel(weatherData, new Date().toLocaleString('en-US', { month: 'long' }), selectedFavorabilityLevel);
    }
    
    // Then filter by category if not 'all'
    if (selectedCategory !== 'all') {
      crops = crops.filter(crop => {
        // Get crop insights for this crop and check if any match the selected category
        const cropInsights = getCropInsightsByCategory(selectedCategory);
        return cropInsights.some(insight => insight.cropName === crop.cropName);
      });
    }
    
    return crops;
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    if (score >= 40) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
  };

  if (!getLocationName()) {
    return (
      <div>
        <h2 className="text-xl font-semibold mb-4">Crop Insights</h2>
        <div className="text-center py-8 text-gray-500">
          <Sprout className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Select a county to view crop insights</p>
        </div>
      </div>
    );
  }

  if (!weatherData) {
    return (
      <div>
        <h2 className="text-xl font-semibold mb-4">Crop Insights</h2>
        <div className="text-center py-8 text-gray-500">
          <CloudRain className="h-12 w-12 mx-auto mb-3 text-gray-300" />
          <p>Weather data not available</p>
        </div>
      </div>
    );
  }

  const insights = getFilteredInsights();
  const filteredCrops = getFilteredFavorableCrops();

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Crop Insights</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <MapPin className="h-4 w-4" />
          <span>{getLocationName()}</span>
        </div>
      </div>

      {/* Weather-Based Crop Favorability */}
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-800 mb-3 flex items-center">
          <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
          Weather-Based Crop Recommendations
        </h3>
        
        {/* Favorability Level Filter */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Favorability:</label>
          <select
            value={selectedFavorabilityLevel}
            onChange={(e) => setSelectedFavorabilityLevel(e.target.value as any)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Crops</option>
            <option value="high">High Favorability (80%+)</option>
            <option value="medium">Medium Favorability (50-79%)</option>
            <option value="low">Low Favorability (&lt;50%)</option>
          </select>
        </div>

        {/* Crop Favorability List */}
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {filteredCrops.map((crop, index) => (
            <div key={index} className="p-4 bg-white rounded-lg border border-gray-200 hover:border-blue-300 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">{crop.cropName}</h4>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(crop.overallScore)}`}>
                  {crop.overallScore}% - {getScoreLabel(crop.overallScore)}
                </span>
              </div>
              
              {/* Individual Scores */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mb-3">
                <div className="flex items-center space-x-1 text-xs">
                  <Thermometer className="h-3 w-3 text-red-500" />
                  <span>Temp: {crop.temperatureScore}%</span>
                </div>
                <div className="flex items-center space-x-1 text-xs">
                  <Droplets className="h-3 w-3 text-blue-500" />
                  <span>Humidity: {crop.humidityScore}%</span>
                </div>
                <div className="flex items-center space-x-1 text-xs">
                  <CloudRain className="h-3 w-3 text-green-500" />
                  <span>Rain: {crop.rainfallScore}%</span>
                </div>
                <div className="flex items-center space-x-1 text-xs">
                  <Wind className="h-3 w-3 text-gray-500" />
                  <span>Wind: {crop.windScore}%</span>
                </div>
                <div className="flex items-center space-x-1 text-xs">
                  <BookOpen className="h-3 w-3 text-purple-500" />
                  <span>Season: {crop.seasonalScore}%</span>
                </div>
              </div>

              {/* Recommendations */}
              {crop.recommendations.length > 0 && (
                <div className="mb-2">
                  <h5 className="text-sm font-medium text-green-700 mb-1">Recommendations:</h5>
                  <ul className="text-xs text-green-600 space-y-1">
                    {crop.recommendations.slice(0, 2).map((rec, idx) => (
                      <li key={idx} className="flex items-start space-x-1">
                        <span className="text-green-500 mt-1">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Risk Factors */}
              {crop.riskFactors.length > 0 && (
                <div>
                  <h5 className="text-sm font-medium text-red-700 mb-1">Risk Factors:</h5>
                  <ul className="text-xs text-red-600 space-y-1">
                    {crop.riskFactors.slice(0, 2).map((risk, idx) => (
                      <li key={idx} className="flex items-start space-x-1">
                        <AlertTriangle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Category Filter */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Category:</label>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
        >
          <option value="all">All Categories</option>
          <option value="planting">Planting</option>
          <option value="harvesting">Harvesting</option>
          <option value="irrigation">Irrigation</option>
          <option value="pest_control">Pest Control</option>
          <option value="weather_impact">Weather Impact</option>
        </select>
      </div>

      {/* Current Insight */}
      {currentInsight && (
        <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Sprout className="h-5 w-5 text-green-600" />
              <h3 className="font-medium text-green-800">Today's Crop Insight</h3>
            </div>
            <button
              onClick={handleRefreshInsight}
              className="p-1 hover:bg-green-100 rounded-full transition-colors"
            >
              <RefreshCw className="h-4 w-4 text-green-600" />
            </button>
          </div>
          
          <div className="mb-3">
            <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full mb-2">
              {currentInsight.cropName}
            </span>
            <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full ml-2">
              {currentInsight.category.replace('_', ' ')}
            </span>
          </div>
          
          <p className="text-sm text-green-700 mb-2">{currentInsight.insight}</p>
          <p className="text-xs text-green-600">
            <strong>Relevance:</strong> {currentInsight.relevance}
          </p>
        </div>
      )}



      {/* Category-specific Insights */}
      {selectedCategory !== 'all' && insights.length > 1 && (
        <div>
          <h3 className="text-lg font-medium text-gray-800 mb-3">
            {selectedCategory.replace('_', ' ').charAt(0).toUpperCase() + selectedCategory.replace('_', ' ').slice(1)} Insights
          </h3>
          <div className="space-y-3">
            {insights.slice(1).map((insight, index) => (
              <div key={index} className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-sm font-medium text-blue-800">{insight.cropName}</span>
                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                    {insight.category.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-sm text-blue-700 mb-2">{insight.insight}</p>
                <p className="text-xs text-blue-600">
                  <strong>Relevance:</strong> {insight.relevance}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Farming Tips */}
      <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
        <div className="flex items-center space-x-2 mb-2">
          <Sprout className="h-4 w-4 text-yellow-600" />
          <h4 className="font-medium text-yellow-800">Farming Tips</h4>
        </div>
        <ul className="text-sm text-yellow-700 space-y-1">
          <li>• Monitor weather forecasts regularly for optimal planting times</li>
          <li>• Use crop rotation to maintain soil fertility</li>
          <li>• Implement water conservation practices during dry seasons</li>
          <li>• Choose crops suitable for your region's climate</li>
        </ul>
      </div>
    </div>
  );
}