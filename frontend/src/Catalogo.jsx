import { useEffect, useState } from 'react';
import api from './api';
import { useCarrito } from './CarritoContext';

export default function Catalogo() {
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [buscar, setBuscar] = useState('');
    const [categoria, setCategoria] = useState('');
    const [pagina, setPagina] = useState(1);
    const [siguiente, setSiguiente] = useState(false);
    const [anterior, setAnterior] = useState(false);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    const { agregar } = useCarrito();

    useEffect(() => {
        async function cargarCategorias() {
            try {
                let url = 'categorias/';
                let datos = [];

                while (url) {
                    const respuesta = await api.get(url);
                    datos = [...datos, ...respuesta.data.results];
                    url = respuesta.data.next;
                }

                setCategorias(datos);
            } catch {
                setError('No se pudieron cargar las categorías.');
            }
        }

        cargarCategorias();
    }, []);

    useEffect(() => {
        let activo = true;

        api.get('productos/', {
            params: {
                buscar,
                categoria,
                page: pagina
            }
        })
        .then(respuesta => {
            if (!activo) return;

            setProductos(respuesta.data.results);
            setSiguiente(Boolean(respuesta.data.next));
            setAnterior(Boolean(respuesta.data.previous));
            setError('');
        })
        .catch(() => {
            if (activo) {
                setError('No se pudieron cargar los productos.');
            }
        })
        .finally(() => {
            if (activo) setCargando(false);
        });

        return () => {
            activo = false;
        };
    }, [buscar, categoria, pagina]);

    function agregarProducto(producto) {
        const resultado = agregar(producto);

        setMensaje(resultado || 'Producto agregado al carrito.');
    }

    return (
        <main className="contenedor">
            <h1>Catálogo de productos</h1>

            <div className="filtros">
                <input
                    placeholder="Buscar por nombre o código..."
                    value={buscar}
                    onChange={e => {
                        setCargando(true);
                        setBuscar(e.target.value);
                        setPagina(1);
                    }}
                />

                <select
                    value={categoria}
                    onChange={e => {
                        setCargando(true);
                        setCategoria(e.target.value);
                        setPagina(1);
                    }}
                >
                    <option value="">Todas las categorías</option>

                    {categorias.map(c => (
                        <option key={c.id} value={c.id}>
                            {c.nombre}
                        </option>
                    ))}
                </select>
            </div>

            {mensaje && <p className="mensaje">{mensaje}</p>}
            {error && <p className="error">{error}</p>}

            {cargando ? (
                <p>Cargando productos...</p>
            ) : (
                <div className="productos-grid">
                    {productos.map(producto => (
                        <article
                            className="producto-card"
                            key={producto.id}
                        >
                            <h3>{producto.nombre}</h3>

                            <p>{producto.codigo}</p>

                            <h2>
                                ${producto.precio.toLocaleString('es-CL')}
                            </h2>

                            <p>Stock: {producto.stock}</p>

                            {!producto.disponible ? (
                                <p>No disponible</p>
                            ) : producto.stock <= 0 ? (
                                <p className="agotado">Agotado</p>
                            ) : (
                                <button
                                    onClick={() => agregarProducto(producto)}
                                >
                                    Agregar al carrito
                                </button>
                            )}
                        </article>
                    ))}

                    {productos.length === 0 && (
                        <p>No se encontraron productos.</p>
                    )}
                </div>
            )}

            <div className="paginacion">
                <button
                    disabled={!anterior || cargando}
                    onClick={() => {
                        setCargando(true);
                        setPagina(pagina - 1);
                    }}
                >
                    Anterior
                </button>

                <span>Página {pagina}</span>

                <button
                    disabled={!siguiente || cargando}
                    onClick={() => {
                        setCargando(true);
                        setPagina(pagina + 1);
                    }}
                >
                    Siguiente
                </button>
            </div>
        </main>
    );
}