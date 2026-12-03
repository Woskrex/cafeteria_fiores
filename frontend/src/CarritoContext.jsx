import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const CarritoContext = createContext(null);

export function CarritoProvider({ children }) {
    const [items, setItems] = useState([]);
    const { usuario } = useAuth();

    useEffect(() => {
        setItems([]);
    }, [usuario?.id]);

    function agregar(producto) {
        const existente = items.find(p => p.id === producto.id);

        if (cantidadTotal >= 10) {
            return 'El pedido no puede superar las 10 unidades.';
        }

        if (!producto.disponible || producto.stock <= 0) {
            return 'Producto no disponible.';
        }

        if (existente && existente.cantidad >= producto.stock) {
            return 'Stock insuficiente.';
        }

        if (existente) {
            setItems(anterior =>
                anterior.map(p =>
                    p.id === producto.id
                        ? { ...p, cantidad: p.cantidad + 1 }
                        : p
                )
            );
        } else {
            setItems(anterior => [
                ...anterior,
                { ...producto, cantidad: 1 }
            ]);
        }

        return null;
    }

    function quitar(id) {
        setItems(anterior =>
            anterior.filter(p => p.id !== id)
        );
    }

    function disminuir(id) {
        setItems(anterior =>
            anterior
                .map(p =>
                    p.id === id
                        ? { ...p, cantidad: p.cantidad - 1 }
                        : p
                )
                .filter(p => p.cantidad > 0)
        );
    }

    function vaciar() {
        setItems([]);
    }

    const cantidadTotal = items.reduce(
        (total, p) => total + p.cantidad, 0
    );

    const total = items.reduce(
        (suma, p) => suma + p.precio * p.cantidad, 0
    );

    return (
        <CarritoContext.Provider value={{
            items,
            agregar,
            quitar,
            disminuir,
            vaciar,
            cantidadTotal,
            total
        }}>
            {children}
        </CarritoContext.Provider>
    );
}

export function useCarrito() {
    return useContext(CarritoContext);
}