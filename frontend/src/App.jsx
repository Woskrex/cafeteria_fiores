import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import { CarritoProvider } from './CarritoContext';

import Login from './Login';
import Navbar from './Navbar';
import RutaProtegida from './RutaProtegida';

import Catalogo from './Catalogo';
import Carrito from './Carrito';
import MisPedidos from './MisPedidos';
import GestionProductos from './GestionProductos';
import GestionPedidos from './GestionPedidos';

import './App.css';

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <CarritoProvider>
                    <Navbar />

                    <Routes>
                        <Route path="/" element={<Navigate to="/login" replace />} />

                        <Route path="/login" element={<Login />} />

                        <Route path="/catalogo" element={
                            <RutaProtegida rol="cliente">
                                <Catalogo />
                            </RutaProtegida>
                        } />

                        <Route path="/carrito" element={
                            <RutaProtegida rol="cliente">
                                <Carrito />
                            </RutaProtegida>
                        } />

                        <Route path="/mis-pedidos" element={
                            <RutaProtegida rol="cliente">
                                <MisPedidos />
                            </RutaProtegida>
                        } />

                        <Route path="/encargado" element={
                            <RutaProtegida rol="encargado">
                                <GestionProductos />
                            </RutaProtegida>
                        } />

                        <Route path="/encargado/pedidos" element={
                            <RutaProtegida rol="encargado">
                                <GestionPedidos />
                            </RutaProtegida>
                        } />

                        <Route path="/barista" element={
                            <RutaProtegida rol="barista">
                                <GestionProductos soloLectura />
                            </RutaProtegida>
                        } />

                        <Route path="/barista/pedidos" element={
                            <RutaProtegida rol="barista">
                                <GestionPedidos />
                            </RutaProtegida>
                        } />

                        <Route path="*" element={<Navigate to="/login" replace />} />
                    </Routes>
                </CarritoProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}