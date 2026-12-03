import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import Login from './Login';
import Navbar from './Navbar';
import RutaProtegida from './RutaProtegida';
import './App.css';

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Navbar />

                <Routes>
                    <Route path="/" element={<Navigate to="/login" replace />} />
                    <Route path="/login" element={<Login />} />

                    <Route path="/catalogo" element={
                        <RutaProtegida rol="cliente">
                            <h2>Catálogo de productos</h2>
                        </RutaProtegida>
                    } />

                    <Route path="/carrito" element={
                        <RutaProtegida rol="cliente">
                            <h2>Carrito de compras</h2>
                        </RutaProtegida>
                    } />

                    <Route path="/mis-pedidos" element={
                        <RutaProtegida rol="cliente">
                            <h2>Mis pedidos</h2>
                        </RutaProtegida>
                    } />

                    <Route path="/encargado" element={
                        <RutaProtegida rol="encargado">
                            <h2>Gestión de productos</h2>
                        </RutaProtegida>
                    } />

                    <Route path="/encargado/pedidos" element={
                        <RutaProtegida rol="encargado">
                            <h2>Gestión de pedidos</h2>
                        </RutaProtegida>
                    } />

                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}