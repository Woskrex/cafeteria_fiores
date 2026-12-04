import { useEffect, useState } from 'react';
import api from './api';

const formularioInicial = {
    categoria: '',
    codigo: '',
    nombre: '',
    precio: '',
    stock: '',
    disponible: true
};

export default function GestionProductos({ soloLectura = false }) {
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [formulario, setFormulario] = useState(formularioInicial);
    const [editando, setEditando] = useState(null);
    const [errores, setErrores] = useState({});
    const [mensaje, setMensaje] = useState('');
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);

    async function obtenerTodos(ruta) {
        let url = ruta;
        let datos = [];

        while (url) {
            const respuesta = await api.get(url);
            datos = [...datos, ...respuesta.data.results];
            url = respuesta.data.next;
        }

        return datos;
    }

    async function cargarDatos() {
        setCargando(true);

        try {
            const [listaProductos, listaCategorias] = await Promise.all([
                obtenerTodos('productos/'),
                obtenerTodos('categorias/')
            ]);

            setProductos(listaProductos);
            setCategorias(listaCategorias);
        } catch {
            setErrores({
                detail: 'No se pudieron cargar los datos.'
            });
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        cargarDatos();
    }, []);

    function cambiarCampo(e) {
        const { name, value, type, checked } = e.target;

        setFormulario(anterior => ({
            ...anterior,
            [name]: type === 'checkbox' ? checked : value
        }));
    }

    function limpiar() {
        setFormulario(formularioInicial);
        setEditando(null);
        setErrores({});
    }

    function editar(producto) {
        setFormulario({
            categoria: producto.categoria,
            codigo: producto.codigo,
            nombre: producto.nombre,
            precio: producto.precio,
            stock: producto.stock,
            disponible: producto.disponible
        });

        setEditando(producto.id);
        setErrores({});
        setMensaje(`Editando producto: ${producto.nombre}`);

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    async function guardar(e) {
        e.preventDefault();

        setErrores({});
        setMensaje('');
        setGuardando(true);

        try {
            const datos = {
                ...formulario,
                categoria: Number(formulario.categoria),
                precio: Number(formulario.precio),
                stock: Number(formulario.stock)
            };

            if (editando !== null) {
                await api.patch(`productos/${editando}/`, datos);
                setMensaje('Producto actualizado correctamente.');
            } else {
                await api.post('productos/', datos);
                setMensaje('Producto creado correctamente.');
            }

            limpiar();
            await cargarDatos();

        } catch (err) {
            setErrores(
                err.response?.data ||
                { detail: 'No se pudo guardar el producto.' }
            );
        } finally {
            setGuardando(false);
        }
    }

    async function eliminar(id) {
        if (!window.confirm('¿Deseas eliminar este producto?')) {
            return;
        }

        setErrores({});
        setMensaje('');
        setGuardando(true);

        try {
            await api.delete(`productos/${id}/`);

            if (editando === id) {
                limpiar();
            }

            setMensaje('Producto eliminado correctamente.');
            await cargarDatos();

        } catch (err) {
            setErrores(
                err.response?.data ||
                { detail: 'No se pudo eliminar el producto.' }
            );
        } finally {
            setGuardando(false);
        }
    }

    function errorCampo(campo) {
        if (!errores[campo]) return null;

        return (
            <p className="error">
                {[errores[campo]].flat().join(' ')}
            </p>
        );
    }

    return (
        <main className="contenedor">
            <h1>Gestión de productos</h1>

            {mensaje && <p className="mensaje">{mensaje}</p>}

            {errorCampo('detail')}
            {errorCampo('non_field_errors')}

            {!soloLectura && (
                <form onSubmit={guardar} className="formulario">
                    <h2>
                        {editando !== null
                            ? 'Editar producto'
                            : 'Crear producto'}
                    </h2>

                    <label>Categoría</label>
                    <select
                        name="categoria"
                        value={formulario.categoria}
                        onChange={cambiarCampo}
                        required
                    >
                        <option value="">Seleccionar categoría</option>

                        {categorias.map(c => (
                            <option key={c.id} value={c.id}>
                                {c.nombre}
                            </option>
                        ))}
                    </select>

                    {errorCampo('categoria')}

                    <label>Código</label>
                    <input
                        name="codigo"
                        placeholder="CAF-000"
                        value={formulario.codigo}
                        onChange={cambiarCampo}
                        required
                    />

                    {errorCampo('codigo')}

                    <label>Nombre</label>
                    <input
                        name="nombre"
                        value={formulario.nombre}
                        onChange={cambiarCampo}
                        required
                    />

                    {errorCampo('nombre')}

                    <label>Precio</label>
                    <input
                        type="number"
                        name="precio"
                        value={formulario.precio}
                        onChange={cambiarCampo}
                        required
                    />

                    {errorCampo('precio')}

                    <label>Stock</label>
                    <input
                        type="number"
                        name="stock"
                        value={formulario.stock}
                        onChange={cambiarCampo}
                        required
                    />

                    {errorCampo('stock')}

                    <label>
                        <input
                            type="checkbox"
                            name="disponible"
                            checked={formulario.disponible}
                            onChange={cambiarCampo}
                        />
                        Disponible
                    </label>

                    {errorCampo('disponible')}

                    <div className="acciones">
                        <button type="submit" disabled={guardando}>
                            {guardando ? 'Procesando...' : 'Guardar producto'}
                        </button>

                        {editando !== null && (
                            <button
                                type="button"
                                disabled={guardando}
                                onClick={limpiar}
                            >
                                Cancelar edición
                            </button>
                        )}
                    </div>
                </form>
            )}

            <h2>{soloLectura ? 'Productos disponibles' : 'Productos registrados'}</h2>

            {cargando ? (
                <p>Cargando productos...</p>
            ) : (
                <div className="tabla-responsive">
                    <table>
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Nombre</th>
                                <th>Precio</th>
                                <th>Stock</th>
                                <th>Disponible</th>
                                {!soloLectura && <th>Acciones</th>}
                            </tr>
                        </thead>

                        <tbody>
                            {productos.map(p => (
                                <tr key={p.id}>
                                    <td>{p.codigo}</td>
                                    <td>{p.nombre}</td>
                                    <td>
                                        ${p.precio.toLocaleString('es-CL')}
                                    </td>
                                    <td>{p.stock}</td>
                                    <td>{p.disponible ? 'Sí' : 'No'}</td>

                                    {!soloLectura && (
                                        <td>
                                            <div className="acciones">
                                                <button
                                                    disabled={guardando}
                                                    onClick={() => editar(p)}
                                                >
                                                    Editar
                                                </button>

                                                <button
                                                    className="btn-peligro"
                                                    disabled={guardando}
                                                    onClick={() => eliminar(p.id)}
                                                >
                                                    Eliminar
                                                </button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </main>
    );
}