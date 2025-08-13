import React, { useEffect, useRef, useState } from 'react';
import { Map as OLMap } from 'ol';
import { MapPin } from 'lucide-react';
import 'ol/ol.css';
import { createMap } from '../utils/mapUtils';
import { getCountyCoordinates, CountyLocation } from '../utils/locationUtils';
import { KenyanCounty } from '../types';
import { fromLonLat } from 'ol/proj';

export default function WeatherMap({ selectedCounty }: { selectedCounty: KenyanCounty | null }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<OLMap | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [countyLocation, setCountyLocation] = useState<CountyLocation | null>(null);

  useEffect(() => {
    const initializeMap = async () => {
      try {
        if (mapRef.current && !mapInstanceRef.current) {
          // Always start with Kenya overview using bounding box
          mapInstanceRef.current = createMap(mapRef.current);
          
          // Wait for the map to be fully loaded
          mapInstanceRef.current.once('loadend', () => {
            setMapReady(true);
            console.log('Map is ready - Kenya overview loaded');
          });
        }
      } catch (error) {
        console.error('Error initializing map:', error);
      }
    };

    initializeMap();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setTarget('');
        mapInstanceRef.current = null;
      }
    };
  }, []); // Only run once on mount

  // When selectedCounty changes, get coordinates and zoom to location using bounding box
  useEffect(() => {
    const getCoordinatesAndZoom = async () => {
      if (selectedCounty && mapReady && mapInstanceRef.current) {
        console.log('Getting coordinates and bounding box for:', selectedCounty.name);
        
        // Get real coordinates and bounding box for the county
        const location = await getCountyCoordinates(selectedCounty.name);
        
        if (location) {
          setCountyLocation(location);
          console.log('Got county location:', location);
          
          const view = mapInstanceRef.current.getView();
          
          // Transform bounding box coordinates to map projection
          const extent = fromLonLat(location.boundingBox.slice(0, 2)).concat(fromLonLat(location.boundingBox.slice(2, 4)));
          
          console.log('Zooming to county bounding box:', location.boundingBox);
          console.log('Transformed extent:', extent);
          
          // Use view.fit() with bounding box for smooth zoom
          view.fit(extent, {
            duration: 1500,
            padding: [50, 50, 50, 50],
            easing: (t) => t * (2 - t) // Smooth easing function
          });
        } else {
          console.error('Could not get coordinates for:', selectedCounty.name);
        }
      } else if (!selectedCounty && mapReady && mapInstanceRef.current) {
        // Reset to Kenya overview when no county is selected
        console.log('Resetting to Kenya overview');
        setCountyLocation(null);
        
        const view = mapInstanceRef.current.getView();
        const kenyaBoundingBox: [number, number, number, number] = [33.909821, -4.677504, 41.899578, 5.506];
        const extent = fromLonLat(kenyaBoundingBox.slice(0, 2)).concat(fromLonLat(kenyaBoundingBox.slice(2, 4)));
        
        view.fit(extent, {
          duration: 1500,
          padding: [50, 50, 50, 50],
          easing: (t) => t * (2 - t)
        });
      }
    };

    getCoordinatesAndZoom();
  }, [selectedCounty, mapReady]);

  const handleCenterMap = () => {
    if (mapInstanceRef.current && countyLocation) {
      const view = mapInstanceRef.current.getView();
      
      // Transform bounding box coordinates to map projection
      const extent = fromLonLat(countyLocation.boundingBox.slice(0, 2)).concat(fromLonLat(countyLocation.boundingBox.slice(2, 4)));
      
      console.log('Centering map on county bounding box:', countyLocation.boundingBox);
      
      // Use view.fit() with bounding box for smooth zoom
      view.fit(extent, {
        duration: 1200,
        padding: [50, 50, 50, 50],
        easing: (t) => {
          // Elastic bounce effect
          if (t < 0.5) {
            return 2 * t * t;
          } else {
            return -1 + (4 - 2 * t) * t;
          }
        }
      });
    }
  };

  return (
    <div className="h-full">
      <h2 className="text-xl font-semibold mb-4">Weather Map</h2>
      <div className="relative h-[calc(100%-2rem)] bg-gray-100 rounded-lg overflow-hidden">
        <div 
          id="map" 
          ref={mapRef} 
          className="absolute inset-0 w-full h-full"
          style={{ background: '#f3f4f6' }}
        />
        {selectedCounty && (
          <div className="absolute bottom-4 right-4 space-y-2">
            <button 
              onClick={handleCenterMap}
              className="flex items-center space-x-2 bg-white px-3 py-2 rounded-lg shadow-lg hover:bg-blue-50 hover:shadow-xl transition-all duration-200 transform hover:scale-105 active:scale-95 border border-gray-200"
            >
              <MapPin className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-gray-700">Center Map</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}