import React from 'react';
import { Sprout, BookOpen, TrendingUp, AlertTriangle } from 'lucide-react';

export default function FarmingTips() {
  return (
    <div>
      <h3 className="text-lg font-semibold mb-3 flex items-center">
        <BookOpen className="h-5 w-5 mr-2 text-blue-600" />
        Farming Tips
      </h3>
      
      <div className="space-y-4">
        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <Sprout className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-medium text-green-800 mb-1">Optimal Planting Times</h4>
              <p className="text-xs text-green-700">Monitor weather forecasts for optimal planting windows. Early planting reduces drought stress risk.</p>
            </div>
          </div>
        </div>

        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <TrendingUp className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-medium text-blue-800 mb-1">Crop Rotation</h4>
              <p className="text-xs text-blue-700">Implement crop rotation to maintain soil fertility and reduce pest pressure.</p>
            </div>
          </div>
        </div>

        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-medium text-yellow-800 mb-1">Water Conservation</h4>
              <p className="text-xs text-yellow-700">Use drip irrigation and mulching to conserve water during dry seasons.</p>
            </div>
          </div>
        </div>

        <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <Sprout className="h-4 w-4 text-purple-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-medium text-purple-800 mb-1">Soil Health</h4>
              <p className="text-xs text-purple-700">Regular soil testing and organic matter addition improves crop yields.</p>
            </div>
          </div>
        </div>

        <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <BookOpen className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-medium text-orange-800 mb-1">Pest Management</h4>
              <p className="text-xs text-orange-700">Use integrated pest management combining biological and chemical controls.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
        <p className="text-xs text-gray-600 text-center">
          Tips are updated based on current weather conditions and seasonal best practices
        </p>
      </div>
    </div>
  );
}


