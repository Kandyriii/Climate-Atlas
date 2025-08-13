import { Map, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import { fromLonLat } from 'ol/proj';
import { easeOut } from 'ol/easing';
import { Coordinates } from './locationUtils';

export const createMap = (target: string | HTMLElement): Map => {
  // Create base map layer
  const baseLayer = new TileLayer({
    source: new OSM({
      attributions: []  // Remove default attributions for cleaner look
    })
  });

  // Kenya bounding box: [minLon, minLat, maxLon, maxLat]
  const kenyaBoundingBox: [number, number, number, number] = [33.909821, -4.677504, 41.899578, 5.506];
  
  // Create and return the map instance - always start with Kenya overview
  const map = new Map({
    target,
    layers: [baseLayer],
    view: new View({
      center: fromLonLat([37.9062, -1.2921]), // Temporary center, will be overridden
      zoom: 6, // Temporary zoom, will be overridden
      minZoom: 2,
      maxZoom: 19,
      enableRotation: false, // Disable rotation for better UX
      smoothExtentConstraint: true // Smooth constraint transitions
    }),
    controls: []  // Remove default controls for custom styling
  });

  // Ensure the map is properly rendered
  map.updateSize();

  // Fit to Kenya bounding box after map is ready
  setTimeout(() => {
    const view = map.getView();
    const extent = fromLonLat(kenyaBoundingBox.slice(0, 2)).concat(fromLonLat(kenyaBoundingBox.slice(2, 4)));
    
    console.log('Loading Kenya overview with bounding box:', kenyaBoundingBox);
    console.log('Transformed extent:', extent);
    
    view.fit(extent, {
      duration: 1500,
      padding: [50, 50, 50, 50],
      easing: easeOut
    });
  }, 100);

  return map;
};

export const createKenyaOverviewMap = (target: string | HTMLElement): Map => {
  // Create base map layer
  const baseLayer = new TileLayer({
    source: new OSM({
      attributions: []
    })
  });

  // Kenya center coordinates - using proper longitude, latitude order
  const kenyaCenter = [37.9062, -1.2921]; // [longitude, latitude]
  
  const map = new Map({
    target,
    layers: [baseLayer],
    view: new View({
      center: fromLonLat(kenyaCenter),
      zoom: 6, // Zoom level to show all of Kenya
      minZoom: 2,
      maxZoom: 19
    }),
    controls: []
  });

  // Ensure the map is properly rendered
  map.updateSize();
  
  return map;
};