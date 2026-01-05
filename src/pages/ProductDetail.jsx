import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import catalogData from '../data/catalog.json';

const ProductDetail = () => {
    const { id } = useParams();
    const product = catalogData.find(p => p.id === id);

    if (!product) return <div className="pt-40 text-center">Producto no encontrado</div>;

    return (
        <div className="pt-32 min-h-screen bg-dark pb-20">
            <div className="container mx-auto px-6">
                <Link to="/catalog" className="inline-flex items-center text-gray-500 hover:text-white mb-10 transition-colors">
                    <ArrowLeft size={16} className="mr-2" />
                    Volver al Catálogo
                </Link>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
                    {/* Image */}
                    <div className="bg-gray-900 aspect-square overflow-hidden">
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    </div>

                    {/* Info */}
                    <div>
                        <h4 className="text-gold uppercase tracking-widest text-sm mb-4">{product.collection}</h4>
                        <h1 className="text-5xl font-serif mb-6">{product.name}</h1>
                        <p className="text-2xl text-gray-300 mb-8">${product.price.toLocaleString()}</p>

                        <div className="prose prose-invert mb-10 text-gray-400">
                            <p>{product.description}</p>
                            <p>Fabricado artesanalmente utilizando materiales de primera calidad. Estructura de hierro estructural y maderas finamente seleccionadas.</p>
                        </div>

                        <div className="flex space-x-4 mb-12">
                            <button className="flex-1 btn-primary flex justify-center items-center">
                                <ShoppingBag size={18} className="mr-2" />
                                Agregar al Carrito
                            </button>
                            <button className="btn-outline">
                                Consultar
                            </button>
                        </div>

                        {/* Specs Mockup */}
                        <div className="border-t border-white/10 pt-8">
                            <h3 className="text-lg font-serif mb-4">Especificaciones</h3>
                            <ul className="text-sm text-gray-400 space-y-2">
                                <li className="flex justify-between"><span>Material</span> <span>Hierro y Madera</span></li>
                                <li className="flex justify-between"><span>Tiempo de Entrega</span> <span>45-60 días</span></li>
                                <li className="flex justify-between"><span>Origen</span> <span>Buenos Aires, Argentina</span></li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
