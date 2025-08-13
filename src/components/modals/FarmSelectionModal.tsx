import React, { useState } from 'react';
import { X, Search, MapPin } from 'lucide-react';
import { KenyanCounty } from '../../types';
import { kenyanCounties } from '../../data/kenyanCounties';

interface FarmSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCounty: (county: KenyanCounty) => void;
}

export default function FarmSelectionModal({ 
  isOpen, 
  onClose, 
  onSelectCounty
}: FarmSelectionModalProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCounties = kenyanCounties.filter(county =>
    county.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    county.region.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[80vh] overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold">Select Kenyan County</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search counties..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Counties List */}
        <div className="flex-1 overflow-y-auto max-h-96">
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredCounties.map((county) => (
                <button
                  key={county.id}
                  onClick={() => onSelectCounty(county)}
                  className="w-full text-left p-4 hover:bg-blue-50 rounded-lg border border-gray-200 transition-colors hover:border-blue-300"
                >
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-5 w-5 text-blue-600 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">{county.name}</h3>
                      <p className="text-sm text-gray-600">{county.region}</p>
                      <p className="text-xs text-gray-500">
                        Population: {county.population.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}