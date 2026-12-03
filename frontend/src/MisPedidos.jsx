import { useEffect, useState } from 'react';
import api from './api';

export default function MisPedidos() {
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [cancelando, setCancelando] = useState(null);

    async function cargarPedidos() {
        setCargando(true);
        setError('');

        try {
            let url = 'pedidos/';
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
        cargarPedidos();
    }, []);

    async function cancelarPedido(id) {
        if (!window.confirm('¿Deseas cancelar este pedido?')) {
            return;
        }

        setError('');
        setMensaje('');
        setCancelando(id);

        try {
            await api.post(`pedidos/${id}/cancelar/`);

            setMensaje('Pedido cancelado correctamente.');
            await cargarPedidos();

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                'No se pudo cancelar el pedido.'
            );
        } finally {
            setCancelando(null);
        }
    }

    return (
        <main className="contenedor">
            <h1>Mis pedidos</h1>

            {error && <p className="error">{error}</p>}
            {mensaje && <p className="mensaje">{mensaje}</p>}

            {cargando ? (
                <p>Cargando pedidos...</p>
            ) : (
                <>
                    {pedidos.length === 0 && (
                        <p>Todavía no tienes pedidos.</p>
                    )}

                    {pedidos.map(pedido => (
                        <article
                            className="pedido-card"
                            key={pedido.id}
                        >
                            <h2>Pedido #{pedido.id}</h2>

                            <p>
                                Fecha: {new Date(pedido.fecha)
                                    .toLocaleString('es-CL')}
                            </p>

                            <p>Retiro: {pedido.hora_retiro}</p>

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
                                <p>Observación: {pedido.observacion}</p>
                            )}

                            <h3>
                                Total: ${pedido.total.toLocaleString('es-CL')}
                            </h3>

                            {pedido.estado === 'Pendiente' && (
                                <button
                                    className="btn-peligro"
                                    disabled={cancelando !== null}
                                    onClick={() => cancelarPedido(pedido.id)}
                                >
                                    {cancelando === pedido.id
                                        ? 'Cancelando...'
                                        : 'Cancelar pedido'}
                                </button>
                            )}
                        </article>
                    ))}
                </>
            )}
        </main>
    );
}