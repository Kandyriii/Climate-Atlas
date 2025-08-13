import { CropInsight } from '../types';

export const commonKenyanCrops = [
  'Maize', 'Beans', 'Potatoes', 'Sweet Potatoes', 'Cassava',
  'Sorghum', 'Millet', 'Rice', 'Wheat', 'Barley',
  'Coffee', 'Tea', 'Sugarcane', 'Cotton', 'Tobacco',
  'Tomatoes', 'Onions', 'Cabbage', 'Kale (Sukuma Wiki)', 'Spinach',
  'Carrots', 'Peas', 'Green Beans', 'Cucumber', 'Pumpkin',
  'Bananas', 'Mangoes', 'Oranges', 'Pineapples', 'Avocados',
  'Papaya', 'Watermelon', 'Passion Fruit', 'Guava', 'Lemons',
  'Ginger', 'Turmeric', 'Garlic', 'Chili Peppers', 'Coriander'
];

export const cropInsights: CropInsight[] = [
  {
    id: '1',
    cropName: 'Maize',
    insight: 'Plant maize when soil temperature reaches 10°C. Early planting (March-April) reduces risk of drought stress.',
    category: 'planting',
    relevance: 'High rainfall areas (1000-1500mm annually)'
  },
  {
    id: '2',
    cropName: 'Beans',
    insight: 'Intercrop beans with maize for better soil fertility and pest control. Plant 2-3 weeks after maize.',
    category: 'planting',
    relevance: 'Medium altitude areas (1200-2000m)'
  },
  {
    id: '3',
    cropName: 'Coffee',
    insight: 'Coffee requires 1500-2000mm annual rainfall. Prune annually for better yield and disease control.',
    category: 'planting',
    relevance: 'High altitude areas (1400-2000m)'
  },
  {
    id: '4',
    cropName: 'Tea',
    insight: 'Tea thrives in acidic soils (pH 4.5-5.5). Regular plucking every 7-10 days maintains quality.',
    category: 'harvesting',
    relevance: 'High rainfall areas (1500-2500mm annually)'
  },
  {
    id: '5',
    cropName: 'Tomatoes',
    insight: 'Use drip irrigation to prevent fungal diseases. Stake plants for better air circulation.',
    category: 'irrigation',
    relevance: 'Medium altitude areas (1000-1800m)'
  },
  {
    id: '6',
    cropName: 'Bananas',
    insight: 'Bananas need consistent moisture. Mulch around plants to retain soil moisture and suppress weeds.',
    category: 'irrigation',
    relevance: 'Low altitude areas (0-1200m)'
  },
  {
    id: '7',
    cropName: 'Potatoes',
    insight: 'Plant potatoes in well-drained soil. Avoid planting in same field for 3-4 years to prevent disease.',
    category: 'pest_control',
    relevance: 'High altitude areas (1500-2500m)'
  },
  {
    id: '8',
    cropName: 'Sugarcane',
    insight: 'Sugarcane is drought-tolerant but responds well to irrigation. Harvest when 12-18 months old.',
    category: 'harvesting',
    relevance: 'Low altitude areas (0-1500m)'
  },
  {
    id: '9',
    cropName: 'Kale (Sukuma Wiki)',
    insight: 'Kale is highly nutritious and drought-resistant. Harvest outer leaves regularly for continuous production.',
    category: 'harvesting',
    relevance: 'All altitude areas'
  },
  {
    id: '10',
    cropName: 'Mangoes',
    insight: 'Mangoes need dry weather during flowering. Prune after harvest to maintain tree shape and size.',
    category: 'weather_impact',
    relevance: 'Low altitude areas (0-1200m)'
  }
];

export const getRandomCropInsight = (): CropInsight => {
  const randomIndex = Math.floor(Math.random() * cropInsights.length);
  return cropInsights[randomIndex];
};

export const getCropInsightsByCategory = (category: string): CropInsight[] => {
  return cropInsights.filter(insight => insight.category === category);
};

export const getCropInsightsByCrop = (cropName: string): CropInsight[] => {
  return cropInsights.filter(insight => 
    insight.cropName.toLowerCase().includes(cropName.toLowerCase())
  );
};

