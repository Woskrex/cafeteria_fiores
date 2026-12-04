import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { useCarrito } from './CarritoContext';

export default function Navbar() {
    const { usuario, logout } = useAuth();
    const { cantidadTotal } = useCarrito();
    const navigate = useNavigate();

    if (!usuario) {
        return null;
    }

    function cerrarSesion() {
        logout();
        navigate('/login');
    }

    return (
        <nav className="navbar">
            <h2>Cafetería Fiores</h2>

            <div className="nav-links">
                {usuario.rol === 'cliente' && (
                    <>
                        <Link to="/catalogo">Catálogo</Link>

                        <Link to="/carrito">
                            Carrito ({cantidadTotal})
                        </Link>

                        <Link to="/mis-pedidos">Mis pedidos</Link>
                    </>
                )}

                {usuario.rol === 'encargado' && (
                    <>
                        <Link to="/encargado">Productos</Link>
                        <Link to="/encargado/pedidos">Pedidos</Link>
                    </>
                )}

                {usuario.rol === 'barista' && (
                    <>
                        <Link to="/barista">Productos</Link>
                        <Link to="/barista/pedidos">Pedidos</Link>
                    </>
                )}
            </div>

            <div className="nav-usuario">
                <span>
                    {usuario.username} ({usuario.rol})
                </span>

                <button onClick={cerrarSesion}>
                    Cerrar sesión
                </button>
            </div>
        </nav>
    );
}