import { createContext, useContext, useEffect, useState } from 'react';
import api from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(null);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        if (!localStorage.getItem('access')) {
            setCargando(false);
            return;
        }

        api.get('me/')
            .then(response => setUsuario(response.data))
            .catch(() => {
                localStorage.removeItem('access');
                localStorage.removeItem('refresh');
                setUsuario(null);
            })
            .finally(() => setCargando(false));
    }, []);

    async function login(username, password) {
        const response = await api.post('auth/login/', {
            username,
            password
        });

        localStorage.setItem('access', response.data.access);
        localStorage.setItem('refresh', response.data.refresh);

        const perfil = await api.get('me/');

        setUsuario(perfil.data);

        return perfil.data;
    }

    function logout() {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        setUsuario(null);
    }

    return (
        <AuthContext.Provider value={{
            usuario,
            cargando,
            login,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}