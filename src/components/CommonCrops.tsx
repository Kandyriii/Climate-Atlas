import React from 'react';
import { BookOpen } from 'lucide-react';
import { commonKenyanCrops } from '../data/kenyanCrops';

export default function CommonCrops() {
  return (
    <div>
      <h3 className="text-lg font-medium text-gray-800 mb-3 flex items-center">
        <BookOpen className="h-5 w-5 mr-2 text-blue-600" />
        Common Crops in Kenya
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {commonKenyanCrops.slice(0, 20).map((crop, index) => (
          <div
            key={index}
            className="px-3 py-2 bg-gray-50 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            {crop}
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-500 mt-2">
        Showing 20 of {commonKenyanCrops.length} common crops
      </p>
    </div>
  );
}


