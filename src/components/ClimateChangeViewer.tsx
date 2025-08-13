import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Map as OLMap, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import ImageLayer from 'ol/layer/Image';
import VectorLayer from 'ol/layer/Vector';
import { OSM, ImageStatic, Vector as VectorSource } from 'ol/source';
import { Style, Fill, Stroke, Text, Circle } from 'ol/style';
import { fromLonLat, transformExtent } from 'ol/proj';
import { easeOut } from 'ol/easing';
import Feature from 'ol/Feature';
import Point from 'ol/geom/Point';
import { Thermometer, CloudRain, Sun, Wind, Info, Layers, Download, FileText, BarChart3, Calendar, MapPin, AlertTriangle, LogIn, User, LogOut } from 'lucide-react';
import 'ol/ol.css';
import jsPDF from 'jspdf';
import { getWeatherData } from '../services/weatherService';
import { kenyanCounties } from '../data/kenyanCounties';
import { commonKenyanCrops, cropInsights } from '../data/kenyanCrops';
import { cropWeatherRequirements } from '../data/cropWeatherRequirements';
import { useAuth } from '../context/AuthContext';
import AuthModal from './modals/AuthModal';

interface ClimateVariable {
  id: string;
  name: string;
  category: 'temperature' | 'precipitation' | 'other';
  unit: string;
  minValue: number;
  maxValue: number;
  colorScale: string[];
  datasetUrl: string;
  opacity: number;
}

interface HeatmapLayer {
  id: string;
  layer: VectorLayer<VectorSource>;
  data: any[];
  isVisible: boolean;
}

interface ClimateData {
  variable: string;
  scenario: string;
  year: string;
  data: any; // Raster data
}

interface Observation {
  id: string;
  type: string;
  county: string;
  date: string;
  description: string;
  severity: string;
  confidence: string;
  evidence: string;
  status: string;
  verifications: number;
  rejections: number;
  totalVotes: number;
  userVotes: Record<string, 'verify' | 'reject'>; // Track each user's vote
}

// Mock dataset URLs - in real implementation, these would be actual API endpoints
const CLIMATE_VARIABLES: ClimateVariable[] = [
  // Temperature variables
  { id: 'avg_max_temp', name: 'Average Max Temp', category: 'temperature', unit: '°C', minValue: 15, maxValue: 40, colorScale: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffcc', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026'], datasetUrl: '/api/climate/temperature/max', opacity: 0.7 },
  { id: 'avg_min_temp', name: 'Average Min Temp', category: 'temperature', unit: '°C', minValue: 5, maxValue: 25, colorScale: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffcc', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026'], datasetUrl: '/api/climate/temperature/min', opacity: 0.7 },
  { id: 'days_tavg_20', name: 'Days where Tavg > 20°C', category: 'temperature', unit: 'days', minValue: 0, maxValue: 365, colorScale: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffcc', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026'], datasetUrl: '/api/climate/temperature/days_avg_20', opacity: 0.7 },
  { id: 'days_tmax_30', name: 'Days where Tmax > 30°C', category: 'temperature', unit: 'days', minValue: 0, maxValue: 365, colorScale: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffcc', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026'], datasetUrl: '/api/climate/temperature/days_max_30', opacity: 0.7 },
  { id: 'days_tmax_38', name: 'Days where Tmax > 38°C', category: 'temperature', unit: 'days', minValue: 0, maxValue: 365, colorScale: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffcc', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026'], datasetUrl: '/api/climate/temperature/days_max_38', opacity: 0.7 },
  
  // Precipitation variables
  { id: 'avg_annual_precip', name: 'Average Annual Precipitation', category: 'precipitation', unit: 'mm', minValue: 200, maxValue: 2000, colorScale: ['#d73027', '#f46d43', '#fdae61', '#fee090', '#ffffcc', '#e0f3f8', '#abd9e9', '#74add1', '#4575b4', '#313695'], datasetUrl: '/api/climate/precipitation/annual', opacity: 0.7 },
  { id: 'avg_daily_rain_intensity', name: 'Average Daily Rain Intensity', category: 'precipitation', unit: 'mm/day', minValue: 0, maxValue: 50, colorScale: ['#d73027', '#f46d43', '#fdae61', '#fee090', '#ffffcc', '#e0f3f8', '#abd9e9', '#74add1', '#4575b4', '#313695'], datasetUrl: '/api/climate/precipitation/daily_intensity', opacity: 0.7 },
  { id: 'avg_highest_1day_precip', name: 'Average Highest 1-day Precipitation', category: 'precipitation', unit: 'mm', minValue: 10, maxValue: 200, colorScale: ['#d73027', '#f46d43', '#fdae61', '#fee090', '#ffffcc', '#e0f3f8', '#abd9e9', '#74add1', '#4575b4', '#313695'], datasetUrl: '/api/climate/precipitation/highest_1day', opacity: 0.7 },
  { id: 'avg_highest_5day_precip', name: 'Average Highest 5-day Precipitation', category: 'precipitation', unit: 'mm', minValue: 50, maxValue: 500, colorScale: ['#d73027', '#f46d43', '#fdae61', '#fee090', '#ffffcc', '#e0f3f8', '#abd9e9', '#74add1', '#4575b4', '#313695'], datasetUrl: '/api/climate/precipitation/highest_5day', opacity: 0.7 },
  { id: 'avg_wet_days', name: 'Average Number of Wet Days', category: 'precipitation', unit: 'days', minValue: 30, maxValue: 200, colorScale: ['#d73027', '#f46d43', '#fdae61', '#fee090', '#ffffcc', '#e0f3f8', '#abd9e9', '#74add1', '#4575b4', '#313695'], datasetUrl: '/api/climate/precipitation/wet_days', opacity: 0.7 },
  { id: 'avg_wet_periods', name: 'Average Number of Wet Periods', category: 'precipitation', unit: 'periods', minValue: 2, maxValue: 20, colorScale: ['#d73027', '#f46d43', '#fdae61', '#fee090', '#ffffcc', '#e0f3f8', '#abd9e9', '#74add1', '#4575b4', '#313695'], datasetUrl: '/api/climate/precipitation/wet_periods', opacity: 0.7 },
  { id: 'avg_dry_periods', name: 'Average Number of Dry Periods', category: 'precipitation', unit: 'periods', minValue: 2, maxValue: 20, colorScale: ['#d73027', '#f46d43', '#fdae61', '#fee090', '#ffffcc', '#e0f3f8', '#abd9e9', '#74add1', '#4575b4', '#313695'], datasetUrl: '/api/climate/precipitation/dry_periods', opacity: 0.7 },
  { id: 'max_consecutive_wet_days', name: 'Largest Number of Consecutive Wet Days', category: 'precipitation', unit: 'days', minValue: 5, maxValue: 100, colorScale: ['#d73027', '#f46d43', '#fdae61', '#fee090', '#ffffcc', '#e0f3f8', '#abd9e9', '#74add1', '#4575b4', '#313695'], datasetUrl: '/api/climate/precipitation/consecutive_wet', opacity: 0.7 },
  { id: 'max_consecutive_dry_days', name: 'Largest Number of Consecutive Dry Days', category: 'precipitation', unit: 'days', minValue: 10, maxValue: 200, colorScale: ['#d73027', '#f46d43', '#fdae61', '#fee090', '#ffffcc', '#e0f3f8', '#abd9e9', '#74add1', '#4575b4', '#313695'], datasetUrl: '/api/climate/precipitation/consecutive_dry', opacity: 0.7 },
  
  // Other variables
  { id: 'actual_evapotranspiration', name: 'Actual Evapotranspiration', category: 'other', unit: 'mm/year', minValue: 500, maxValue: 1500, colorScale: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffcc', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026'], datasetUrl: '/api/climate/other/evapotranspiration', opacity: 0.7 },
  { id: 'relative_humidity', name: 'Relative Humidity', category: 'other', unit: '%', minValue: 30, maxValue: 90, colorScale: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffcc', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026'], datasetUrl: '/api/climate/other/humidity', opacity: 0.7 },
  { id: 'potential_evapotranspiration', name: 'Potential Evapotranspiration', category: 'other', unit: 'mm/year', minValue: 800, maxValue: 2000, colorScale: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffcc', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026'], datasetUrl: '/api/climate/other/potential_evapotranspiration', opacity: 0.7 },
  { id: 'mean_sunshine_duration', name: 'Mean Daily Sunshine Duration', category: 'other', unit: 'h', minValue: 4, maxValue: 12, colorScale: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffcc', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026'], datasetUrl: '/api/climate/other/sunshine', opacity: 0.7 },
  { id: 'avg_wind_speed', name: 'Average Wind Speed', category: 'other', unit: 'm/s', minValue: 1, maxValue: 8, colorScale: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffcc', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026'], datasetUrl: '/api/climate/other/wind_speed', opacity: 0.7 },
];

const SCENARIOS = ['RCP 4.5', 'RCP 8.5'];
const YEARS = ['Current', '2050', '2080'];

