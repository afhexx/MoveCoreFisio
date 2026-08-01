import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../firebase/types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, userProfile, loading } = useAuth();

  // Pantalla de carga mientras se recupera la sesión de Firebase
  if (loading) {
    return (
      <div className="min-h-screen bg-[#f4fbf8] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-teal-100 border-t-teal-500 animate-spin" />
          <p className="text-slate-500 text-xs font-extrabold tracking-widest uppercase">Cargando Rehabilitación...</p>
        </div>
      </div>
    );
  }

  // Si no está autenticado, redirigir al login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Si hay roles permitidos definidos, verificar si el rol del usuario coincide
  if (allowedRoles && userProfile && !allowedRoles.includes(userProfile.rol)) {
    // Redirigir al inicio correspondiente
    if (userProfile.rol === 'paciente') {
      return <Navigate to="/paciente/dashboard" replace />;
    } else {
      return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;
