import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    async function iniciarSesion(e) {
        e.preventDefault();
        setError('');
        setCargando(true);

        try {
            const usuario = await login(username, password);

            if (usuario.rol === 'encargado') {
                navigate('/encargado');
            } else if (usuario.rol === 'barista') {
                navigate('/barista');
            } else {
                navigate('/catalogo');
            }

        } catch (err) {
            setError(
                err.response?.status === 401
                    ? 'Usuario o contraseña incorrectos.'
                    : 'No se pudo iniciar sesión.'
            );
        } finally {
            setCargando(false);
        }
    }

    return (
        <div className="login-container">
            <form className="login-form" onSubmit={iniciarSesion}>
                <h1>Cafetería Fiores</h1>
                <h2>Iniciar sesión</h2>

                {error && <p className="error">{error}</p>}

                <label htmlFor="username">Usuario</label>
                <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    required
                />

                <label htmlFor="password">Contraseña</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                />

                <button type="submit" disabled={cargando}>
                    {cargando ? 'Ingresando...' : 'Iniciar sesión'}
                </button>
            </form>
        </div>
    );
}