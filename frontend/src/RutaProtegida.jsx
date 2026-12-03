import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function RutaProtegida({ children, rol }) {
    const { usuario, cargando } = useAuth();

    if (cargando) {
        return <p>Cargando...</p>;
    }

    if (!usuario) {
        return <Navigate to="/login" replace />;
    }

    if (rol && usuario.rol !== rol) {
        return <h2>Acceso denegado</h2>;
    }

    return children;
}