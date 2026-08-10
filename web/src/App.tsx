import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import AdminSidebar from './layouts/AdminSidebar';

// Páginas Públicas
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Revista from './pages/Revista';
import PrivacyPolicy from './pages/PrivacyPolicy';
import PublicExercises from './pages/PublicExercises';

// Páginas Privadas - Fisioterapeuta / Admin
import AdminDashboard from './pages/AdminDashboard';
import AdminExercises from './pages/AdminExercises';
import AdminRevista from './pages/AdminRevista';
import AdminRoutineAssigner from './pages/AdminRoutineAssigner';
import AdminAtlasPage from './pages/AdminAtlasPage';

// Páginas Privadas - Pacientes
import PatientDashboard from './pages/PatientDashboard';
import PatientCompleteProfile from './pages/PatientCompleteProfile';
import WorkoutSession from './pages/WorkoutSession';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* GRUPO DE RUTAS PÚBLICAS (Con Navbar Superior) */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<LandingPage />} />
            <Route path="login" element={<Login />} />
            <Route path="revista" element={<Revista />} />
            <Route path="politica-privacidad" element={<PrivacyPolicy />} />
            
            {/* Vitrina pública de ejercicios rotativos */}
            <Route path="ejercicios" element={<PublicExercises />} />
            <Route path="ejercicios/:regionId" element={<PublicExercises />} />
          </Route>

          {/* RUTAS PROTEGIDAS - PACIENTES */}
          <Route path="/paciente" element={
            <ProtectedRoute allowedRoles={['paciente']}>
              <PublicLayout /> {/* Reutiliza el Navbar público para el paciente */}
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<PatientDashboard />} />
            <Route path="completar-perfil" element={<PatientCompleteProfile />} />
            <Route path="workout" element={<WorkoutSession />} />
          </Route>

          {/* RUTAS PROTEGIDAS - FISIOTERAPEUTAS / ADMINS (Con Sidebar Lateral Fijo) */}
          <Route path="/fisioterapeuta" element={
            <ProtectedRoute allowedRoles={['fisioterapeuta', 'admin']}>
              <AdminSidebar />
            </ProtectedRoute>
          }>
            {/* Redirección automática de /fisioterapeuta a /fisioterapeuta/dashboard */}
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="ejercicios" element={<AdminExercises />} />
            <Route path="revista" element={<AdminRevista />} />
            <Route path="rutinas" element={<AdminRoutineAssigner />} />
            <Route path="atlas" element={<AdminAtlasPage />} />
          </Route>

          {/* Redirección por defecto para cualquier ruta no válida */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
