import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCarrito } from './CarritoContext';
import api from './api';

export default function Carrito() {
    const {
        items,
        agregar,
        disminuir,
        quitar,
        vaciar,
        cantidadTotal,
        total
    } = useCarrito();

    const [hora, setHora] = useState('');
    const [observacion, setObservacion] = useState('');
    const [error, setError] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [cargando, setCargando] = useState(false);

    async function confirmarPedido(e) {
        e.preventDefault();
        setError('');
        setMensaje('');
        setCargando(true);

        try {
            const respuesta = await api.post('pedidos/', {
                hora_retiro: hora,
                observacion,
                productos: items.map(p => ({
                    producto: p.id,
                    cantidad: p.cantidad
                }))
            });

            setMensaje(
                `Pedido #${respuesta.data.id} confirmado correctamente.`
            );

            vaciar();
            setHora('');
            setObservacion('');

        } catch (err) {
            const datos = err.response?.data;

            setError(
                datos
                    ? Object.values(datos).flat().map(valor =>
                        typeof valor === 'object'
                            ? JSON.stringify(valor)
                            : valor
                    ).join(' ')
                    : 'No se pudo confirmar el pedido.'
            );

        } finally {
            setCargando(false);
        }
    }

    return (
        <main className="contenedor">
            <h1>Carrito de compras</h1>

            {error && <p className="error">{error}</p>}
            {mensaje && <p className="mensaje">{mensaje}</p>}

            {items.length === 0 ? (
                <>
                    <p>Tu carrito está vacío.</p>
                    <Link to="/catalogo">Volver al catálogo</Link>
                </>
            ) : (
                <>
                    {items.map(p => (
                        <article className="carrito-item" key={p.id}>
                            <h3>{p.nombre}</h3>

                            <p>
                                ${p.precio.toLocaleString('es-CL')}
                            </p>

                            <div className="acciones">
                                <button
                                    disabled={cargando}
                                    onClick={() => disminuir(p.id)}
                                >
                                    -
                                </button>

                                <span>{p.cantidad}</span>

                                <button
                                    disabled={cargando}
                                    onClick={() => {
                                        setError(agregar(p) || '');
                                    }}
                                >
                                    +
                                </button>

                                <button
                                    disabled={cargando}
                                    onClick={() => quitar(p.id)}
                                >
                                    Quitar
                                </button>
                            </div>

                            <p>
                                Subtotal: $
                                {(p.precio * p.cantidad).toLocaleString('es-CL')}
                            </p>
                        </article>
                    ))}

                    <h3>Unidades: {cantidadTotal}/10</h3>

                    <h2>Total estimado: ${total.toLocaleString('es-CL')}</h2>

                    <form onSubmit={confirmarPedido}>
                        <label htmlFor="hora">
                            Hora de retiro
                        </label>

                        <input
                            id="hora"
                            type="time"
                            min="08:00"
                            max="18:00"
                            value={hora}
                            onChange={e => setHora(e.target.value)}
                            required
                        />

                        <label htmlFor="observacion">
                            Observación (opcional)
                        </label>

                        <textarea
                            id="observacion"
                            value={observacion}
                            onChange={e => setObservacion(e.target.value)}
                        />

                        <button type="submit" disabled={cargando}>
                            {cargando
                                ? 'Confirmando...'
                                : 'Confirmar pedido'}
                        </button>
                    </form>
                </>
            )}
        </main>
    );
}