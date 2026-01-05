import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import catalogData from '../data/catalog.json';

const Catalog = () => {
    const [filter, setFilter] = useState('All');
    const collections = ['All', 'Kyoto Zen', 'Parisian Époque', 'Milano Vortex', 'SoHo Industrial'];
    const styles = ['Kyoto Zen', 'Parisian Époque', 'Milano Vortex', 'SoHo Industrial'];

    // Helper to map collection to background class
    const getBgClass = (col) => {
        switch (col) {
            case 'Kyoto Zen': return 'bg-kyoto border-t border-white/5';
            case 'Parisian Époque': return 'bg-parisiean border-t border-gold/10';
            case 'Milano Vortex': return 'bg-milano border-t border-blue-900/20';
            case 'SoHo Industrial': return 'bg-soho border-t border-white/5';
            default: return '';
        }
    };

    const activeCollections = filter === 'All'
        ? styles
        : styles.filter(s => s === filter);

    return (
        <div className="pt-32 min-h-screen bg-dark">
            <div className="container mx-auto px-6 mb-12">
                <h1 className="text-5xl font-serif mb-12 text-center">Colecciones</h1>

                {/* Filters */}
                <div className="flex flex-wrap justify-center gap-6">
                    {collections.map(c => (
                        <button
                            key={c}
                            onClick={() => setFilter(c)}
                            className={`text-sm tracking-widest uppercase pb-2 border-b-2 transition-colors ${filter === c ? 'border-gold text-white' : 'border-transparent text-gray-500 hover:text-white'
                                }`}
                        >
                            {c}
                        </button>
                    ))}
                </div>
            </div>

            <div className="pb-20">
                {activeCollections.map(collectionName => {
                    const items = catalogData.filter(i => i.collection === collectionName);
                    if (items.length === 0) return null;

                    return (
                        <section key={collectionName} className={`py-20 ${getBgClass(collectionName)}`}>
                            <div className="container mx-auto px-6">
                                <div className="flex items-center mb-10">
                                    <h2 className="text-3xl font-serif mr-4">{collectionName}</h2>
                                    <div className="h-px bg-white/20 flex-grow"></div>
                                </div>

                                <motion.div
                                    layout
                                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
                                >
                                    {items.map((item) => (
                                        <motion.div
                                            layout
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            key={item.id}
                                        >
                                            <Link to={`/product/${item.id}`} className="group block">
                                                <div className="relative aspect-square overflow-hidden mb-6 bg-black/50 shadow-2xl">
                                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors"></div>
                                                </div>
                                                <div>
                                                    <div className="flex justify-between items-baseline mb-2">
                                                        <h3 className="text-xl font-serif text-white group-hover:text-gold transition-colors">{item.name}</h3>
                                                        <span className="text-sm text-gray-400">${item.price.toLocaleString()}</span>
                                                    </div>
                                                </div>
                                            </Link>
                                        </motion.div>
                                    ))}
                                </motion.div>
                            </div>
                        </section>
                    );
                })}
            </div>
        </div>
    );
};

export default Catalog;
