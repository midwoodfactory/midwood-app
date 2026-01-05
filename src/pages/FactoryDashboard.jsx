import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import catalogData from '../data/catalog.json';
import { FileText, Hammer, LogOut, Calculator } from 'lucide-react';


class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }
    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-8">
                    <h1 className="text-3xl text-red-500 mb-4">Algo salió mal</h1>
                    <p className="text-gray-400 mb-4">Error: {this.state.error?.message}</p>
                    <button onClick={() => window.location.reload()} className="btn-primary">Recargar Página</button>
                </div>
            );
        }
        return this.props.children;
    }
}

import { supabase } from '../supabaseClient';

// ... ErrorBoundary ...

const DashboardContent = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('blueprints');
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [selectedPlan, setSelectedPlan] = useState(null);
    const [isCreatingOrder, setIsCreatingOrder] = useState(false);
    const [newOrder, setNewOrder] = useState({ id: '', client: '', model: '', stage: 1 });

    useEffect(() => {
        const auth = localStorage.getItem('factoryAuth');
        if (!auth) navigate('/factory');
    }, [navigate]);

    const fetchOrders = async () => {
        const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
        if (error) console.error("Error fetching orders:", error);
        else setOrders(data || []);
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('factoryAuth');
        navigate('/factory');
    };

    const handleCreateOrder = async (e) => {
        e.preventDefault();
        const { error } = await supabase.from('orders').insert([newOrder]);
        if (error) {
            alert("Error al crear pedido: " + error.message);
        } else {
            fetchOrders();
            setIsCreatingOrder(false);
            setNewOrder({ id: '', client: '', model: '', stage: 1 });
            setSelectedOrder(newOrder); // Optimistic select, though wait for fetch is safer. We'll rely on fetch.
        }
    };

    const updateStage = async (orderId, newStage) => {
        const { error } = await supabase.from('orders').update({ stage: parseInt(newStage) }).eq('id', orderId);

        if (error) {
            console.error("Error updating stage:", error);
        } else {
            fetchOrders();
            if (selectedOrder && selectedOrder.id === orderId) {
                setSelectedOrder({ ...selectedOrder, stage: parseInt(newStage) });
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            {/* Header */}
            <header className="bg-black border-b border-white/10 p-6 flex justify-between items-center sticky top-0 z-40">
                <div className="flex items-center space-x-4">
                    <h1 className="text-xl font-bold tracking-widest text-gold">MIDWOOD FACTORY</h1>
                    <span className="bg-white/10 px-2 py-1 text-xs rounded">v2.1.0</span>
                </div>
                <div className="flex items-center gap-6">
                    <nav className="flex bg-white/5 rounded p-1">
                        <button
                            onClick={() => setActiveTab('blueprints')}
                            className={`px-4 py-1 text-sm rounded transition-colors ${activeTab === 'blueprints' ? 'bg-gold text-black font-bold' : 'text-gray-400 hover:text-white'}`}
                        >
                            Planos
                        </button>
                        <button
                            onClick={() => setActiveTab('orders')}
                            className={`px-4 py-1 text-sm rounded transition-colors ${activeTab === 'orders' ? 'bg-gold text-black font-bold' : 'text-gray-400 hover:text-white'}`}
                        >
                            Pedidos & QR
                        </button>
                    </nav>
                    <button onClick={handleLogout} className="text-gray-400 hover:text-white flex items-center text-sm">
                        <LogOut size={16} className="mr-2" /> Salir
                    </button>
                </div>
            </header>

            <div className="bg-black/50 p-4 border-b border-white/10 flex justify-center">
                <Link to="/factory/calculator" className="btn-primary flex items-center py-2 text-sm">
                    <Calculator className="mr-2" size={18} /> Calculadora & Optimizador
                </Link>
            </div>

            {/* Responsive Container: Stack on mobile, Side-by-side on desktop */}
            <div className="flex flex-col md:flex-row h-[calc(100vh-145px)] overflow-hidden">
                {/* MODE: ORDERS */}
                {activeTab === 'orders' && (
                    <>
                        {/* Sidebar: Order List */}
                        <div className="w-full md:w-1/3 h-1/3 md:h-full border-b md:border-b-0 md:border-r border-white/10 overflow-y-auto bg-black/50">
                            <div className="p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-sm uppercase tracking-widest text-gray-500">Pedidos Activos</h2>
                                    <button onClick={() => setIsCreatingOrder(true)} className="text-gold text-sm hover:underline">+ Nuevo</button>
                                </div>

                                {isCreatingOrder && (
                                    <form onSubmit={handleCreateOrder} className="bg-white/5 p-4 rounded mb-6 border border-gold/30">
                                        <input
                                            placeholder="ID (ej: MW-001)"
                                            className="w-full bg-black border border-white/20 rounded p-2 mb-2 text-sm"
                                            value={newOrder.id}
                                            onChange={e => setNewOrder({ ...newOrder, id: e.target.value })}
                                            required
                                        />
                                        <input
                                            placeholder="Cliente"
                                            className="w-full bg-black border border-white/20 rounded p-2 mb-2 text-sm"
                                            value={newOrder.client}
                                            onChange={e => setNewOrder({ ...newOrder, client: e.target.value })}
                                            required
                                        />
                                        <input
                                            placeholder="Modelo"
                                            className="w-full bg-black border border-white/20 rounded p-2 mb-2 text-sm"
                                            value={newOrder.model}
                                            onChange={e => setNewOrder({ ...newOrder, model: e.target.value })}
                                            required
                                        />
                                        <div className="flex gap-2">
                                            <button type="submit" className="bg-gold text-black text-xs px-3 py-2 rounded font-bold">Crear</button>
                                            <button type="button" onClick={() => setIsCreatingOrder(false)} className="text-gray-400 text-xs px-2">Cancelar</button>
                                        </div>
                                    </form>
                                )}

                                <div className="space-y-2">
                                    {orders.map(order => (
                                        <div
                                            key={order.id}
                                            onClick={() => setSelectedOrder(order)}
                                            className={`p-4 border border-white/5 cursor-pointer hover:bg-white/5 transition-colors ${selectedOrder?.id === order.id ? 'bg-white/10 border-gold/50' : ''}`}
                                        >
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="font-bold text-lg">{order.id}</span>
                                                <span className="text-xs text-gold border border-gold px-1 rounded">Etapa {order.stage}</span>
                                            </div>
                                            <div className="text-sm text-gray-400">{order.client}</div>
                                            <div className="text-xs text-gray-500">{order.model}</div>
                                        </div>
                                    ))}
                                    {orders.length === 0 && !isCreatingOrder && (
                                        <p className="text-gray-600 text-center py-8 text-sm">No hay pedidos activos.</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Main: Order Details & QR */}
                        <div className="w-full md:w-2/3 h-2/3 md:h-full bg-gray-800 p-4 md:p-8 overflow-y-auto flex items-center justify-center">
                            {selectedOrder ? (
                                <div className="bg-black p-6 md:p-8 rounded-xl border border-white/10 max-w-2xl w-full text-center">
                                    <h2 className="text-2xl md:text-3xl text-gold font-serif mb-2">{selectedOrder.model}</h2>
                                    <p className="text-gray-400 mb-8 text-sm md:text-base">Cliente: {selectedOrder.client} | ID: {selectedOrder.id}</p>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 mb-8">
                                        <div className="text-left order-2 md:order-1">
                                            <label className="block text-xs uppercase tracking-widest text-gray-500 mb-2">Estado Actual</label>
                                            <select
                                                value={selectedOrder.stage}
                                                onChange={(e) => updateStage(selectedOrder.id, e.target.value)}
                                                className="w-full bg-white/5 border border-white/20 rounded p-3 text-white"
                                            >
                                                <option value="1" className="text-black">1. Pedido Recibido</option>
                                                <option value="2" className="text-black">2. Selección de Materiales</option>
                                                <option value="3" className="text-black">3. Soldadura Estructural</option>
                                                <option value="4" className="text-black">4. Ebanistería</option>
                                                <option value="5" className="text-black">5. Laqueado</option>
                                                <option value="6" className="text-black">6. Control de Calidad</option>
                                                <option value="7" className="text-black">7. Listo para Entrega</option>
                                            </select>
                                            <p className="text-xs text-gray-500 mt-2">
                                                * Actualizar esto notificará al cliente en el portal de seguimiento.
                                            </p>
                                        </div>

                                        <div className="flex flex-col items-center justify-center bg-white p-4 rounded-lg order-1 md:order-2">
                                            {/* We need to dynamically import QRCode or pass it if possible. 
                                                Since we can't import inside render, we assume it's imported at top.
                                                WAIT: I need to add the import statement at the top of the file!
                                            */}
                                            <div className="w-32 h-32 bg-gray-200 flex items-center justify-center mb-2">
                                                <img
                                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${window.location.origin}/certificate/${selectedOrder.id}`}
                                                    alt="QR Code"
                                                    className="w-full h-full object-contain"
                                                />
                                            </div>
                                            <p className="text-black text-xs font-bold font-mono">{selectedOrder.id}</p>
                                            <p className="text-gray-500 text-[10px] uppercase mt-1">Escanear para Certificado</p>
                                        </div>
                                    </div>

                                    <div className="border-t border-white/10 pt-6 flex justify-center gap-4">
                                        <a
                                            href={`/certificate/${selectedOrder.id}`}
                                            target="_blank"
                                            className="text-gold hover:underline text-sm"
                                        >
                                            Ver Certificado Digital &rarr;
                                        </a>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-gray-600">Seleccioná un pedido para gestionar.</p>
                            )}
                        </div>
                    </>
                )}


                {/* MODE: BLUEPRINTS (Original Code) */}
                {activeTab === 'blueprints' && (
                    <>
                        {/* Sidebar / List */}
                        <div className="w-full md:w-1/3 h-1/3 md:h-full border-b md:border-b-0 md:border-r border-white/10 overflow-y-auto bg-black/50">
                            <div className="p-6">
                                <h2 className="text-sm uppercase tracking-widest text-gray-500 mb-4">Catálogo de Planos</h2>
                                <div className="space-y-2">
                                    {catalogData.map(item => (
                                        <div
                                            key={item.id}
                                            onClick={() => setSelectedPlan(item)}
                                            className={`p-4 border border-white/5 cursor-pointer hover:bg-white/5 transition-colors ${selectedPlan?.id === item.id ? 'bg-white/10 border-gold/50' : ''}`}
                                        >
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="font-bold">{item.name}</span>
                                                <span className="text-xs text-gray-500">{item.collection}</span>
                                            </div>
                                            <div className="flex items-center text-xs text-gray-400 space-x-3">
                                                <span className="flex items-center"><FileText size={12} className="mr-1" /> Plano</span>
                                                <span className="flex items-center"><Hammer size={12} className="mr-1" /> Iron/Wood</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Main Content / Plan Viewer */}
                        <div className="w-full md:w-2/3 h-2/3 md:h-full bg-gray-800 p-4 md:p-8 overflow-y-auto relative">
                            {selectedPlan ? (
                                <div className="max-w-4xl mx-auto">
                                    <h2 className="text-2xl md:text-3xl font-serif mb-2">{selectedPlan.name}</h2>
                                    <p className="text-gold mb-8 text-sm md:text-base">Especificaciones Técnicas y Planos de Corte</p>

                                    <div className="bg-white p-2 rounded shadow-2xl mb-8">
                                        <img src={selectedPlan.plans} alt={`Plano ${selectedPlan.name}`} className="w-full" />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="bg-black/40 p-6 rounded border border-white/5">
                                            <h3 className="text-lg font-bold mb-4">Lista de Materiales</h3>
                                            <ul className="text-sm text-gray-300 space-y-2 list-disc list-inside">
                                                <li>Tubo Estructural (según colección)</li>
                                                <li>Madera Maciza / Enchapado</li>
                                                <li>Laca poliuretanica mate</li>
                                                <li>Tornillos autoperforantes negros</li>
                                            </ul>
                                        </div>
                                        <div className="bg-black/40 p-6 rounded border border-white/5">
                                            <h3 className="text-lg font-bold mb-4">Proceso</h3>
                                            <ol className="text-sm text-gray-300 space-y-2 list-decimal list-inside">
                                                <li>Corte de perfiles</li>
                                                <li>Soldadura de estructura</li>
                                                <li>Pulido de uniones</li>
                                                <li>Corte y laqueado de madera</li>
                                                <li>Ensamblaje final</li>
                                            </ol>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-gray-600">
                                    <FileText size={48} className="mb-4 opacity-20" />
                                    <p>Seleccione un item para ver su plano de fabricación</p>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

const FactoryDashboard = () => (
    <ErrorBoundary>
        <DashboardContent />
    </ErrorBoundary>
);

export default FactoryDashboard;
