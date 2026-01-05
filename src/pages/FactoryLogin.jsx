import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const FactoryLogin = () => {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();
        if (password === 'midwood2026') {
            localStorage.setItem('factoryAuth', 'true');
            navigate('/factory/dashboard');
        } else {
            setError('Contraseña incorrecta');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden">
            {/* Abstract background */}
            <div className="absolute inset-0 z-0 opacity-20">
                <div className="absolute top-0 left-0 w-96 h-96 bg-gold rounded-full blur-[150px] -translate-x-1/2 -translate-y-1/2"></div>
            </div>

            <div className="glass-panel p-12 rounded-lg w-full max-w-md relative z-10 text-center flex flex-col items-center">
                <img src="/logo-final.png" alt="Midwood Factory" className="h-28 w-auto mb-6" />
                <h2 className="text-2xl font-serif mb-2">MIDWOOD FACTORY</h2>
                <p className="text-gray-500 text-sm mb-8">Acceso exclusivo para personal de planta</p>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Contraseña de acceso"
                            className="w-full bg-white/5 border border-white/10 p-3 text-center text-white focus:outline-none focus:border-gold transition-colors"
                        />
                    </div>
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <button type="submit" className="w-full btn-primary">
                        Ingresar
                    </button>
                </form>
            </div>
        </div>
    );
};

export default FactoryLogin;