export default function ClimateChangeViewer({ onNavigate }: { onNavigate: (page: 'overview' | 'advisory' | 'reports' | 'observations') => void }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<OLMap | null>(null);
  const [selectedVariables, setSelectedVariables] = useState<Set<string>>(new Set());
  const [selectedScenario, setSelectedScenario] = useState<string>('RCP 4.5');
  const [selectedYear, setSelectedYear] = useState<string>('Current');
  const [hoverInfo, setHoverInfo] = useState<{ x: number; y: number; value: string } | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [heatmapLayers, setHeatmapLayers] = useState<Map<string, HeatmapLayer>>(new Map());
  const [dataCache, setDataCache] = useState<Map<string, any>>(new Map());
  const [currentPage, setCurrentPage] = useState<'overview' | 'reports' | 'observations'>('overview');
  const [selectedCountyForReports, setSelectedCountyForReports] = useState<string>('');
  const [weatherReportData, setWeatherReportData] = useState<any>(null);
  const [cropReportData, setCropReportData] = useState<any>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  // Verification competition state - start with realistic numbers
  const [verificationStats, setVerificationStats] = useState({
    total: 0,
    verified: 0,
    rejected: 0,
    pending: 0
  });

  // Observation form state
  const [observationForm, setObservationForm] = useState({
    type: '',
    county: '',
    date: new Date().toISOString().split('T')[0], // Always start with today's date
    description: '',
    severity: 'medium',
    confidence: 'high',
    evidence: 'visual'
  });

  // Observation submission state
  const [isSubmittingObservation, setIsSubmittingObservation] = useState(false);
  const [observationMessage, setObservationMessage] = useState('');
  
  // Top verifiers - start empty
  const [topVerifiers, setTopVerifiers] = useState<Array<{
    id: string;
    name: string;
    verified: number;
    rejected: number;
    rank: number;
  }>>([]);

  // Recent activity - start empty
  const [recentActivities, setRecentActivities] = useState<Array<{
    id: string;
    type: 'verify' | 'reject' | 'submit';
    userName: string;
    observationType: string;
    timestamp: Date;
  }>>([]);

  // Track generated reports for each climate variable
  const [generatedReports, setGeneratedReports] = useState<Record<string, boolean>>({});

  // Individual observation verification state - start with empty list
  const [observations, setObservations] = useState<Observation[]>([]);
  
  // Authentication
  const { user, isAuthenticated, login, register, logout, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (mapRef.current && !mapInstanceRef.current) {
      initializeMap();
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setTarget('');
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update heatmap layers when selected variables change
  useEffect(() => {
    updateHeatmapLayers();
  }, [selectedVariables, selectedScenario, selectedYear]);

  // Handle navigation
  const handleNavigate = (page: 'overview' | 'reports' | 'observations') => {
    setCurrentPage(page);
    onNavigate(page);
  };

  // Authentication handlers
  const handleLogin = async (email: string, password: string) => {
    await login({ email, password });
    setShowAuthModal(false);
  };

  const handleRegister = async (userData: any) => {
    await register(userData);
    setShowAuthModal(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      // Show success message
      alert('Successfully logged out! Please login again to continue.');
    } catch (error) {
      console.error('Logout error:', error);
      alert('Logout failed. Please try again.');
    }
  };

  // Handle verification actions
  const handleObservationInputChange = (field: string, value: string) => {
    setObservationForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Helper function to format time ago
  const getTimeAgo = (timestamp: Date): string => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - timestamp.getTime()) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds} sec ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} min ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hour ago`;
    return `${Math.floor(diffInSeconds / 86400)} day ago`;
  };

  const handleSubmitObservation = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    if (!observationForm.type || !observationForm.county || !observationForm.description) {
      setObservationMessage('Please fill in all required fields');
      return;
    }

    setIsSubmittingObservation(true);
    setObservationMessage('');

    try {
      // Create new observation locally (no database)
      const newObservation: Observation = {
        id: `obs-${Date.now()}`,
        type: observationForm.type,
        county: observationForm.county,
        date: observationForm.date,
        description: observationForm.description,
        severity: observationForm.severity,
        confidence: observationForm.confidence,
        evidence: observationForm.evidence,
        status: 'pending',
        verifications: 0,
        rejections: 0,
        totalVotes: 0,
        userVotes: {} // Start with no user votes
      };

              // Add to local state
        setObservations(prev => [newObservation, ...prev]);
        
        // Update verification stats
        setVerificationStats(prev => ({
          ...prev,
          total: prev.total + 1,
          pending: prev.pending + 1
        }));

        // Add to recent activities
        if (user) {
          // Ensure we have proper user names
          let userName = 'Unknown User';
          
          if (user.firstName && user.lastName) {
            userName = `${user.firstName} ${user.lastName}`;
          } else if (user.email) {
            // Extract name from email if available
            const emailName = user.email.split('@')[0];
            userName = emailName.charAt(0).toUpperCase() + emailName.slice(1);
          }
          
          setRecentActivities(prev => [{
            id: `activity-${Date.now()}`,
            type: 'submit',
            userName: userName,
            observationType: observationForm.type,
            timestamp: new Date()
          }, ...prev.slice(0, 9)]); // Keep only last 10 activities
        }

              // Clear form
        setObservationForm({
          type: '',
          county: '',
          date: new Date().toISOString().split('T')[0], // Reset to today's date
          description: '',
          severity: 'medium',
          confidence: 'high',
          evidence: 'visual'
        });

      setObservationMessage('Observation submitted successfully!');
      
      // Clear message after 3 seconds
      setTimeout(() => setObservationMessage(''), 3000);

    } catch (error) {
      setObservationMessage('Failed to submit observation. Please try again.');
    } finally {
      setIsSubmittingObservation(false);
    }
  };

  const handleVerifyObservation = (observationId: string, action: 'verify' | 'reject') => {
    if (!user) return;
    
    const userId = user.id;
    
    // Update individual observation verification counts
    setObservations(prev => prev.map(obs => {
      if (obs.id === observationId) {
        const currentUserVote = obs.userVotes[userId];
        let newVerifications = obs.verifications;
        let newRejections = obs.rejections;
        
        // Handle user's previous vote (if any)
        if (currentUserVote === 'verify') {
          newVerifications -= 1; // Remove previous verify vote
        } else if (currentUserVote === 'reject') {
          newRejections -= 1; // Remove previous reject vote
        }
        
        // Add new vote
        if (action === 'verify') {
          newVerifications += 1;
        } else {
          newRejections += 1;
        }
        
        const newTotalVotes = newVerifications + newRejections;
        
        // Update user votes
        const newUserVotes = {
          ...obs.userVotes,
          [userId]: action
        };
        
        // Determine new status based on vote ratio
        let newStatus = obs.status;
        if (newTotalVotes >= 3) { // Require at least 3 votes for status change
          const verificationRatio = newVerifications / newTotalVotes;
          if (verificationRatio >= 0.7) {
            newStatus = 'verified';
          } else if (verificationRatio <= 0.3) {
            newStatus = 'rejected';
          } else {
            newStatus = 'needs_review';
          }
        }
        
        return {
          ...obs,
          verifications: newVerifications,
          rejections: newRejections,
          totalVotes: newTotalVotes,
          status: newStatus,
          userVotes: newUserVotes
        };
      }
      return obs;
    }));
    
    // Update overall verification stats
    setVerificationStats(prev => {
      const currentStats = { ...prev };
      
      // Remove previous vote impact
      const currentObservation = observations.find(obs => obs.id === observationId);
      if (currentObservation) {
        const currentUserVote = currentObservation.userVotes[userId];
        if (currentUserVote === 'verify') {
          currentStats.verified -= 1;
        } else if (currentUserVote === 'reject') {
          currentStats.rejected -= 1;
        }
      }
      
      // Add new vote impact
      if (action === 'verify') {
        currentStats.verified += 1;
      } else {
        currentStats.rejected += 1;
      }
      
      return currentStats;
    });
    
    // Update top verifiers
    setTopVerifiers(prev => {
      const existingVerifier = prev.find(v => v.id === userId);
      
      if (existingVerifier) {
        // Update existing verifier
        return prev.map(v => {
          if (v.id === userId) {
            let verified = v.verified;
            let rejected = v.rejected;
            
            // Remove previous vote impact
            const currentObservation = observations.find(obs => obs.id === observationId);
            if (currentObservation) {
              const currentUserVote = currentObservation.userVotes[userId];
              if (currentUserVote === 'verify') {
                verified -= 1;
              } else if (currentUserVote === 'reject') {
                rejected -= 1;
              }
            }
            
            // Add new vote impact
            if (action === 'verify') {
              verified += 1;
            } else {
              rejected += 1;
            }
            
            return { ...v, verified, rejected };
          }
          return v;
        });
      } else {
        // Add new verifier
        // Ensure we have proper user names
        let verifierName = 'Unknown User';
        
        if (user.firstName && user.lastName) {
          verifierName = `${user.firstName} ${user.lastName}`;
        } else if (user.email) {
          // Extract name from email if available
          const emailName = user.email.split('@')[0];
          verifierName = emailName.charAt(0).toUpperCase() + emailName.slice(1);
        }
        
        const newVerifier = {
          id: userId,
          name: verifierName,
          verified: action === 'verify' ? 1 : 0,
          rejected: action === 'reject' ? 1 : 0,
          rank: prev.length + 1
        };
        
        return [...prev, newVerifier].sort((a, b) => (b.verified + b.rejected) - (a.verified + a.rejected));
      }
    });
    
    // Add to recent activities
    // Ensure we have proper user names
    let userName = 'Unknown User';
    
    if (user.firstName && user.lastName) {
      userName = `${user.firstName} ${user.lastName}`;
    } else if (user.email) {
      // Extract name from email if available
      const emailName = user.email.split('@')[0];
      userName = emailName.charAt(0).toUpperCase() + emailName.slice(1);
    }
    
    setRecentActivities(prev => [{
      id: `activity-${Date.now()}`,
      type: action,
      userName: userName,
      observationType: observations.find(obs => obs.id === observationId)?.type || 'Unknown',
      timestamp: new Date()
    }, ...prev.slice(0, 9)]); // Keep only last 10 activities

    // Show success message
    alert(`Observation ${action === 'verify' ? 'verified' : 'rejected'} successfully!`);
  };

  // Generate weather and crop reports for selected county
  const generateReports = async (countyName: string) => {
    setIsGeneratingReport(true);
    try {
      // Get weather data for the county
      const weatherData = await getWeatherData(countyName);
      setWeatherReportData(weatherData);

      // Generate crop insights for the county
      const countyCrops = commonKenyanCrops.slice(0, 10); // Top 10 crops
      const cropInsightsForCounty = cropInsights.filter(insight => 
        countyCrops.includes(insight.cropName)
      );
      
      setCropReportData({
        county: countyName,
        crops: countyCrops,
        insights: cropInsightsForCounty,
        requirements: cropWeatherRequirements.filter(req => 
          countyCrops.includes(req.cropName)
        )
      });

      setSelectedCountyForReports(countyName);
    } catch (error) {
      console.error('Error generating reports:', error);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Generate individual climate variable report
  const generateClimateVariableReport = async (variableId: string) => {
    try {
      const variable = CLIMATE_VARIABLES.find(v => v.id === variableId);
      if (!variable) return;

      // Mark report as generated
      setGeneratedReports(prev => ({ ...prev, [variableId]: true }));

      // Simulate report generation delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Generate the actual PDF report
      downloadClimateVariablePDF(variable);
    } catch (error) {
      console.error('Error generating climate variable report:', error);
    }
  };

  // Download individual climate variable PDF report
  const downloadClimateVariablePDF = (variable: any) => {
    const doc = new jsPDF();
    
    // Add cover page
    doc.setFillColor(41, 128, 185);
    doc.rect(0, 0, 210, 297, 'F');
    
    // Title
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('Climate Variable Report', 105, 80, { align: 'center' });
    
    // Variable name
    doc.setFontSize(18);
    doc.text(variable.name, 105, 110, { align: 'center' });
    
    // Category and details
    doc.setFontSize(14);
    doc.text(`Category: ${variable.category.charAt(0).toUpperCase() + variable.category.slice(1)}`, 105, 140, { align: 'center' });
    doc.text(`Unit: ${variable.unit}`, 105, 155, { align: 'center' });
    doc.text(`Range: ${variable.minValue} - ${variable.maxValue} ${variable.unit}`, 105, 170, { align: 'center' });
    
    // Date
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 200, { align: 'center' });
    
    // Add content page
    doc.addPage();
    
    // Page header
    doc.setFillColor(52, 73, 94);
    doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(variable.name, 20, 20);
    
    // Variable details
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    
    let yPos = 50;
    
    // Basic information
    doc.setFont('helvetica', 'bold');
    doc.text('Variable Information:', 20, yPos);
    yPos += 15;
    
    doc.setFont('helvetica', 'normal');
    doc.text(`• ID: ${variable.id}`, 25, yPos);
    yPos += 10;
    doc.text(`• Category: ${variable.category}`, 25, yPos);
    yPos += 10;
    doc.text(`• Unit: ${variable.unit}`, 25, yPos);
    yPos += 10;
    doc.text(`• Range: ${variable.minValue} - ${variable.maxValue} ${variable.unit}`, 25, yPos);
    yPos += 20;
    
    // Color scale information
    doc.setFont('helvetica', 'bold');
    doc.text('Color Scale:', 20, yPos);
    yPos += 15;
    
    doc.setFont('helvetica', 'normal');
    doc.text(`This variable uses a ${variable.colorScale.length}-step color scale for visualization.`, 25, yPos);
    yPos += 15;
    doc.text('The color progression helps identify patterns and trends in the data.', 25, yPos);
    yPos += 20;
    
    // Analysis section
    doc.setFont('helvetica', 'bold');
    doc.text('Data Analysis:', 20, yPos);
    yPos += 15;
    
    doc.setFont('helvetica', 'normal');
    doc.text(`• Minimum Value: ${variable.minValue} ${variable.unit}`, 25, yPos);
    yPos += 10;
    doc.text(`• Maximum Value: ${variable.maxValue} ${variable.unit}`, 25, yPos);
    yPos += 10;
    doc.text(`• Range: ${variable.maxValue - variable.minValue} ${variable.unit}`, 25, yPos);
    yPos += 20;
    
    // Footer
    doc.setFontSize(10);
    doc.setTextColor(128, 128, 128);
    doc.text('Climate Atlas Platform - Climate Variable Report', 105, 280, { align: 'center' });
    
    // Download the PDF
    doc.save(`${variable.name.replace(/\s+/g, '_')}_Report.pdf`);
  };

  // Generate and download PDF report
  const downloadPDFReport = () => {
    if (!weatherReportData || !cropReportData) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    let yPosition = 30;

    // Helper function to add a new page
    const addNewPage = () => {
      doc.addPage();
      yPosition = 30;
    };

    // Helper function to draw a colored box
    const drawColoredBox = (x: number, y: number, width: number, height: number, color: number[]) => {
      doc.setFillColor(color[0], color[1], color[2]);
      doc.rect(x, y, width, height, 'F');
    };

    // Helper function to draw a rounded rectangle (simulated with multiple rectangles)
    const drawRoundedBox = (x: number, y: number, width: number, height: number, color: number[]) => {
      doc.setFillColor(color[0], color[1], color[2]);
      doc.rect(x, y, width, height, 'F');
    };

    // Helper function to add section header
    const addSectionHeader = (text: string, y: number) => {
      // Rounded rectangle effect (simulated with multiple small rectangles)
      const headerWidth = pageWidth - 40;
      const headerHeight = 15;
      const cornerRadius = 3;
      
      // Main header background
      doc.setFillColor(52, 152, 219); // Same blue as UI
      doc.rect(20, y - 5, headerWidth, headerHeight, 'F');
      
      // Rounded corner effect (top-left and top-right)
      doc.setFillColor(255, 255, 255);
      doc.rect(20, y - 5, cornerRadius, cornerRadius, 'F');
      doc.rect(20 + headerWidth - cornerRadius, y - 5, cornerRadius, cornerRadius, 'F');
      
      // Text
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(text, 25, y + 4);
      
      // Reset text color
      doc.setTextColor(0, 0, 0);
      return y + 20;
    };

    // Helper function to add info card
    const addInfoCard = (title: string, value: string, unit: string, x: number, y: number, width: number, color: number[]) => {
      const cardHeight = 30;
      const cornerRadius = 3;
      
      // Card background with rounded corners
      doc.setFillColor(245, 245, 245); // Light gray background
      doc.rect(x, y, width, cardHeight, 'F');
      
      // Rounded corner effect (top-left and top-right)
      doc.setFillColor(255, 255, 255);
      doc.rect(x, y, cornerRadius, cornerRadius, 'F');
      doc.rect(x + width - cornerRadius, y, cornerRadius, cornerRadius, 'F');
      
      // Border with accent color
      doc.setDrawColor(color[0], color[1], color[2]);
      doc.setLineWidth(1);
      doc.rect(x, y, width, cardHeight);
      
      // Subtle shadow effect (simulated with light gray rectangles)
      doc.setFillColor(240, 240, 240);
      doc.rect(x + 2, y + 2, width, cardHeight, 'F');
      
      // Title
      doc.setTextColor(100, 100, 100);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(title, x + 8, y + 10);
      
      // Value
      doc.setTextColor(color[0], color[1], color[2]);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text(value, x + 8, y + 22);
      
      // Unit
      doc.setTextColor(150, 150, 150);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text(unit, x + 8 + doc.getTextWidth(value) + 3, y + 22);
    };

    // Page 1: Cover Page
    // Clean two-tone design matching the UI style
    const headerHeight = pageHeight * 0.4; // Top 40% for blue header
    
    // Blue header section (matching the UI style)
    doc.setFillColor(52, 152, 219); // Same blue as UI
    doc.rect(0, 0, pageWidth, headerHeight, 'F');
    
    // White content section
    doc.setFillColor(255, 255, 255);
    doc.rect(0, headerHeight, pageWidth, pageHeight - headerHeight, 'F');
    
    // Main title in the blue section
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(32);
    doc.setFont('helvetica', 'bold');
    doc.text('Weather & Crop', pageWidth / 2, headerHeight * 0.6, { align: 'center' });
    doc.text('Insights Report', pageWidth / 2, headerHeight * 0.8, { align: 'center' });
    
    // Subtitle in white section
    doc.setTextColor(60, 60, 60);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(`Generated for ${cropReportData.county} County`, pageWidth / 2, headerHeight + 40, { align: 'center' });
    
    // Date and additional info
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text(`Report Date: ${new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })}`, pageWidth / 2, headerHeight + 70, { align: 'center' });
    
    // Platform branding
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text('Climate Atlas Platform', pageWidth / 2, headerHeight + 100, { align: 'center' });
    
    // Decorative accent line
    doc.setDrawColor(52, 152, 219);
    doc.setLineWidth(3);
    doc.line(pageWidth * 0.2, headerHeight + 120, pageWidth * 0.8, headerHeight + 120);

    // Add new page for content
    addNewPage();

    // Page 2: Executive Summary
    yPosition = addSectionHeader('Executive Summary', yPosition);
    
    doc.setTextColor(60, 60, 60);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    
    const summaryText = `This comprehensive report provides detailed weather analysis and crop recommendations for ${cropReportData.county} County. The data includes current weather conditions, 7-day forecasts, and expert agricultural insights tailored to the region's climate patterns.`;
    
    // Text wrapping for summary
    const words = summaryText.split(' ');
    let line = '';
    for (const word of words) {
      const testLine = line + word + ' ';
      if (doc.getTextWidth(testLine) < pageWidth - 40) {
        line = testLine;
      } else {
        doc.text(line, 25, yPosition);
        yPosition += 6;
        line = word + ' ';
      }
    }
    if (line) {
      doc.text(line, 25, yPosition);
      yPosition += 6;
    }
    
    yPosition += 20;

    // Current Weather Section
    yPosition = addSectionHeader('Current Weather Conditions', yPosition);
    
    // Weather info cards in a grid
    const cardWidth = (pageWidth - 60) / 2;
    const cardHeight = 30;
    
    addInfoCard('Temperature', weatherReportData.current.temperature.toString(), '°C', 25, yPosition, cardWidth, [231, 76, 60]);
    addInfoCard('Humidity', weatherReportData.current.humidity.toString(), '%', 25 + cardWidth + 10, yPosition, cardWidth, [52, 152, 219]);
    
    yPosition += 40;
    
    addInfoCard('Wind Speed', weatherReportData.current.windSpeed.toString(), 'km/h', 25, yPosition, cardWidth, [46, 204, 113]);
    addInfoCard('Precipitation', weatherReportData.current.precipitation.toString(), 'mm', 25 + cardWidth + 10, yPosition, cardWidth, [155, 89, 182]);
    
    yPosition += 50;

    // Weather Description
    doc.setTextColor(60, 60, 60);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Current Conditions:', 25, yPosition);
    yPosition += 8;
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(weatherReportData.current.description, 25, yPosition);
    yPosition += 20;

    // Check if we need a new page for forecast
    if (yPosition > pageHeight - 100) {
      addNewPage();
    }

    // 7-Day Forecast Section
    yPosition = addSectionHeader('7-Day Weather Forecast', yPosition);
    
    // Create a table-like structure for forecast
    const forecastStartY = yPosition;
    const colWidth = (pageWidth - 50) / 3;
    
    // Table headers
    doc.setFillColor(52, 152, 219);
    doc.rect(25, forecastStartY, colWidth, 15, 'F');
    doc.rect(25 + colWidth, forecastStartY, colWidth, 15, 'F');
    doc.rect(25 + colWidth * 2, forecastStartY, colWidth, 15, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Date', 25 + colWidth/2, forecastStartY + 10, { align: 'center' });
    doc.text('Temperature', 25 + colWidth + colWidth/2, forecastStartY + 10, { align: 'center' });
    doc.text('Conditions', 25 + colWidth * 2 + colWidth/2, forecastStartY + 10, { align: 'center' });
    
    yPosition = forecastStartY + 20;
    
    // Forecast rows
    weatherReportData.forecast.forEach((day: any, index: number) => {
      if (yPosition > pageHeight - 60) {
        addNewPage();
        yPosition = 30;
      }
      
      const rowY = yPosition;
      const isEven = index % 2 === 0;
      
      // Row background
      if (isEven) {
        doc.setFillColor(248, 249, 250);
      } else {
        doc.setFillColor(255, 255, 255);
      }
      doc.rect(25, rowY, colWidth, 20, 'F');
      doc.rect(25 + colWidth, rowY, colWidth, 20, 'F');
      doc.rect(25 + colWidth * 2, rowY, colWidth, 20, 'F');
      
      // Borders
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.2);
      doc.rect(25, rowY, colWidth, 20);
      doc.rect(25 + colWidth, rowY, colWidth, 20);
      doc.rect(25 + colWidth * 2, rowY, colWidth, 20);
      
      // Content
      doc.setTextColor(60, 60, 60);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      
      const dateStr = day.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      doc.text(dateStr, 25 + colWidth/2, rowY + 12, { align: 'center' });
      
      const tempStr = `${day.highTemp}°C / ${day.lowTemp}°C`;
      doc.text(tempStr, 25 + colWidth + colWidth/2, rowY + 12, { align: 'center' });
      
      doc.text(day.description, 25 + colWidth * 2 + colWidth/2, rowY + 12, { align: 'center' });
      
      yPosition += 25;
    });
    
    yPosition += 20;

    // Check if we need a new page for crop insights
    if (yPosition > pageHeight - 120) {
      addNewPage();
    }

    // Crop Insights Section
    yPosition = addSectionHeader('Crop Recommendations & Insights', yPosition);
    
    // Crop insights in cards
    cropReportData.insights.slice(0, 6).forEach((insight: any, index: number) => {
      if (yPosition > pageHeight - 80) {
        addNewPage();
        yPosition = 30;
      }
      
      // Card background
      const cardColors = [
        [255, 193, 7],   // Yellow
        [40, 167, 69],   // Green
        [220, 53, 69],   // Red
        [23, 162, 184],  // Cyan
        [255, 123, 0],   // Orange
        [108, 117, 125]  // Gray
      ];
      
      const color = cardColors[index % cardColors.length];
      
      // Card header with rounded corners
      const cardHeaderWidth = pageWidth - 50;
      const cardHeaderHeight = 16;
      const cornerRadius = 4;
      
      // Main header background
      doc.setFillColor(color[0], color[1], color[2]);
      doc.rect(25, yPosition, cardHeaderWidth, cardHeaderHeight, 'F');
      
      // Rounded corner effect (top-left and top-right)
      doc.setFillColor(255, 255, 255);
      doc.rect(25, yPosition, cornerRadius, cornerRadius, 'F');
      doc.rect(25 + cardHeaderWidth - cornerRadius, yPosition, cornerRadius, cornerRadius, 'F');
      
      // Crop name
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(insight.cropName, 30, yPosition + 11);
      
      yPosition += 18;
      
      // Card content background with rounded corners
      const cardContentWidth = pageWidth - 50;
      const cardContentHeight = 30;
      
      doc.setFillColor(248, 249, 250);
      doc.rect(25, yPosition, cardContentWidth, cardContentHeight, 'F');
      
      // Border with rounded corners
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.5);
      doc.rect(25, yPosition, cardContentWidth, cardContentHeight);
      
      // Insight text
      doc.setTextColor(60, 60, 60);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      
      // Text wrapping for insight
      const insightWords = insight.insight.split(' ');
      let insightLine = '';
      let insightY = yPosition + 8;
      
      for (const word of insightWords) {
        const testLine = insightLine + word + ' ';
        if (doc.getTextWidth(testLine) < pageWidth - 70) {
          insightLine = testLine;
        } else {
          doc.text(insightLine, 30, insightY);
          insightY += 5;
          insightLine = word + ' ';
        }
      }
      if (insightLine) {
        doc.text(insightLine, 30, insightY);
      }
      
      // Relevance
      doc.setTextColor(100, 100, 100);
      doc.setFontSize(8);
      doc.text(`Relevance: ${insight.relevance}`, 30, yPosition + 20);
      
      yPosition += 35;
    });

    // Check if we need a new page for weather alerts
    if (yPosition > pageHeight - 100) {
      addNewPage();
    }

    // Weather Alerts Section
    if (weatherReportData.alerts.length > 0) {
      yPosition = addSectionHeader('Weather Alerts', yPosition);
      
      weatherReportData.alerts.forEach((alert: any, index: number) => {
        if (yPosition > pageHeight - 60) {
          addNewPage();
          yPosition = 30;
        }
        
        // Alert severity colors
        const severityColors = {
          'high': [220, 53, 69],    // Red
          'medium': [255, 193, 7],  // Yellow
          'low': [23, 162, 184]     // Blue
        };
        
        const color = severityColors[alert.severity as keyof typeof severityColors] || [100, 100, 100];
        
        // Alert header with rounded corners (matching UI style)
        const alertHeaderWidth = pageWidth - 50;
        const alertHeaderHeight = 18;
        const cornerRadius = 4;
        
        // Main alert header background
        doc.setFillColor(color[0], color[1], color[2]);
        doc.rect(25, yPosition, alertHeaderWidth, alertHeaderHeight, 'F');
        
        // Rounded corner effect (top-left and top-right)
        doc.setFillColor(255, 255, 255);
        doc.rect(25, yPosition, cornerRadius, cornerRadius, 'F');
        doc.rect(25 + alertHeaderWidth - cornerRadius, yPosition, cornerRadius, cornerRadius, 'F');
        
        // Alert type
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(alert.type, 30, yPosition + 12);
        
        // Severity badge with rounded corners
        const severityWidth = doc.getTextWidth(alert.severity.toUpperCase()) + 12;
        const badgeHeight = 14;
        
        // Badge background
        doc.setFillColor(255, 255, 255);
        doc.rect(pageWidth - 35 - severityWidth, yPosition + 2, severityWidth, badgeHeight, 'F');
        
        // Badge text
        doc.setTextColor(color[0], color[1], color[2]);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text(alert.severity.toUpperCase(), pageWidth - 30 - severityWidth/2, yPosition + 11, { align: 'center' });
        
        yPosition += 22;
        
        // Alert message background with rounded corners
        const messageWidth = pageWidth - 50;
        const messageHeight = 25;
        
        // Light background for message
        doc.setFillColor(255, 248, 248);
        doc.rect(25, yPosition, messageWidth, messageHeight, 'F');
        
        // Border with rounded corners
        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.5);
        doc.rect(25, yPosition, messageWidth, messageHeight);
        
        // Alert message
        doc.setTextColor(60, 60, 60);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        
        // Text wrapping for alert message
        const alertWords = alert.message.split(' ');
        let alertLine = '';
        let alertY = yPosition + 8;
        
        for (const word of alertWords) {
          const testLine = alertLine + word + ' ';
          if (doc.getTextWidth(testLine) < pageWidth - 70) {
            alertLine = testLine;
          } else {
            doc.text(alertLine, 30, alertY);
            alertY += 5;
            alertLine = word + ' ';
          }
        }
        if (alertLine) {
          doc.text(alertLine, 30, alertY);
        }
        
        yPosition += 30;
      });
    }

    // Footer on last page
    const footerY = pageHeight - 20;
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.5);
    doc.line(25, footerY, pageWidth - 25, footerY);
    
    doc.setTextColor(100, 100, 100);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated by Climate Atlas Platform - ${cropReportData.county} County`, pageWidth / 2, footerY + 10, { align: 'center' });

    // Save the PDF
    doc.save(`${cropReportData.county}_Weather_Crop_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const initializeMap = () => {
    if (!mapRef.current) return;

    // Kenya bounding box
    const kenyaExtent = transformExtent([33.909821, -4.677504, 41.899578, 5.506], 'EPSG:4326', 'EPSG:3857');
    
    const map = new OLMap({
      target: mapRef.current,
      layers: [
        new TileLayer({
          source: new OSM()
        })
      ],
      view: new View({
        center: fromLonLat([37.9062, -1.2921]),
        zoom: 6,
        extent: kenyaExtent,
        minZoom: 5,
        maxZoom: 18
      }),
      controls: []
    });

    // Add Kenya county boundaries (simplified for demo)
    addKenyaBoundaries(map);
    
    // Add major cities
    addMajorCities(map);

    mapInstanceRef.current = map;

    // Fit to Kenya extent
    setTimeout(() => {
      map.getView().fit(kenyaExtent, {
        duration: 1500,
        padding: [50, 50, 50, 50],
        easing: easeOut
      });
    }, 100);
  };

  const addKenyaBoundaries = (map: OLMap) => {
    // Simplified Kenya boundary for demo
    const kenyaBoundary = new VectorLayer({
      source: new VectorSource({
        features: []
      }),
      style: new Style({
        stroke: new Stroke({
          color: '#2563eb',
          width: 2
        }),
        fill: new Fill({
          color: 'rgba(37, 99, 235, 0.1)'
        })
      })
    });

    map.addLayer(kenyaBoundary);
  };

  const addMajorCities = (map: OLMap) => {
    const cities = [
      { name: 'Nairobi', coords: [37.9062, -1.2921] },
      { name: 'Mombasa', coords: [39.6682, -4.0435] },
      { name: 'Kisumu', coords: [34.7619, -0.1022] },
      { name: 'Nakuru', coords: [36.0800, -0.3031] },
      { name: 'Eldoret', coords: [35.2697, 0.5204] }
    ];

    cities.forEach(city => {
      const cityLayer = new VectorLayer({
        source: new VectorSource({
          features: []
        }),
        style: new Style({
          text: new Text({
            text: city.name,
            font: '12px Arial',
            fill: new Fill({ color: '#1f2937' }),
            stroke: new Stroke({ color: 'white', width: 2 })
          })
        })
      });

      map.addLayer(cityLayer);
    });
  };

  const handleVariableChange = (variableId: string) => {
    const newSelectedVariables = new Set(selectedVariables);
    
    if (newSelectedVariables.has(variableId)) {
      newSelectedVariables.delete(variableId);
    } else {
      newSelectedVariables.add(variableId);
    }
    
    setSelectedVariables(newSelectedVariables);
  };

  const handleScenarioChange = (scenario: string) => {
    setSelectedScenario(scenario);
  };

  const handleYearChange = (year: string) => {
    setSelectedYear(year);
  };

  const updateHeatmapLayers = useCallback(async () => {
    if (!mapInstanceRef.current) return;

    const map = mapInstanceRef.current;
    const currentLayers = new Map(heatmapLayers);

    // Remove layers that are no longer selected
    for (const [variableId, layerData] of currentLayers) {
      if (!selectedVariables.has(variableId)) {
        map.removeLayer(layerData.layer);
        currentLayers.delete(variableId);
      }
    }

    // Add new layers for selected variables
    for (const variableId of selectedVariables) {
      if (!currentLayers.has(variableId)) {
        const variable = CLIMATE_VARIABLES.find(v => v.id === variableId);
        if (variable) {
          try {
            const heatmapLayer = await createHeatmapLayer(variable, selectedScenario, selectedYear);
            if (heatmapLayer) {
              map.addLayer(heatmapLayer.layer);
              currentLayers.set(variableId, heatmapLayer);
              
              // Add fade-in effect
              heatmapLayer.layer.setOpacity(0);
              setTimeout(() => {
                heatmapLayer.layer.setOpacity(variable.opacity);
              }, 100);
            }
          } catch (error) {
            console.error(`Failed to create heatmap layer for ${variableId}:`, error);
          }
        }
      }
    }

    setHeatmapLayers(currentLayers);
  }, [selectedVariables, selectedScenario, selectedYear, heatmapLayers]);

  const createHeatmapLayer = async (variable: ClimateVariable, scenario: string, year: string): Promise<HeatmapLayer | null> => {
    const cacheKey = `${variable.id}_${scenario}_${year}`;
    
    // Check cache first
    if (dataCache.has(cacheKey)) {
      const cachedData = dataCache.get(cacheKey);
      return createVectorLayer(variable, cachedData);
    }

    // Fetch data if not cached
    try {
      setIsLoading(true);
      const data = await fetchClimateData(variable.datasetUrl, scenario, year);
      
      // Cache the data
      setDataCache(prev => new Map(prev).set(cacheKey, data));
      
      return createVectorLayer(variable, data);
    } catch (error) {
      console.error(`Failed to fetch climate data for ${variable.id}:`, error);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const fetchClimateData = async (datasetUrl: string, scenario: string, year: string): Promise<any[]> => {
    // Mock data fetching - in real implementation, this would be an actual API call
    console.log(`Fetching data from ${datasetUrl} for ${scenario} ${year}`);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Generate mock heatmap data points across Kenya
    const mockData = generateMockHeatmapData();
    return mockData;
  };

  const generateMockHeatmapData = (): any[] => {
    const data = [];
    const kenyaBounds = [33.909821, -4.677504, 41.899578, 5.506];
    
    // Generate random data points across Kenya
    for (let i = 0; i < 100; i++) {
      const lon = kenyaBounds[0] + Math.random() * (kenyaBounds[2] - kenyaBounds[0]);
      const lat = kenyaBounds[1] + Math.random() * (kenyaBounds[3] - kenyaBounds[1]);
      const value = Math.random() * 100; // Random value between 0-100
      
      data.push({
        coordinates: [lon, lat],
        value: value,
        properties: {
          value: value,
          unit: 'mm'
        }
      });
    }
    
    return data;
  };

  // Create unique visual styles for each variable
  const getUniqueStyle = (feature: any, variable: ClimateVariable) => {
    const value = feature.get('value');
    const color = getColorForValue(value, variable);
    
    // Different visual styles based on variable type and ID
    switch (variable.id) {
      // Temperature variables - different circle sizes and patterns
      case 'avg_max_temp':
        return new Style({
          image: new Circle({
            radius: 12,
            fill: new Fill({ color: color }),
            stroke: new Stroke({ color: '#dc2626', width: 2 })
          })
        });
      
      case 'avg_min_temp':
        return new Style({
          image: new Circle({
            radius: 8,
            fill: new Fill({ color: color }),
            stroke: new Stroke({ color: '#ea580c', width: 1.5 })
          })
        });
      
      case 'days_tavg_20':
        return new Style({
          image: new Circle({
            radius: 10,
            fill: new Fill({ 
              color: `rgba(${parseInt(color.slice(1, 3), 16)}, ${parseInt(color.slice(3, 5), 16)}, ${parseInt(color.slice(5, 7), 16)}, 0.8)` 
            }),
            stroke: new Stroke({ color: '#f59e0b', width: 1 })
          })
        });
      
      case 'days_tmax_30':
        return new Style({
          image: new Circle({
            radius: 14,
            fill: new Fill({ color: color }),
            stroke: new Stroke({ color: '#dc2626', width: 2.5, lineDash: [5, 5] })
          })
        });
      
      case 'days_tmax_38':
        return new Style({
          image: new Circle({
            radius: 16,
            fill: new Fill({ 
              color: `rgba(${parseInt(color.slice(1, 3), 16)}, ${parseInt(color.slice(3, 5), 16)}, ${parseInt(color.slice(5, 7), 16)}, 0.9)` 
            }),
            stroke: new Stroke({ color: '#991b1b', width: 3 })
          })
        });
      
      // Precipitation variables - different shapes and patterns
      case 'avg_annual_precip':
        return new Style({
          image: new Circle({
            radius: 11,
            fill: new Fill({ color: color }),
            stroke: new Stroke({ color: '#1e40af', width: 2 })
          })
        });
      
      case 'avg_daily_rain_intensity':
        return new Style({
          image: new Circle({
            radius: 9,
            fill: new Fill({ 
              color: `rgba(${parseInt(color.slice(1, 3), 16)}, ${parseInt(color.slice(3, 5), 16)}, ${parseInt(color.slice(5, 7), 16)}, 0.7)` 
            }),
            stroke: new Stroke({ color: '#3b82f6', width: 1.5, lineDash: [3, 3] })
          })
        });
      
      case 'avg_highest_1day_precip':
        return new Style({
          image: new Circle({
            radius: 13,
            fill: new Fill({ color: color }),
            stroke: new Stroke({ color: '#1d4ed8', width: 2.5 })
          })
        });
      
      case 'avg_highest_5day_precip':
        return new Style({
          image: new Circle({
            radius: 15,
            fill: new Fill({ 
              color: `rgba(${parseInt(color.slice(1, 3), 16)}, ${parseInt(color.slice(3, 5), 16)}, ${parseInt(color.slice(5, 7), 16)}, 0.85)` 
            }),
            stroke: new Stroke({ color: '#1e3a8a', width: 3, lineDash: [8, 4] })
          })
        });
      
      case 'avg_wet_days':
        return new Style({
          image: new Circle({
            radius: 10,
            fill: new Fill({ color: color }),
            stroke: new Stroke({ color: '#0ea5e9', width: 1.5 })
          })
        });
      
      case 'avg_wet_periods':
        return new Style({
          image: new Circle({
            radius: 8,
            fill: new Fill({ 
              color: `rgba(${parseInt(color.slice(1, 3), 16)}, ${parseInt(color.slice(3, 5), 16)}, ${parseInt(color.slice(5, 7), 16)}, 0.75)` 
            }),
            stroke: new Stroke({ color: '#0284c7', width: 1, lineDash: [2, 2] })
          })
        });
      
      case 'avg_dry_periods':
        return new Style({
          image: new Circle({
            radius: 7,
            fill: new Fill({ color: color }),
            stroke: new Stroke({ color: '#0369a1', width: 1.5, lineDash: [4, 4] })
          })
        });
      
      case 'max_consecutive_wet_days':
        return new Style({
          image: new Circle({
            radius: 12,
            fill: new Fill({ 
              color: `rgba(${parseInt(color.slice(1, 3), 16)}, ${parseInt(color.slice(3, 5), 16)}, ${parseInt(color.slice(5, 7), 16)}, 0.8)` 
            }),
            stroke: new Stroke({ color: '#0c4a6e', width: 2 })
          })
        });
      
      case 'max_consecutive_dry_days':
        return new Style({
          image: new Circle({
            radius: 6,
            fill: new Fill({ color: color }),
            stroke: new Stroke({ color: '#075985', width: 1, lineDash: [6, 3] })
          })
        });
      
      // Other variables - unique patterns and effects
      case 'actual_evapotranspiration':
        return new Style({
          image: new Circle({
            radius: 9,
            fill: new Fill({ 
              color: `rgba(${parseInt(color.slice(1, 3), 16)}, ${parseInt(color.slice(3, 5), 16)}, ${parseInt(color.slice(5, 7), 16)}, 0.7)` 
            }),
            stroke: new Stroke({ color: '#fbbf24', width: 1.5, lineDash: [5, 2] })
          })
        });
      
      case 'relative_humidity':
        return new Style({
          image: new Circle({
            radius: 11,
            fill: new Fill({ color: color }),
            stroke: new Stroke({ color: '#f59e0b', width: 2, lineDash: [3, 6] })
          })
        });
      
      case 'potential_evapotranspiration':
        return new Style({
          image: new Circle({
            radius: 13,
            fill: new Fill({ 
              color: `rgba(${parseInt(color.slice(1, 3), 16)}, ${parseInt(color.slice(3, 5), 16)}, ${parseInt(color.slice(5, 7), 16)}, 0.85)` 
            }),
            stroke: new Stroke({ color: '#d97706', width: 2.5 })
          })
        });
      
      case 'mean_sunshine_duration':
        return new Style({
          image: new Circle({
            radius: 10,
            fill: new Fill({ color: color }),
            stroke: new Stroke({ color: '#92400e', width: 1.5, lineDash: [4, 4] })
          })
        });
      
      case 'avg_wind_speed':
        return new Style({
          image: new Circle({
            radius: 8,
            fill: new Fill({ 
              color: `rgba(${parseInt(color.slice(1, 3), 16)}, ${parseInt(color.slice(3, 5), 16)}, ${parseInt(color.slice(5, 7), 16)}, 0.75)` 
            }),
            stroke: new Stroke({ color: '#78350f', width: 1, lineDash: [2, 8] })
          })
        });
      
      // Default style
      default:
        return new Style({
          image: new Circle({
            radius: 8,
            fill: new Fill({ color: color }),
            stroke: new Stroke({ color: 'white', width: 1 })
          })
        });
    }
  };

  const createVectorLayer = (variable: ClimateVariable, data: any[]): HeatmapLayer => {
    const source = new VectorSource();
    
    // Convert data to OpenLayers features
    const features = data.map(point => {
      const feature = new Feature({
        geometry: new Point(fromLonLat(point.coordinates)),
        value: point.value
      });
      
      return feature;
    });

    source.addFeatures(features);

    const layer = new VectorLayer({
      source: source,
      style: (feature) => getUniqueStyle(feature, variable),
      opacity: variable.opacity
    });

    return {
      id: variable.id,
      layer: layer,
      data: data,
      isVisible: true
    };
  };

  const getColorForValue = (value: number, variable: ClimateVariable): string => {
    const normalizedValue = (value - variable.minValue) / (variable.maxValue - variable.minValue);
    const colorIndex = Math.floor(normalizedValue * (variable.colorScale.length - 1));
    return variable.colorScale[Math.max(0, Math.min(colorIndex, variable.colorScale.length - 1))];
  };

  const getSelectedVariables = () => {
    return Array.from(selectedVariables).map(id => CLIMATE_VARIABLES.find(v => v.id === id)).filter(Boolean);
  };

  const renderLegend = () => {
    const selectedVars = getSelectedVariables();
    if (selectedVars.length === 0) return null;

    return (
      <div className="absolute right-4 top-4 bg-white rounded-lg shadow-lg p-3 min-w-[200px] max-h-[500px] overflow-y-auto">
        <div className="text-xs font-medium text-gray-700 mb-3">Active Layers</div>
        {selectedVars.map(variable => (
          <div key={variable!.id} className="mb-4 p-3 bg-gray-50 rounded-lg border-l-4" style={{
            borderLeftColor: variable!.category === 'temperature' ? '#ef4444' :
                            variable!.category === 'precipitation' ? '#3b82f6' : '#f59e0b'
          }}>
            <div className="text-xs font-medium text-gray-800 mb-2 flex items-center">
              <div className={`w-3 h-3 rounded-full mr-2 ${
                variable!.category === 'temperature' ? 'bg-red-400' :
                variable!.category === 'precipitation' ? 'bg-blue-400' : 'bg-yellow-400'
              }`}></div>
              {variable!.name}
            </div>
            
            {/* Show unique visual characteristics */}
            <div className="mb-2">
              <div className="text-xs text-gray-600 mb-1">Map Style:</div>
              <div className="flex items-center space-x-2">
                {(() => {
                  // Show visual characteristics based on variable ID
                  const getVisualInfo = (varId: string) => {
                    switch (varId) {
                      case 'avg_max_temp': return { size: 12, stroke: 'red', pattern: 'solid', description: 'Large red-bordered circles' };
                      case 'avg_min_temp': return { size: 8, stroke: 'orange', pattern: 'solid', description: 'Small orange-bordered circles' };
                      case 'days_tavg_20': return { size: 10, stroke: 'yellow', pattern: 'solid', description: 'Medium yellow-bordered circles' };
                      case 'days_tmax_30': return { size: 14, stroke: 'red', pattern: 'dashed', description: 'Large red-dashed circles' };
                      case 'days_tmax_38': return { size: 16, stroke: 'dark-red', pattern: 'solid', description: 'Extra large dark-red circles' };
                      case 'avg_annual_precip': return { size: 11, stroke: 'blue', pattern: 'solid', description: 'Medium blue-bordered circles' };
                      case 'avg_daily_rain_intensity': return { size: 9, stroke: 'light-blue', pattern: 'dashed', description: 'Small blue-dashed circles' };
                      case 'avg_highest_1day_precip': return { size: 13, stroke: 'dark-blue', pattern: 'solid', description: 'Large dark-blue circles' };
                      case 'avg_highest_5day_precip': return { size: 15, stroke: 'navy', pattern: 'dashed', description: 'Extra large navy-dashed circles' };
                      case 'avg_wet_days': return { size: 10, stroke: 'sky-blue', pattern: 'solid', description: 'Medium sky-blue circles' };
                      case 'avg_wet_periods': return { size: 8, stroke: 'blue', pattern: 'dotted', description: 'Small blue-dotted circles' };
                      case 'avg_dry_periods': return { size: 7, stroke: 'blue', pattern: 'dashed', description: 'Small blue-dashed circles' };
                      case 'max_consecutive_wet_days': return { size: 12, stroke: 'dark-blue', pattern: 'solid', description: 'Large dark-blue circles' };
                      case 'max_consecutive_dry_days': return { size: 6, stroke: 'blue', pattern: 'long-dashed', description: 'Tiny blue-long-dashed circles' };
                      case 'actual_evapotranspiration': return { size: 9, stroke: 'yellow', pattern: 'dashed', description: 'Small yellow-dashed circles' };
                      case 'relative_humidity': return { size: 11, stroke: 'amber', pattern: 'dashed', description: 'Medium amber-dashed circles' };
                      case 'potential_evapotranspiration': return { size: 13, stroke: 'orange', pattern: 'solid', description: 'Large orange circles' };
                      case 'mean_sunshine_duration': return { size: 10, stroke: 'brown', pattern: 'dotted', description: 'Medium brown-dotted circles' };
                      case 'avg_wind_speed': return { size: 8, stroke: 'brown', pattern: 'long-dashed', description: 'Small brown-long-dashed circles' };
                      default: return { size: 8, stroke: 'gray', pattern: 'solid', description: 'Standard circles' };
                    }
                  };
                  
                  const visualInfo = getVisualInfo(variable!.id);
                  const strokeColor = visualInfo.stroke === 'red' ? '#dc2626' :
                                   visualInfo.stroke === 'orange' ? '#ea580c' :
                                   visualInfo.stroke === 'yellow' ? '#f59e0b' :
                                   visualInfo.stroke === 'dark-red' ? '#991b1b' :
                                   visualInfo.stroke === 'blue' ? '#1e40af' :
                                   visualInfo.stroke === 'light-blue' ? '#3b82f6' :
                                   visualInfo.stroke === 'dark-blue' ? '#1d4ed8' :
                                   visualInfo.stroke === 'navy' ? '#1e3a8a' :
                                   visualInfo.stroke === 'sky-blue' ? '#0ea5e9' :
                                   visualInfo.stroke === 'amber' ? '#f59e0b' :
                                   visualInfo.stroke === 'brown' ? '#92400e' : '#6b7280';
                  
                  return (
                    <div className="flex items-center space-x-2">
                      <div 
                        className="border-2 rounded-full"
                        style={{
                          width: `${visualInfo.size * 2}px`,
                          height: `${visualInfo.size * 2}px`,
                          backgroundColor: '#f3f4f6',
                          borderColor: strokeColor,
                          borderWidth: '2px',
                          borderStyle: visualInfo.pattern === 'dashed' ? 'dashed' : 
                                      visualInfo.pattern === 'dotted' ? 'dotted' : 'solid'
                        }}
                      ></div>
                      <span className="text-xs text-gray-600 max-w-[120px]">
                        {visualInfo.description}
                      </span>
                    </div>
                  );
                })()}
              </div>
            </div>
            
            {/* Color scale */}
            <div className="flex flex-col space-y-1">
              <div className="text-xs text-gray-600 mb-1">Color Scale:</div>
              {variable!.colorScale.slice(0, 5).map((color, index) => {
                const value = variable!.minValue + (index * (variable!.maxValue - variable!.minValue) / 4);
                return (
                  <div key={index} className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded border border-gray-300"
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-xs text-gray-600">
                      {value.toFixed(1)} {variable!.unit}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  };



  const renderObservationsPage = () => {
    return (
      <div className="h-full flex flex-col">
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                <BarChart3 className="h-6 w-6 mr-3 text-purple-600" />
                Climate Observations & Verification
              </h2>
              <p className="text-gray-600 mt-2">
                Submit climate observations and verify data from various accounts
              </p>
            </div>
            <button
              onClick={() => handleNavigate('overview')}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
            >
              Back to Overview
            </button>
          </div>
        </div>

        {/* Observations Form */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <FileText className="h-5 w-5 mr-2 text-purple-600" />
              Submit New Observation
            </h3>

          </div>
          
          <form onSubmit={handleSubmitObservation} className="space-y-4">
            {/* Success/Error Message */}
            {observationMessage && (
              <div className={`p-3 rounded-lg text-sm ${
                observationMessage.includes('successfully') 
                  ? 'bg-green-100 text-green-800 border border-green-200' 
                  : 'bg-red-100 text-red-800 border border-red-200'
              }`}>
                {observationMessage}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Observation Type *
                </label>
                <select 
                  value={observationForm.type}
                  onChange={(e) => handleObservationInputChange('type', e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">Select type...</option>
                  <option value="Temperature Change">Temperature Change</option>
                  <option value="Precipitation Pattern">Precipitation Pattern</option>
                  <option value="Vegetation Change">Vegetation Change</option>
                  <option value="Wildlife Behavior">Wildlife Behavior</option>
                  <option value="Water Level">Water Level</option>
                  <option value="Soil Condition">Soil Condition</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location (County) *
                </label>
                <select 
                  value={observationForm.county}
                  onChange={(e) => handleObservationInputChange('county', e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">Select county...</option>
                  {kenyanCounties.slice(0, 12).map((county) => (
                    <option key={county.id} value={county.name}>{county.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Observation Date
              </label>
              <input 
                type="date" 
                value={observationForm.date}
                onChange={(e) => handleObservationInputChange('date', e.target.value)}
                min={new Date().toISOString().split('T')[0]} // Only allow today and future dates
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Only present and future dates are allowed
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea 
                rows={4}
                value={observationForm.description}
                onChange={(e) => handleObservationInputChange('description', e.target.value)}
                placeholder="Describe your observation in detail..."
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Severity Level
                </label>
                <select 
                  value={observationForm.severity}
                  onChange={(e) => handleObservationInputChange('severity', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confidence Level
                </label>
                <select 
                  value={observationForm.confidence}
                  onChange={(e) => handleObservationInputChange('confidence', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="low">Low (25%)</option>
                  <option value="medium">Medium (50%)</option>
                  <option value="high">High (75%)</option>
                  <option value="very-high">Very High (90%+)</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Evidence Type
                </label>
                <select 
                  value={observationForm.evidence}
                  onChange={(e) => handleObservationInputChange('evidence', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="visual">Visual Observation</option>
                  <option value="measurement">Measurement</option>
                  <option value="photograph">Photograph</option>
                  <option value="document">Document</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setObservationForm({
                  type: '',
                  county: '',
                  date: new Date().toISOString().split('T')[0], // Reset to today's date
                  description: '',
                  severity: 'medium',
                  confidence: 'high',
                  evidence: 'visual'
                })}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
              >
                Clear Form
              </button>
              <button
                type="submit"
                disabled={isSubmittingObservation}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmittingObservation ? 'Submitting...' : 'Submit Observation'}
              </button>
            </div>
          </form>
        </div>

        {/* Verification Section */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <BarChart3 className="h-5 w-5 mr-2 text-green-600" />
            Observation Verification
          </h3>
          
          {/* Competitive Ranking Stats */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6 mb-6 border border-blue-200">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-800">Verification Competition</h4>
              <div className="flex items-center space-x-2">
                <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">🏆</span>
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">🔥</span>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">⭐</span>
              </div>
            </div>
            
            {/* Overall Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{verificationStats.total}</div>
                <div className="text-sm text-gray-600">Total Observations</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{verificationStats.verified}</div>
                <div className="text-sm text-gray-600">Verified</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{verificationStats.rejected}</div>
                <div className="text-sm text-gray-600">Rejected</div>
              </div>
            </div>
            
            {/* Verification vs Rejection Bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-green-700">Verifications</span>
                <span className="text-sm font-medium text-gray-600">
                  {verificationStats.total > 0 ? Math.round((verificationStats.verified / verificationStats.total) * 100) : 0}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-green-500 h-3 rounded-full transition-all duration-500" 
                  style={{ 
                    width: verificationStats.total > 0 ? `${(verificationStats.verified / verificationStats.total) * 100}%` : '0%' 
                  }}
                ></div>
              </div>
            </div>
            
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-red-700">Rejections</span>
                <span className="text-sm font-medium text-gray-600">
                  {verificationStats.total > 0 ? Math.round((verificationStats.rejected / verificationStats.total) * 100) : 0}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-red-500 h-3 rounded-full transition-all duration-500" 
                  style={{ 
                    width: verificationStats.total > 0 ? `${(verificationStats.rejected / verificationStats.total) * 100}%` : '0%' 
                  }}
                ></div>
              </div>
            </div>
            
            {/* Expert Rankings */}
            <div className="mt-6">
              <h5 className="text-md font-semibold text-gray-700 mb-3 text-center">Top Verifiers</h5>
              <div className="space-y-2">
                {topVerifiers.map((verifier) => (
                  <div key={verifier.id} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 shadow-sm">
                    <div className="flex items-center space-x-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                        verifier.rank === 1 ? 'bg-yellow-400' : 
                        verifier.rank === 2 ? 'bg-gray-400' : 
                        verifier.rank === 3 ? 'bg-orange-400' : 'bg-blue-400'
                      }`}>
                        {verifier.rank}
                      </div>
                      <span className="text-sm font-medium">{verifier.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                        {verifier.verified} verified
                      </span>
                      <span className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded-full">
                        {verifier.rejected} rejected
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Recent Activity Feed */}
          <div className="bg-white rounded-lg p-4 mb-6 border border-gray-200">
            <h5 className="text-md font-semibold text-gray-700 mb-3 flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
              Recent Activity
            </h5>
            <div className="space-y-2 text-sm">
              {recentActivities.length === 0 ? (
                <div className="text-gray-500 text-center py-4">
                  No recent activity. Submit an observation or verify existing ones to see activity here.
                </div>
              ) : (
                recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-center space-x-2 text-gray-600">
                    <span className={activity.type === 'verify' ? 'text-green-600' : 
                                   activity.type === 'reject' ? 'text-red-600' : 'text-blue-600'}>
                      {activity.type === 'verify' ? '✓' : 
                       activity.type === 'reject' ? '✗' : '📝'}
                    </span>
                    <span>
                      {activity.userName} {activity.type === 'verify' ? 'verified' : 
                                         activity.type === 'reject' ? 'rejected' : 'submitted'} a {activity.observationType.toLowerCase()} observation
                    </span>
                    <span className="text-xs text-gray-400">
                      {getTimeAgo(activity.timestamp)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
          
          <div className="space-y-4">
            {/* Dynamic observations with individual verification bars */}
            {observations.map((observation) => (
              <div key={observation.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      observation.type === 'Temperature Change' ? 'bg-blue-100 text-blue-800' :
                      observation.type === 'Precipitation Pattern' ? 'bg-green-100 text-green-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {observation.type}
                    </span>
                    <span className="text-sm text-gray-600">{observation.county}</span>
                    <span className="text-sm text-gray-500">{observation.date}</span>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    observation.status === 'verified' ? 'bg-green-100 text-green-800' :
                    observation.status === 'rejected' ? 'bg-red-100 text-red-800' :
                    observation.status === 'needs_review' ? 'bg-orange-100 text-orange-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {observation.status === 'verified' ? 'Verified' :
                     observation.status === 'rejected' ? 'Rejected' :
                     observation.status === 'needs_review' ? 'Needs Review' :
                     'Pending Verification'}
                  </span>
                </div>
                
                <p className="text-gray-700 mb-3">
                  "{observation.description}"
                </p>
                
                {/* Individual verification bars */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Verification Progress</span>
                    <span className="text-sm text-gray-600">
                      {observation.totalVotes} total votes
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-green-600">✓ Verifications</span>
                        <span className="text-xs text-gray-600">
                          {observation.totalVotes > 0 ? Math.round((observation.verifications / observation.totalVotes) * 100) : 0}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full transition-all duration-500" 
                          style={{ 
                            width: observation.totalVotes > 0 ? `${(observation.verifications / observation.totalVotes) * 100}%` : '0%' 
                          }}
                        ></div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-red-600">✗ Rejections</span>
                        <span className="text-xs text-gray-600">
                          {observation.totalVotes > 0 ? Math.round((observation.rejections / observation.totalVotes) * 100) : 0}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-red-500 h-2 rounded-full transition-all duration-500" 
                          style={{ 
                            width: observation.totalVotes > 0 ? `${(observation.rejections / observation.totalVotes) * 100}%` : '0%' 
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Severity:</span> {observation.severity} | 
                    <span className="font-medium"> Confidence:</span> {observation.confidence} | 
                    <span className="font-medium"> Evidence:</span> {observation.evidence}
                  </div>
                  
                  {observation.status === 'verified' ? (
                    <div className="text-sm text-green-600 font-medium">
                      ✓ Verified with {observation.verifications} votes
                    </div>
                  ) : observation.status === 'rejected' ? (
                    <div className="text-sm text-red-600 font-medium">
                      ✗ Rejected with {observation.rejections} votes
                    </div>
                  ) : (
                    <div className="flex space-x-2">
                      {user && (
                        <>
                          {observation.userVotes[user.id] === 'verify' ? (
                            <span className="px-3 py-1 bg-green-200 text-green-800 text-sm rounded font-medium">
                              ✓ You Verified
                            </span>
                          ) : (
                            <button 
                              onClick={() => handleVerifyObservation(observation.id, 'verify')}
                              className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded hover:bg-green-200 transition"
                            >
                              Verify
                            </button>
                          )}
                          
                          {observation.userVotes[user.id] === 'reject' ? (
                            <span className="px-3 py-1 bg-red-200 text-red-800 text-sm rounded font-medium">
                              ✗ You Rejected
                            </span>
                          ) : (
                            <button 
                              onClick={() => handleVerifyObservation(observation.id, 'reject')}
                              className="px-3 py-1 bg-red-100 text-red-800 text-sm rounded hover:bg-red-200 transition"
                            >
                              Reject
                            </button>
                          )}
                        </>
                      )}
                      <button className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded hover:bg-blue-200 transition">
                        Request More Info
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderReportsPage = () => {
    return (
      <div className="h-full flex flex-col">
        {/* Reports Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                <FileText className="h-6 w-6 mr-3 text-green-600" />
                Weather & Crop Reports
              </h2>
              <p className="text-gray-600 mt-2">
                Generate comprehensive reports for weather forecasts and crop insights based on selected county
              </p>
            </div>
            <button
              onClick={() => handleNavigate('overview')}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
            >
              Back to Overview
            </button>
          </div>
        </div>

        {/* County Selection */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <MapPin className="h-5 w-5 mr-2 text-blue-600" />
            Select County for Report
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {kenyanCounties.slice(0, 12).map((county) => (
              <button
                key={county.id}
                onClick={() => generateReports(county.name)}
                disabled={isGeneratingReport}
                className={`p-3 rounded-lg border-2 transition-all ${
                  selectedCountyForReports === county.name
                    ? 'border-green-500 bg-green-50 text-green-800'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                } ${isGeneratingReport ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div className="font-medium">{county.name}</div>
                <div className="text-sm text-gray-600">{county.region}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Report Generation Status */}
        {isGeneratingReport && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="text-blue-800">Generating reports for {selectedCountyForReports}...</span>
            </div>
          </div>
        )}

        {/* Generated Reports */}
        {weatherReportData && cropReportData && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <BarChart3 className="h-5 w-5 mr-2 text-green-600" />
                Generated Reports for {cropReportData.county}
              </h3>
              <button
                onClick={downloadPDFReport}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Download PDF Report</span>
              </button>
            </div>

            {/* Weather Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 mb-3 flex items-center">
                  <Thermometer className="h-4 w-4 mr-2" />
                  Current Weather
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-blue-700">Temperature:</span>
                    <span className="font-medium">{weatherReportData.current.temperature}°C</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Humidity:</span>
                    <span className="font-medium">{weatherReportData.current.humidity}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Wind Speed:</span>
                    <span className="font-medium">{weatherReportData.current.windSpeed} km/h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700">Precipitation:</span>
                    <span className="font-medium">{weatherReportData.current.precipitation} mm</span>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 rounded-lg p-4">
                <h4 className="font-semibold text-green-900 mb-3 flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  7-Day Forecast
                </h4>
                <div className="space-y-2 text-sm">
                  {weatherReportData.forecast.slice(0, 3).map((day: any, index: number) => (
                    <div key={index} className="flex justify-between">
                      <span className="text-green-700">{day.date.toLocaleDateString()}:</span>
                      <span className="font-medium">{day.highTemp}°C / {day.lowTemp}°C</span>
                    </div>
                  ))}
                  <div className="text-xs text-green-600 mt-2">
                    +{weatherReportData.forecast.length - 3} more days...
                  </div>
                </div>
              </div>
            </div>

            {/* Crop Insights */}
            <div className="bg-yellow-50 rounded-lg p-4">
              <h4 className="font-semibold text-yellow-900 mb-3 flex items-center">
                <BarChart3 className="h-4 w-4 mr-2" />
                Top Crop Insights
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {cropReportData.insights.slice(0, 6).map((insight: any, index: number) => (
                  <div key={index} className="bg-white rounded p-3 border-l-4 border-yellow-400">
                    <div className="font-medium text-yellow-800 mb-1">{insight.cropName}</div>
                    <div className="text-sm text-gray-700">{insight.insight}</div>
                    <div className="text-xs text-yellow-600 mt-1">{insight.relevance}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Weather Alerts */}
            {weatherReportData.alerts.length > 0 && (
              <div className="bg-red-50 rounded-lg p-4 mt-4">
                <h4 className="font-semibold text-red-900 mb-3 flex items-center">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Weather Alerts
                </h4>
                <div className="space-y-2">
                  {weatherReportData.alerts.map((alert: any, index: number) => (
                    <div key={index} className="bg-white rounded p-3 border-l-4 border-red-400">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium text-red-800">{alert.type}</div>
                          <div className="text-sm text-gray-700">{alert.message}</div>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          alert.severity === 'high' ? 'bg-red-100 text-red-800' :
                          alert.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {alert.severity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderControlPanel = () => {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6 h-full overflow-y-auto">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Layers className="h-5 w-5 mr-2 text-blue-600" />
            Climate Variables
          </h3>
          
          {/* Loading Indicator */}
          {isLoading && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span className="text-sm text-blue-700">Loading climate data...</span>
              </div>
            </div>
          )}

          {/* Temperature Variables */}
          <div className="mb-6">
            <h4 className="text-md font-medium text-gray-800 mb-3 flex items-center">
              <Thermometer className="h-4 w-4 mr-2 text-red-600" />
              Temperature
            </h4>
            <div className="space-y-3">
              {CLIMATE_VARIABLES.filter(v => v.category === 'temperature').map((variable, index) => (
                <label key={variable.id} className="flex items-center space-x-3 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={selectedVariables.has(variable.id)}
                      onChange={() => handleVariableChange(variable.id)}
                      className="sr-only"
                    />
                    <div className={`w-5 h-5 rounded-md border-2 transition-all duration-200 flex items-center justify-center ${
                      selectedVariables.has(variable.id) 
                        ? 'bg-gradient-to-br from-red-500 to-orange-500 border-red-600 shadow-lg' 
                        : 'bg-white border-red-300 group-hover:border-red-400 group-hover:bg-red-50'
                    }`}>
                      {selectedVariables.has(variable.id) && (
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${
                        index === 0 ? 'bg-red-400' : 
                        index === 1 ? 'bg-orange-400' : 
                        index === 2 ? 'bg-yellow-400' : 
                        index === 3 ? 'bg-pink-400' : 'bg-red-300'
                      }`}></div>
                      <span className={`text-sm font-medium ${
                        selectedVariables.has(variable.id) ? 'text-red-800' : 'text-gray-700'
                      }`}>
                        {variable.name}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Range: {variable.minValue} - {variable.maxValue} {variable.unit}
                    </div>
                    
                    {/* Download Report Button - Show only when variable is selected */}
                    {selectedVariables.has(variable.id) && (
                      <div className="mt-2">
                        {generatedReports[variable.id] ? (
                          <button
                            onClick={() => downloadClimateVariablePDF(variable)}
                            className="flex items-center space-x-2 px-3 py-1.5 bg-green-600 text-white text-xs rounded-md hover:bg-green-700 transition-colors"
                          >
                            <Download className="h-3 w-3" />
                            <span>Download Report</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => generateClimateVariableReport(variable.id)}
                            className="flex items-center space-x-2 px-3 py-3 bg-blue-600 text-white text-xs rounded-md hover:bg-blue-700 transition-colors"
                          >
                            <FileText className="h-3 w-3" />
                            <span>Generate Report</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Precipitation Variables */}
          <div className="mb-6">
            <h4 className="text-md font-medium text-gray-800 mb-3 flex items-center">
              <CloudRain className="h-4 w-4 mr-2 text-blue-600" />
              Precipitation
            </h4>
            <div className="space-y-3">
              {CLIMATE_VARIABLES.filter(v => v.category === 'precipitation').map((variable, index) => (
                <label key={variable.id} className="flex items-center space-x-3 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={selectedVariables.has(variable.id)}
                      onChange={() => handleVariableChange(variable.id)}
                      className="sr-only"
                    />
                    <div className={`w-5 h-5 rounded-md border-2 transition-all duration-200 flex items-center justify-center ${
                      selectedVariables.has(variable.id) 
                        ? 'bg-gradient-to-br from-blue-500 to-cyan-500 border-blue-600 shadow-lg' 
                        : 'bg-white border-blue-300 group-hover:border-blue-400 group-hover:bg-blue-50'
                    }`}>
                      {selectedVariables.has(variable.id) && (
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${
                        index === 0 ? 'bg-blue-400' : 
                        index === 1 ? 'bg-cyan-400' : 
                        index === 2 ? 'bg-indigo-400' : 
                        index === 3 ? 'bg-sky-400' : 
                        index === 4 ? 'bg-teal-400' : 
                        index === 5 ? 'bg-violet-400' : 
                        index === 6 ? 'bg-purple-400' : 
                        index === 7 ? 'bg-blue-300' : 'bg-blue-200'
                      }`}></div>
                      <span className={`text-sm font-medium ${
                        selectedVariables.has(variable.id) ? 'text-blue-800' : 'text-gray-700'
                      }`}>
                        {variable.name}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Range: {variable.minValue} - {variable.maxValue} {variable.unit}
                    </div>
                    
                    {/* Download Report Button - Show only when variable is selected */}
                    {selectedVariables.has(variable.id) && (
                      <div className="mt-2">
                        {generatedReports[variable.id] ? (
                          <button
                            onClick={() => downloadClimateVariablePDF(variable)}
                            className="flex items-center space-x-2 px-3 py-1.5 bg-green-600 text-white text-xs rounded-md hover:bg-green-700 transition-colors"
                          >
                                                        <Download className="h-3 w-3" />
                            <span>Download Report</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => generateClimateVariableReport(variable.id)}
                            className="flex items-center space-x-2 px-3 py-1.5 bg-blue-600 text-white text-xs rounded-md hover:bg-blue-700 transition-colors"
                          >
                            <FileText className="h-3 w-3" />
                            <span>Generate Report</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Other Variables */}
          <div className="mb-6">
            <h4 className="text-md font-medium text-gray-800 mb-3 flex items-center">
              <Sun className="h-4 w-4 mr-2 text-yellow-600" />
              Other Variables
            </h4>
            <div className="space-y-3">
              {CLIMATE_VARIABLES.filter(v => v.category === 'other').map((variable, index) => (
                <label key={variable.id} className="flex items-center space-x-3 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={selectedVariables.has(variable.id)}
                      onChange={() => handleVariableChange(variable.id)}
                      className="sr-only"
                    />
                    <div className={`w-5 h-5 rounded-md border-2 transition-all duration-200 flex items-center justify-center ${
                      selectedVariables.has(variable.id) 
                        ? 'bg-gradient-to-br from-yellow-500 to-amber-500 border-yellow-600 shadow-lg' 
                        : 'bg-white border-yellow-300 group-hover:border-yellow-400 group-hover:bg-yellow-50'
                    }`}>
                      {selectedVariables.has(variable.id) && (
                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full ${
                        index === 0 ? 'bg-yellow-400' : 
                        index === 1 ? 'bg-amber-400' : 
                        index === 2 ? 'bg-orange-400' : 
                        index === 3 ? 'bg-lime-400' : 'bg-green-400'
                      }`}></div>
                      <span className={`text-sm font-medium ${
                        selectedVariables.has(variable.id) ? 'text-yellow-800' : 'text-gray-700'
                      }`}>
                        {variable.name}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      Range: {variable.minValue} - {variable.maxValue} {variable.unit}
                    </div>
                    
                    {/* Download Report Button - Show only when variable is selected */}
                    {selectedVariables.has(variable.id) && (
                      <div className="mt-2">
                        {generatedReports[variable.id] ? (
                          <button
                            onClick={() => downloadClimateVariablePDF(variable)}
                            className="flex items-center space-x-2 px-3 py-1.5 bg-green-600 text-white text-xs rounded-md hover:bg-green-700 transition-colors"
                          >
                            <Download className="h-3 w-3" />
                            <span>Download Report</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => generateClimateVariableReport(variable.id)}
                            className="flex items-center space-x-2 px-3 py-1.5 bg-blue-600 text-white text-xs rounded-md hover:bg-blue-700 transition-colors"
                          >
                            <FileText className="h-3 w-3" />
                            <span>Generate Report</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Info Panel */}
        {selectedVariables.size > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-2">
              <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-blue-800 mb-1">
                  Active Layers: {selectedVariables.size}
                </h4>
                <p className="text-xs text-blue-700">
                  Showing climate data layers
                </p>
                <p className="text-xs text-blue-600 mt-1">
                  {Array.from(selectedVariables).map(id => 
                    CLIMATE_VARIABLES.find(v => v.id === id)?.name
                  ).join(', ')}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Show loading state while auth context is initializing
  if (authLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Navigation Header */}
      <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Climate Change Effects Viewer</h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleNavigate('reports')}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
            >
              Reports
            </button>
            <button
              onClick={() => handleNavigate('observations')}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm"
            >
              Observations
            </button>
            
            {/* Authentication Section */}
            <div className="ml-4 flex items-center space-x-2">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center space-x-2 text-sm text-gray-700">
                    <User className="h-4 w-4" />
                    <span>{user?.firstName} {user?.lastName}</span>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">
                      {user?.role}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm flex items-center space-x-1"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <div className="flex space-x-2">
                  <button
                    onClick={() => setShowAuthModal(true)}
                    className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm flex items-center space-x-1"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Login</span>
                  </button>
                  <button
                    onClick={() => setShowAuthModal(true)}
                    className="px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm flex items-center space-x-1"
                  >
                    <User className="h-4 w-4" />
                    <span>Register</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {currentPage === 'reports' ? (
        renderReportsPage()
      ) : currentPage === 'observations' ? (
        renderObservationsPage()
      ) : (
        <div className="flex-1 flex space-x-6">
          {/* Left Panel - Map */}
          <div className="flex-1 bg-white rounded-xl shadow-sm overflow-hidden relative">
            <div ref={mapRef} className="w-full h-full" />
            {renderLegend()}
            
            {/* Hover Info Tooltip */}
            {hoverInfo && (
              <div 
                className="absolute bg-white rounded-lg shadow-lg p-2 text-sm border"
                style={{ left: hoverInfo.x + 10, top: hoverInfo.y - 10 }}
              >
                {hoverInfo.value}
              </div>
            )}
          </div>

          {/* Right Panel - Control Panel */}
          <div className="w-80">
            {renderControlPanel()}
          </div>
        </div>
      )}

      {/* Authentication Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
        isLoading={authLoading}
      />
    </div>
  );
}
