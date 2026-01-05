const Footer = () => {
    return (
        <footer className="bg-black py-20 border-t border-white/10">
            <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
                <div className="col-span-1 md:col-span-2">
                    <h2 className="text-2xl font-serif font-bold mb-6">MIDWOOD</h2>
                    <p className="text-gray-400 max-w-sm mb-6">
                        Artesanía moderna fusionada con diseño industrial. Piezas únicas fabricadas a mano en Argentina, inspiradas en Kyoto, París, Milán y SoHo.
                    </p>
                    <div className="flex space-x-4">
                        <div className="w-10 h-10 border border-white/20 flex items-center justify-center hover:border-gold hover:text-gold cursor-pointer transition-colors">IG</div>
                        <div className="w-10 h-10 border border-white/20 flex items-center justify-center hover:border-gold hover:text-gold cursor-pointer transition-colors">FB</div>
                        <div className="w-10 h-10 border border-white/20 flex items-center justify-center hover:border-gold hover:text-gold cursor-pointer transition-colors">PI</div>
                    </div>
                </div>

                <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest mb-6">Explorar</h3>
                    <ul className="space-y-4 text-gray-400">
                        <li className="hover:text-white cursor-pointer transition-colors">Catálogo</li>
                        <li className="hover:text-white cursor-pointer transition-colors">Materiales</li>
                        <li className="hover:text-white cursor-pointer transition-colors">Studio</li>
                        <li className="hover:text-white cursor-pointer transition-colors">Prensa</li>
                    </ul>
                </div>

                <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest mb-6">Contacto</h3>
                    <ul className="space-y-4 text-gray-400">
                        <li>hello@midwood.com.ar</li>
                        <li>+54 11 1234 5678</li>
                        <li>Av. del Libertador 1234,<br />Buenos Aires, Argentina</li>
                    </ul>
                </div>
            </div>
            <div className="container mx-auto px-6 mt-20 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between text-xs text-gray-600">
                <p>© 2026 MIDWOOD. Todos los derechos reservados.</p>
                <div className="space-x-4 mt-4 md:mt-0">
                    <span>Privacidad</span>
                    <span>Términos</span>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
