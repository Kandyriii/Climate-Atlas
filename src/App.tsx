import React from 'react';
import Dashboard from './components/Dashboard';
import { FarmProvider } from './context/FarmContext';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <FarmProvider>
        <Dashboard />
      </FarmProvider>
    </AuthProvider>
  );
}

export default App;