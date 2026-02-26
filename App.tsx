import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Navigation from './components/Navigation';
import DoctorDashboard from './components/DoctorDashboard';
import IOLCalculator from './components/IOLCalculator';
import PatientChecklist from './components/PatientChecklist';
import SurgeonDashboard from './components/SurgeonDashboard';
import PatientAccess from './components/PatientAccess';
import PatientPortal from './components/PatientPortal';
import OfflineIndicator from './components/OfflineIndicator';
import OfflineManager from './components/OfflineManager';
import PrintForms from './components/PrintForms';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-4">
            <Link 
              to="/"
              className="px-6 py-2 rounded-t-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition"
            >
              🏠 Главная
            </Link>
            <Link 
              to="/calculator"
              className="px-6 py-2 rounded-t-lg font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition"
            >
              📊 Калькулятор ИОЛ
            </Link>
            <Link 
              to="/surgeon"
              className="px-6 py-2 rounded-t-lg font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition"
            >
              👨‍⚕️ Кабинет хирурга
            </Link>
            <Link 
              to="/patient-access"
              className="px-6 py-2 rounded-t-lg font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition"
            >
              👤 Вход для пациента
            </Link>
            <Link 
              to="/offline"
              className="px-6 py-2 rounded-t-lg font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition"
            >
              📴 Офлайн-данные
            </Link>
          </div>
        </div>

        <Routes>
          <Route path="/" element={<DoctorDashboard />} />
          <Route path="/calculator" element={<IOLCalculator />} />
          <Route path="/checklist/:patientId" element={<PatientChecklist />} />
          <Route path="/surgeon" element={<SurgeonDashboard />} />
          <Route path="/patient-access" element={<PatientAccess />} />
          <Route path="/patient/:accessCode" element={<PatientPortal />} />
          <Route path="/offline" element={<OfflineManager />} />
          <Route path="/print/:patientId" element={<PrintForms />} />
        </Routes>
        
        <OfflineIndicator />
      </div>
    </Router>
  );
}

export default App;