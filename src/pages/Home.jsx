import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const Home = () => {
    return (
        <div className="w-full">
            {/* Hero Section */}
            <section className="h-screen relative flex items-center justify-center overflow-hidden">
                {/* Background Image Layer */}
                <div className="absolute inset-0 z-0">
                    <img
                        src="/assets/versailles_lifestyle_1767372808992.png"
                        alt="Midwood Lifestyle"
                        className="w-full h-full object-cover opacity-60"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black"></div>
                </div>

                {/* Content */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="relative z-10 text-center px-6"
                >
                    <div className="flex justify-center mb-6">
                        <img src="/logo-final.png" alt="Midwood Icon" className="h-40 w-auto" />
                    </div>
                    <h1 className="text-5xl md:text-8xl font-serif font-bold mb-8 leading-tight">
                        DISEÑO<br />ESTRUCTURAL
                    </h1>
                    <p className="max-w-xl mx-auto text-gray-300 mb-10 text-lg font-light">
                        Muebles de diseño y calidad que duran toda la vida. Fusionamos la calidez de la madera con la solidez del hierro estructural.
                    </p>
                    <Link to="/catalog" className="btn-primary text-lg px-10 py-4 inline-flex items-center group">
                        VER COLECCIONES
                    </Link>
                </motion.div>
            </section>

            {/* Featured Collections Preview */}
            <section className="py-32 bg-dark">
                <div className="container mx-auto px-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* Card 1 */}
                        <div className="relative aspect-[3/4] group overflow-hidden cursor-pointer">
                            <img src="/assets/haiku_bench_v3_1767344227909.png" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors"></div>
                            <div className="absolute bottom-8 left-8">
                                <p className="text-gold text-xs uppercase tracking-widest mb-2">Kyoto Zen</p>
                                <h3 className="text-3xl font-serif">Haiku</h3>
                            </div>
                        </div>
                        {/* Card 2 */}
                        <div className="relative aspect-[3/4] group overflow-hidden cursor-pointer md:-mt-16">
                            <img src="/assets/milano_orbit_desk_1767343260469.png" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors"></div>
                            <div className="absolute bottom-8 left-8">
                                <p className="text-gold text-xs uppercase tracking-widest mb-2">Milano Vortex</p>
                                <h3 className="text-3xl font-serif">Orbit</h3>
                            </div>
                        </div>
                        {/* Card 3 */}
                        <div className="relative aspect-[3/4] group overflow-hidden cursor-pointer">
                            <img src="/assets/soho_factory_table_v2_1767344258974.png" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors"></div>
                            <div className="absolute bottom-8 left-8">
                                <p className="text-gold text-xs uppercase tracking-widest mb-2">SoHo Industrial</p>
                                <h3 className="text-3xl font-serif">Factory</h3>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
