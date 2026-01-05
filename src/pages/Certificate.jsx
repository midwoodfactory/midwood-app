import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ShieldCheck, Award, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '../supabaseClient';

const Certificate = () => {
    const { id } = useParams();
    const [certData, setCertData] = useState(null);


    useEffect(() => {
        const fetchCert = async () => {
            const { data, error } = await supabase.from('orders').select('*').eq('id', id).single();
            if (data) setCertData(data);
        };
        fetchCert();
    }, [id]);

    if (!certData) {
        return (
            <div className="min-h-screen bg-black text-white flex items-center justify-center">
                <p>Verificando autenticidad...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white text-black pt-32 pb-20 px-6 relative overflow-hidden">
            {/* Background Watermark */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                <img src="/logo-black-pdf.png" className="w-[800px] h-auto" />
            </div>

            <div className="container mx-auto max-w-3xl relative z-10 border-8 border-double border-gray-900 p-12 md:p-20 text-center">

                {/* Header */}
                <div className="mb-12">
                    <img src="/logo-black-pdf.png" className="h-24 md:h-32 mx-auto mb-6" />
                    <h1 className="text-2xl md:text-5xl font-serif font-bold tracking-widest mb-4 break-words">CERTIFICADO</h1>
                    <p className="text-lg md:text-xl tracking-[0.3em] uppercase">De Autenticidad</p>
                </div>

                <div className="w-24 h-1 bg-gold mx-auto mb-12"></div>

                {/* Content */}
                <p className="text-lg md:text-2xl font-serif text-gray-700 mb-8 leading-relaxed">
                    Este documento certifica que el mueble <span className="font-bold text-black">"{certData.model}"</span> con número de serie <span className="font-bold font-mono">{certData.id}</span> es un producto original de <span className="font-bold">MIDWOOD</span>.
                </p>

                <p className="text-base md:text-lg text-gray-600 mb-16 max-w-2xl mx-auto">
                    Ha sido fabricado artesanalmente bajo estrictos estándares de calidad, fusionando maderas nobles seleccionadas y estructuras de hierro de alta resistencia.
                </p>

                {/* Specs Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 text-left max-w-2xl mx-auto bg-gray-50 p-6 md:p-0 rounded-lg md:bg-transparent">
                    <div className="flex items-center gap-4">
                        <Calendar className="text-gold" size={32} />
                        <div>
                            <p className="text-xs uppercase tracking-widest text-gray-500">Fecha de Fabricación</p>
                            <p className="font-bold text-sm">{new Date(certData.created_at).toLocaleDateString()}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <Award className="text-gold" size={32} />
                        <div>
                            <p className="text-xs uppercase tracking-widest text-gray-500">Calidad</p>
                            <p className="font-bold text-sm">Premium Select</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <ShieldCheck className="text-gold" size={32} />
                        <div>
                            <p className="text-xs uppercase tracking-widest text-gray-500">Garantía</p>
                            <p className="font-bold text-sm">Estructural 50 Años</p>
                        </div>
                    </div>
                </div>

                {/* Signature Area */}
                <div className="mt-20 flex flex-col md:flex-row justify-center gap-12 md:gap-20 items-center">
                    <div className="text-center">
                        <div className="w-48 border-b border-black mb-2"></div>
                        <p className="text-xs uppercase tracking-widest">Director de Fabricación</p>
                    </div>
                    <div className="text-center">
                        <div className="w-48 border-b border-black mb-2"></div>
                        <p className="text-xs uppercase tracking-widest">Control de Calidad</p>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Certificate;
