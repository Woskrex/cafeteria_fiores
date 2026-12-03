import { useEffect, useState } from 'react';
import api from './api';

const estados = [
    'Pendiente',
    'En preparación',
    'Listo',
    'Entregado',
    'Cancelado'
];

const flujo = {
    'Pendiente': 'En preparación',
    'En preparación': 'Listo',
    'Listo': 'Entregado'
};

export default function GestionPedidos() {
    const [pedidos, setPedidos] = useState([]);
    const [estado, setEstado] = useState('');
    const [cargando, setCargando] = useState(true);
    const [procesando, setProcesando] = useState(null);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');

    async function cargarPedidos(filtro) {
        setCargando(true);
        setError('');

        try {
            let url = 'pedidos/?estado=' + encodeURIComponent(filtro);
            let datos = [];

            while (url) {
                const respuesta = await api.get(url);
                datos = [...datos, ...respuesta.data.results];
                url = respuesta.data.next;
            }

            setPedidos(datos);

        } catch {
            setError('No se pudieron cargar los pedidos.');
        } finally {
            setCargando(false);
        }
    }

    useEffect(() => {
        cargarPedidos(estado);
    }, [estado]);

    async function avanzarPedido(id) {
        setProcesando(id);
        setError('');
        setMensaje('');

        try {
            const respuesta = await api.post(
                `pedidos/${id}/avanzar/`
            );

            setMensaje(
                `Pedido #${id}: ${respuesta.data.estado}`
            );

            await cargarPedidos(estado);

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                'No se pudo avanzar el pedido.'
            );
        } finally {
            setProcesando(null);
        }
    }

    return (
        <main className="contenedor">
            <h1>Pedidos del día</h1>

            <div className="filtros">
                <label>Filtrar por estado</label>

                <select
                    value={estado}
                    onChange={e => setEstado(e.target.value)}
                    disabled={cargando || procesando !== null}
                >
                    <option value="">Todos los estados</option>

                    {estados.map(e => (
                        <option key={e} value={e}>
                            {e}
                        </option>
                    ))}
                </select>

                <button
                    disabled={cargando || procesando !== null}
                    onClick={() => cargarPedidos(estado)}
                >
                    Actualizar
                </button>
            </div>

            {error && <p className="error">{error}</p>}
            {mensaje && <p className="mensaje">{mensaje}</p>}

            {cargando ? (
                <p>Cargando pedidos...</p>
            ) : (
                <>
                    {pedidos.length === 0 && (
                        <p>No hay pedidos para mostrar.</p>
                    )}

                    {pedidos.map(pedido => (
                        <article
                            className="pedido-card"
                            key={pedido.id}
                        >
                            <h2>Pedido #{pedido.id}</h2>

                            <p>Cliente: {pedido.cliente_nombre}</p>

                            <p>Hora de retiro: {pedido.hora_retiro}</p>

                            <p>
                                Estado: <strong>{pedido.estado}</strong>
                            </p>

                            <ul>
                                {pedido.detalles.map(detalle => (
                                    <li key={detalle.id}>
                                        {detalle.producto_nombre}
                                        {' — '}
                                        {detalle.cantidad} unidades
                                        {' — $'}
                                        {detalle.subtotal.toLocaleString('es-CL')}
                                    </li>
                                ))}
                            </ul>

                            {pedido.observacion && (
                                <p>
                                    Observación: {pedido.observacion}
                                </p>
                            )}

                            <h3>
                                Total: ${pedido.total.toLocaleString('es-CL')}
                            </h3>

                            {flujo[pedido.estado] && (
                                <button
                                    disabled={procesando !== null}
                                    onClick={() => avanzarPedido(pedido.id)}
                                >
                                    {procesando === pedido.id
                                        ? 'Procesando...'
                                        : `Cambiar a ${flujo[pedido.estado]}`}
                                </button>
                            )}
                        </article>
                    ))}
                </>
            )}
        </main>
    );
}