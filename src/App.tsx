import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "./Context/AuthContext";
import PrivateLayout from "./layouts/PrivateLayout";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import UserProfilePage from "./pages/UserPage";
import DocumentosEnElaboracion from "./pages/DocumentosEnElaboracion";
import DocumentosEnviados from "./pages/DocumentosEnviados";
import DocumentosRecibidos from "./pages/DocumentosRecibidos";
import DocumentosNoEnviados from "./pages/DocumentosNoEnviados";
import EnviarDocumento from "./pages/EnviarDocumento";

// Rutas públicas (para usuarios no autenticados)
const PublicRoute = ({ children }: { children: ReactNode }) => {
  const { token } = useAuth();
  return token ? <Navigate to="/documentos/elaboracion" replace /> : <>{children}</>;
};

// Rutas privadas (requieren autenticación)
const ProtectedRoute = () => {
  const { token } = useAuth();
  return token ? <Outlet /> : <Navigate to="/" replace />;
};


const AppRoutes = () => (
  <Routes>
    {/* Public Routes */}
    <Route path="/" element={<PublicRoute><LoginPage /></PublicRoute>} />
    <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
    <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />

    {/* Private Routes */}
    <Route element={<ProtectedRoute />}>
      {/* Layout privado para rutas autenticadas */}
      <Route element={<PrivateLayout />}>
        <Route path="/perfil" element={<UserProfilePage />} />
        
        {/* Rutas de Documentos */}
        <Route path="/documentos/elaboracion" element={<DocumentosEnElaboracion />} />
        <Route path="/documentos/enviados" element={<DocumentosEnviados />} />
        <Route path="/documentos/recibidos" element={<DocumentosRecibidos />} />
        <Route path="/documentos/no-enviados" element={<DocumentosNoEnviados />} />
        <Route path="/documentos/enviar" element={<EnviarDocumento />} />
      </Route>
    </Route>

    {/* Catch-all Redirect */}
    <Route path="*" element={<Navigate to="/" />} />
  </Routes>
);

const App = () => (
  <Router>
    <AppRoutes />
    <ToastContainer
      position="top-right"
      autoClose={3000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      pauseOnFocusLoss
      draggable
      pauseOnHover
    />
  </Router>
);

export default App;