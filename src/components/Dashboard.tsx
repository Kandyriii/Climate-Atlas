import React, { useState } from 'react';
import { MapPin, RefreshCw, BarChart3, LogOut, User, LogIn } from 'lucide-react';
import WeatherMap from './WeatherMap';
import CurrentConditions from './CurrentConditions';
import ForecastSection from './ForecastSection';
import AlertsPanel from './AlertsPanel';
import CropRecommendations from './CropRecommendations';
import FarmingTips from './FarmingTips';
import CommonCrops from './CommonCrops';
import ClimateChangeViewer from './ClimateChangeViewer';
import FarmSelectionModal from './modals/FarmSelectionModal';
import { useFarmContext } from '../context/FarmContext';
import { useAuth } from '../context/AuthContext';
import { getUserLocation, Coordinates } from '../utils/locationUtils';
import { KenyanCounty } from '../types';
import databaseService from '../services/databaseService';

export default function Dashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showClimateAtlas, setShowClimateAtlas] = useState(false);
  const [showAuthPage, setShowAuthPage] = useState(true); // Start with auth page
  const [isLoginMode, setIsLoginMode] = useState(false); // Start with registration mode
  
  // Form state
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    county: '',
    role: 'farmer' as const,
    password: '',
    confirmPassword: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  
  const { 
    selectedCounty, 
    setSelectedCounty,
    refreshWeather,
    isLoadingWeather
  } = useFarmContext();
  const { user, isAuthenticated, logout } = useAuth();
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);

  const handleAddLocation = async () => {
    const location = await getUserLocation();
    setCoordinates(location);
    setIsModalOpen(true);
  };

  const handleSelectCounty = (county: KenyanCounty) => {
    setSelectedCounty(county);
    setIsModalOpen(false);
  };

  const handleRefresh = () => {
    // Reset the entire dashboard to initial state
    setSelectedCounty(null);
    setCoordinates(null);
    setIsModalOpen(false);
    
    // Refresh weather data (this will clear existing data)
    refreshWeather();
    
    console.log('Dashboard refreshed - returned to initial state');
  };

  const handleLogout = async () => {
    try {
      await logout();
      setShowAuthPage(true);
      setIsLoginMode(false); // Reset to registration mode
      alert('Successfully logged out! Please login again to continue.');
    } catch (error) {
      console.error('Logout error:', error);
      alert('Logout failed. Please try again.');
    }
  };

  // Handle login form submission
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setAuthMessage('');

    try {
      const result = await databaseService.loginUser({
        email: loginForm.email,
        password: loginForm.password
      });

      if (result.success && result.user && result.token) {
        // Store in localStorage
        localStorage.setItem('authToken', result.token);
        localStorage.setItem('user', JSON.stringify(result.user));
        
        // Refresh auth context
        window.location.reload();
      } else {
        setAuthMessage(result.message || 'Login failed');
      }
    } catch (error) {
      setAuthMessage('An error occurred during login');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle registration form submission
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (registerForm.password !== registerForm.confirmPassword) {
      setAuthMessage('Passwords do not match');
      return;
    }

    setIsSubmitting(true);
    setAuthMessage('');

    try {
      const result = await databaseService.registerUser({
        firstName: registerForm.firstName,
        lastName: registerForm.lastName,
        email: registerForm.email,
        phone: registerForm.phone,
        county: registerForm.county,
        role: registerForm.role,
        password: registerForm.password
      });

      if (result.success) {
        setAuthMessage('Registration successful! Please login.');
        // Switch to login mode
        setIsLoginMode(true);
        // Clear registration form
        setRegisterForm({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          county: '',
          role: 'farmer',
          password: '',
          confirmPassword: ''
        });
      } else {
        setAuthMessage(result.message || 'Registration failed');
      }
    } catch (error) {
      setAuthMessage('An error occurred during registration');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle form input changes
  const handleLoginInputChange = (field: string, value: string) => {
    setLoginForm(prev => ({ ...prev, [field]: value }));
  };

  const handleRegisterInputChange = (field: string, value: string) => {
    setRegisterForm(prev => ({ ...prev, [field]: value }));
  };

  const getLocationDisplay = () => {
    if (selectedCounty) {
      return `${selectedCounty.name} County, ${selectedCounty.region}`;
    }
    return 'No location selected';
  };

  if (showClimateAtlas) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <BarChart3 className="h-8 w-8 text-purple-600" />
                <h1 className="ml-2 text-2xl font-bold text-gray-900">
                  Climate Atlas Platform
                </h1>
              </div>
              <button 
                onClick={() => setShowClimateAtlas(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition flex items-center space-x-2"
              >
                <MapPin className="h-4 w-4" />
                <span>Back to Dashboard</span>
              </button>
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <ClimateChangeViewer onNavigate={() => {}} />
        </main>
      </div>
    );
  }


  // Only show dashboard if user is authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          {/* Beautiful Auth Page */}
          <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {isLoginMode ? 'Welcome Back' : 'Create Account'}
              </h1>
              <p className="text-gray-600">
                {isLoginMode ? 'Sign in to your Climate Atlas account' : 'Join the Climate Atlas community'}
              </p>
            </div>

            {/* Toggle Buttons */}
            <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
              <button
                onClick={() => setIsLoginMode(false)}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition ${
                  !isLoginMode
                    ? 'bg-white text-purple-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Register
              </button>
              <button
                onClick={() => setIsLoginMode(true)}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition ${
                  isLoginMode
                    ? 'bg-white text-purple-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Sign In
              </button>
            </div>

            {/* Auth Message */}
            {authMessage && (
              <div className={`p-3 rounded-lg text-sm ${
                authMessage.includes('successful') 
                  ? 'bg-green-100 text-green-800 border border-green-200' 
                  : 'bg-red-100 text-red-800 border border-red-200'
              }`}>
                {authMessage}
              </div>
            )}

            {isLoginMode ? (
              /* Login Form */
              <form onSubmit={handleLoginSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={(e) => handleLoginInputChange('email', e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="Enter your email"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(e) => handleLoginInputChange('password', e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="Enter your password"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg hover:from-blue-700 hover:to-purple-700 transition font-medium text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Signing In...' : 'Sign In'}
                </button>
              </form>
            ) : (
              /* Registration Form */
              <form onSubmit={handleRegisterSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                    <input
                      type="text"
                      value={registerForm.firstName}
                      onChange={(e) => handleRegisterInputChange('firstName', e.target.value)}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                      placeholder="First name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                    <input
                      type="text"
                      value={registerForm.lastName}
                      onChange={(e) => handleRegisterInputChange('lastName', e.target.value)}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                      placeholder="Last name"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                  <input
                    type="email"
                    value={registerForm.email}
                    onChange={(e) => handleRegisterInputChange('email', e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="Enter your email"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={registerForm.phone}
                    onChange={(e) => handleRegisterInputChange('phone', e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="Enter phone number (e.g., +254700000000)"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">County</label>
                    <select
                      value={registerForm.county}
                      onChange={(e) => handleRegisterInputChange('county', e.target.value)}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    >
                      <option value="">Select county</option>
                      <option value="Nairobi">Nairobi</option>
                      <option value="Mombasa">Mombasa</option>
                      <option value="Kisumu">Kisumu</option>
                      <option value="Nakuru">Nakuru</option>
                      <option value="Eldoret">Eldoret</option>
                      <option value="Thika">Thika</option>
                      <option value="Kakamega">Kakamega</option>
                      <option value="Kericho">Kericho</option>
                      <option value="Nyeri">Nyeri</option>
                      <option value="Meru">Meru</option>
                      <option value="Embu">Embu</option>
                      <option value="Machakos">Machakos</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                    <select
                      value={registerForm.role}
                      onChange={(e) => handleRegisterInputChange('role', e.target.value as any)}
                      required
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    >
                      <option value="farmer">Farmer</option>
                      <option value="researcher">Researcher</option>
                      <option value="expert">Climate Expert</option>
                      <option value="government">Government Official</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                  <input
                    type="password"
                    value={registerForm.password}
                    onChange={(e) => handleRegisterInputChange('password', e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="Create password"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
                  <input
                    type="password"
                    value={registerForm.confirmPassword}
                    onChange={(e) => handleRegisterInputChange('confirmPassword', e.target.value)}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    placeholder="Confirm password"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg hover:from-blue-700 hover:to-purple-700 transition font-medium text-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Creating Account...' : 'Create Account'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <MapPin className="h-8 w-8 text-green-600" />
              <h1 className="ml-2 text-2xl font-bold text-gray-900">
                Farm Weather Insights
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => setShowClimateAtlas(true)}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center space-x-2"
              >
                <BarChart3 className="h-4 w-4" />
                <span>Climate Atlas</span>
              </button>
              <button 
                onClick={handleAddLocation}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center space-x-2"
              >
                <MapPin className="h-4 w-4" />
                <span>{selectedCounty ? 'Change Location' : 'Add Location'}</span>
              </button>
              {selectedCounty && (
                <button
                  onClick={handleRefresh}
                  disabled={isLoadingWeather}
                  className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center space-x-2"
                >
                  <RefreshCw className={`h-4 w-4 ${isLoadingWeather ? 'animate-spin' : ''}`} />
                  <span>Reset Dashboard</span>
                </button>
              )}
              
              {/* Authentication Section */}
              {isAuthenticated ? (
                <div className="flex items-center space-x-3">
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
                </div>
              ) : (
                <button
                  onClick={() => {
                    setShowAuthPage(true);
                    setIsLoginMode(false); // Show registration form
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm flex items-center space-x-2"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Register</span>
                </button>
              )}
            </div>
          </div>
          {selectedCounty && (
            <div className="mt-2 text-sm text-gray-600">
              Selected: {getLocationDisplay()}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <CurrentConditions />
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6 h-96">
              <WeatherMap selectedCounty={selectedCounty} />
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6">
              <ForecastSection />
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6">
              <CropRecommendations />
            </div>
          </div>
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6">
              <AlertsPanel />
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6">
              <FarmingTips />
            </div>
            <div className="bg-white rounded-xl shadow-sm p-6">
              <CommonCrops />
            </div>
          </div>
        </div>
      </main>

      {coordinates && (
        <FarmSelectionModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSelectCounty={handleSelectCounty}
        />
      )}
    </div>
  );
}