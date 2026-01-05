import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const location = useLocation();

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        setIsOpen(false);
    }, [location]);

    return (
        <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-black/80 backdrop-blur-md py-4' : 'bg-transparent py-6'}`}>
            <div className="container mx-auto px-6 flex justify-between items-center">
                <Link to="/" className="flex items-center gap-3">
                    <img src="/logo-final.png" alt="Midwood Logo" className="h-12 w-auto" />
                    <span className="text-2xl font-serif tracking-widest font-bold">MIDWOOD</span>
                </Link>

                {/* Desktop Menu */}
                <div className="hidden md:flex items-center space-x-12">
                    <Link to="/" className="text-sm tracking-widest hover:text-gold transition-colors">HOME</Link>
                    <Link to="/catalog" className="text-sm tracking-widest hover:text-gold transition-colors">COLLECTIONS</Link>
                    <Link to="/tracking" className="text-sm tracking-widest hover:text-gold transition-colors">SEGUIMIENTO</Link>
                    <Link to="/factory" className="text-sm tracking-widest text-gray-500 hover:text-white transition-colors">FACTORY</Link>
                    <button className="text-white hover:text-gold transition-colors">
                        <ShoppingBag size={20} />
                    </button>
                </div>

                {/* Mobile Menu Button */}
                <button className="md:hidden" onClick={() => setIsOpen(!isOpen)}>
                    {isOpen ? <X /> : <Menu />}
                </button>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden bg-black/95 backdrop-blur-xl overflow-hidden"
                    >
                        <div className="flex flex-col items-center py-10 space-y-8">
                            <Link to="/" className="text-xl tracking-widest">HOME</Link>
                            <Link to="/catalog" className="text-xl tracking-widest">COLLECTIONS</Link>
                            <Link to="/tracking" className="text-xl tracking-widest">SEGUIMIENTO</Link>
                            <Link to="/factory" className="text-sm tracking-widest text-gray-500">FACTORY ACCESS</Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
