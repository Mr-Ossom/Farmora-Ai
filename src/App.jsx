import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Layout } from './components/layout/Layout';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { CropDisease } from './pages/CropDisease';
import { WeatherRisk } from './pages/WeatherRisk';
import { MarketPrice } from './pages/MarketPrice';
import { YieldPrediction } from './pages/YieldPrediction';
import { FarmLogbook } from './pages/FarmLogbook';
import { FarmManager } from './pages/FarmManager';
import { AIAgronomist } from './pages/AIAgronomist';
import { Settings } from './pages/Settings';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{
        style: { background: '#111', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }
      }}/>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Protected Routes */}
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/disease-detector" element={<CropDisease />} />
          <Route path="/weather" element={<WeatherRisk />} />
          <Route path="/market" element={<MarketPrice />} />
          <Route path="/yield" element={<YieldPrediction />} />
          <Route path="/farms" element={<FarmManager />} />
          <Route path="/logbook" element={<FarmLogbook />} />
          <Route path="/ai-agronomist" element={<AIAgronomist />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
