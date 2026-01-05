import { useState, useEffect } from 'react';
import { Search, CheckCircle, Clock, Circle } from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '../supabaseClient';

const Tracking = () => {
    const [orderId, setOrderId] = useState('');
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');


    const searchOrder = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setOrder(null);

        const { data, error } = await supabase
            .from('orders')
            .select('*')
            .ilike('id', orderId.trim())
            .single();

        if (error || !data) {
            setError('No encontramos un pedido con ese código. Por favor verificalo.');
        } else {
            setOrder(data);
        }
        setLoading(false);
    };

    const stages = [
        { id: 1, label: 'Pedido Recibido', icon: CheckCircle },
        { id: 2, label: 'Selección de Materiales', icon: Circle },
        { id: 3, label: 'Soldadura Estructural', icon: Circle },
        { id: 4, label: 'Ebanistería', icon: Circle },
        { id: 5, label: 'Laqueado y Terminación', icon: Circle },
        { id: 6, label: 'Control de Calidad', icon: Circle },
        { id: 7, label: 'Listo para Entrega', icon: CheckCircle }
    ];

    const getStageStatus = (stageId, currentStage) => {
        if (stageId < currentStage) return 'completed';
        if (stageId === currentStage) return 'current';
        return 'upcoming';
    };

    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-20 px-6">
            <div className="container mx-auto max-w-2xl">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-serif mb-4">Seguimiento de Pedido</h1>
                    <p className="text-gray-400">Ingresá tu código de seguimiento para ver el estado de tu mueble.</p>
                </div>

                {/* Search Box */}
                <form onSubmit={searchOrder} className="mb-16 relative">
                    <input
                        type="text"
                        value={orderId}
                        onChange={(e) => setOrderId(e.target.value)}
                        placeholder="Ej: MW-2024-001"
                        className="w-full bg-white/5 border border-white/10 rounded-full py-4 px-8 pr-16 text-lg focus:outline-none focus:border-gold transition-colors text-center uppercase tracking-widest"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="absolute right-2 top-2 bottom-2 bg-gold text-black rounded-full w-12 flex items-center justify-center hover:bg-white transition-colors"
                    >
                        {loading ? <div className="animate-spin rounded-full h-5 w-5 border-2 border-black border-t-transparent"></div> : <Search size={20} />}
                    </button>
                    {error && <p className="text-red-500 mt-4 text-center">{error}</p>}
                </form>

                {/* Results */}
                {order && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white/5 border border-white/10 rounded-2xl p-8"
                    >
                        <div className="flex justify-between items-start mb-8 border-b border-white/10 pb-6">
                            <div>
                                <p className="text-sm text-gray-500 uppercase tracking-widest mb-1">Modelo</p>
                                <h2 className="text-2xl font-serif text-gold">{order.model}</h2>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-500 uppercase tracking-widest mb-1">Cliente</p>
                                <h3 className="text-xl">{order.client}</h3>
                            </div>
                        </div>

                        {/* Timeline */}
                        <div className="relative pl-8 border-l border-white/10 space-y-10">
                            {stages.map((stage) => {
                                const status = getStageStatus(stage.id, order.stage);
                                const isCompleted = status === 'completed';
                                const isCurrent = status === 'current';

                                return (
                                    <div key={stage.id} className={`relative ${status === 'upcoming' ? 'opacity-40' : 'opacity-100'}`}>
                                        <div className={`absolute -left-[41px] top-1 rounded-full p-1 ${isCurrent ? 'bg-gold text-black' : isCompleted ? 'bg-green-500 text-black' : 'bg-black border border-gray-600'}`}>
                                            {isCompleted ? <CheckCircle size={16} /> : isCurrent ? <Clock size={16} /> : <Circle size={16} />}
                                        </div>
                                        <h4 className={`text-lg ${isCurrent ? 'text-gold font-bold' : 'text-white'}`}>{stage.label}</h4>
                                        {isCurrent && <p className="text-sm text-gray-400 mt-1">En proceso actual</p>}
                                    </div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default Tracking;
