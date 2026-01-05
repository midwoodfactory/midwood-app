import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import ProductDetail from './pages/ProductDetail';
import FactoryLogin from './pages/FactoryLogin';
import FactoryDashboard from './pages/FactoryDashboard';
import FactoryCalculator from './pages/FactoryCalculator';
import Tracking from './pages/Tracking';
import Certificate from './pages/Certificate';

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Layout() {
  const location = useLocation();
  const isFactory = location.pathname.startsWith('/factory');

  return (
    <div className="flex flex-col min-h-screen">
      {!isFactory && <Navbar />}
      <ScrollToTop />
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/tracking" element={<Tracking />} />
            <Route path="/certificate/:id" element={<Certificate />} />
            <Route path="/factory" element={<FactoryLogin />} />
            <Route path="/factory/dashboard" element={<FactoryDashboard />} />
            <Route path="/factory/calculator" element={<FactoryCalculator />} />
          </Routes>
        </AnimatePresence>
      </main>
      {!isFactory && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <Layout />
    </Router>
  );
}

export default App;
