import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calculator, Settings, Hammer, User, Users, Plus, Trash2, Edit2, Save } from 'lucide-react';
import catalogData from '../data/catalog.json';
import manufacturingData from '../data/manufacturing.json';
import { defaultInventory } from '../data/inventoryDefaults';
import { optimizeLinear, optimizeSheet } from '../utils/optimizer';
import { generateBudgetPDF } from '../utils/pdfGenerator';

const FactoryCalculator = () => {
    // --- State ---
    const [selectedItem, setSelectedItem] = useState('');
    const [mode, setMode] = useState('solo');
    const [clientName, setClientName] = useState('');
    const [deliveryDays, setDeliveryDays] = useState('20-30');

    // Inventory: Array of materials { id, name, type, dimensions, cost }
    const [inventory, setInventory] = useState(defaultInventory);

    // currentBOM: The list of parts required for the current calculation
    // Derived initially from manufacturingData, but editable by user.
    const [currentBOM, setCurrentBOM] = useState([]);

    // Custom Parts Adder State
    const [newPart, setNewPart] = useState({ materialId: '', type: 'linear', length: 0, width: 0, qty: 1 });

    // Editing Material State
    const [editingMat, setEditingMat] = useState(null);
    const [newMaterial, setNewMaterial] = useState({ name: '', type: 'linear', length: 600, width: 0, cost: 0 });
    const [showMatForm, setShowMatForm] = useState(false);

    // --- Effects ---

    // Load BOM when item selected
    useEffect(() => {
        if (selectedItem) {
            const manu = manufacturingData.find(m => m.id === selectedItem);
            if (manu) {
                // Deep copy parts to allow editing without mutating original
                setCurrentBOM(JSON.parse(JSON.stringify(manu.parts)));
            }
        }
    }, [selectedItem]);

    // --- Calculations ---

    const calculateResults = () => {
        if (!currentBOM.length) return null;

        let totalMaterialCost = 0;
        const optimizations = [];

        // Group BOM by Material Name (assuming names match inventory names)
        // In a real app we'd use IDs. Here we map by Name for simplicity as set in JSON.
        const partsByMaterial = {};

        currentBOM.forEach(part => {
            if (!partsByMaterial[part.material]) {
                partsByMaterial[part.material] = { type: part.type, cuts: [], pieces: [] };
            }
            if (part.type === 'linear') {
                partsByMaterial[part.material].cuts.push(...part.cuts);
            } else {
                partsByMaterial[part.material].pieces.push(...part.pieces);
            }
        });

        // Process each material group
        Object.keys(partsByMaterial).forEach(matName => {
            const group = partsByMaterial[matName];
            // Find in inventory to get cost/stock info
            const stock = inventory.find(i => i.name === matName) || {
                name: matName, cost: 0, type: group.type, dimensions: { length: 0, width: 0 }
            };

            let optResult = {};

            if (group.type === 'linear') {
                const stockLen = stock.dimensions.length || 600;
                const res = optimizeLinear(group.cuts, stockLen);
                optResult = { ...res, matName, stock, cost: res.totalUnits * stock.cost };
            } else {
                const stockLen = stock.dimensions.length || 244;
                const stockWd = stock.dimensions.width || 122;
                const res = optimizeSheet(group.pieces, stockWd, stockLen);
                optResult = { ...res, matName, stock, cost: res.totalUnits * stock.cost };
            }

            totalMaterialCost += optResult.cost;
            optimizations.push(optResult);
        });

        // Labor Cost
        const manuInfo = manufacturingData.find(m => m.id === selectedItem) || { hours_solo: 0, hours_helper: 0 };
        const hourlyRate = 5000; // Hardcoded base rate or could be in inventory/settings
        const hours = mode === 'solo' ? manuInfo.hours_solo : manuInfo.hours_helper;
        const laborCost = hours * hourlyRate;

        return {
            optimizations,
            totalMaterialCost,
            laborCost,
            hours,
            totalProdCost: totalMaterialCost + laborCost
        };
    };

    const results = calculateResults();
    const profitMargin = 30;

    // --- Handlers ---

    const handleAddPart = () => {
        if (!newPart.materialId) return;

        const mat = inventory.find(m => m.id === newPart.materialId);
        const partToAdd = {
            material: mat.name,
            type: mat.type,
            cuts: mat.type === 'linear' ? Array(Number(newPart.qty)).fill(Number(newPart.length)) : [],
            pieces: mat.type === 'sheet' ? Array(Number(newPart.qty)).fill({ l: Number(newPart.length), w: Number(newPart.width) }) : []
        };

        // Add to BOM
        setCurrentBOM([...currentBOM, partToAdd]);
        setNewPart({ ...newPart, length: 0, width: 0, qty: 1 });
    };

    const handleCreateMaterial = () => {
        const id = newMaterial.name.toLowerCase().replace(/\s+/g, '-');
        const dim = newMaterial.type === 'linear'
            ? { length: Number(newMaterial.length) }
            : { length: Number(newMaterial.length), width: Number(newMaterial.width) };

        setInventory([...inventory, {
            id,
            name: newMaterial.name,
            type: newMaterial.type,
            dimensions: dim,
            cost: Number(newMaterial.cost)
        }]);
        setShowMatForm(false);
    };

    const updateMaterialCost = (id, newCost) => {
        setInventory(inventory.map(i => i.id === id ? { ...i, cost: Number(newCost) } : i));
        setEditingMat(null);
    };

    const handleDownloadPDF = () => {
        if (!results) return;

        // Prepare list of materials for the PDF internal logic (if needed in future)
        // or just pass what we have.
        const materialsList = results.optimizations.map(opt => ({
            material: opt.matName,
            qty: opt.totalUnits,
            details: opt.stock.type === 'linear'
                ? `${opt.stock.dimensions.length}cm`
                : `${opt.stock.dimensions.length}x${opt.stock.dimensions.width}cm`
        }));

        // Get Item Name
        const itemName = catalogData.find(i => i.id === selectedItem)?.name || 'Mueble a Medida';

        generateBudgetPDF({
            itemName,
            totalMaterialCost: results.totalMaterialCost,
            laborCost: results.laborCost,
            totalProdCost: results.totalProdCost,
            suggestedPrice: results.totalProdCost * 1.3,
            materialsList,
            clientName,
            deliveryDays
        });
    };

    const formatCurrency = (val) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(val);

    return (
        <div className="min-h-screen bg-gray-900 text-white p-6 pb-20">
            <div className="max-w-7xl mx-auto">
                <Link to="/factory/dashboard" className="inline-flex items-center text-gray-500 hover:text-white mb-6">
                    <ArrowLeft size={16} className="mr-2" /> Volver al Dashboard
                </Link>

                <div className="flex justify-between items-end mb-8">
                    <h1 className="text-3xl font-serif text-gold flex items-center">
                        <Calculator className="mr-3" /> Costos & Materiales
                    </h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                    {/* LEFT COL: SELECTION & BOM (4 cols) */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* 1. Model Selection */}
                        <div className="bg-black/40 p-6 rounded border border-white/5">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-gray-500 mb-4">1. Modelo Base</h3>

                            <div className="grid grid-cols-2 gap-2 mb-6 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                                {catalogData.map(item => (
                                    <div
                                        key={item.id}
                                        onClick={() => setSelectedItem(item.id)}
                                        className={`p-2 rounded border cursor-pointer text-xs transition-all ${selectedItem === item.id
                                            ? 'bg-gold text-black border-gold font-bold'
                                            : 'bg-white/5 border-white/10 hover:bg-white/10 text-gray-300'
                                            }`}
                                    >
                                        <div className="truncate">{item.name}</div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex bg-white/5 p-1 rounded">
                                <button
                                    onClick={() => setMode('solo')}
                                    className={`flex-1 py-1 text-xs rounded ${mode === 'solo' ? 'bg-gold text-black' : 'text-gray-400'}`}
                                >Solo</button>
                                <button
                                    onClick={() => setMode('helper')}
                                    className={`flex-1 py-1 text-xs rounded ${mode === 'helper' ? 'bg-gold text-black' : 'text-gray-400'}`}
                                >c/ Ayuda</button>
                            </div>
                        </div>

                        {/* 2. BOM / Add Extras */}
                        <div className="bg-black/40 p-6 rounded border border-white/5">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-sm font-bold uppercase tracking-widest text-gray-500">2. Materiales Requeridos</h3>
                            </div>

                            <ul className="text-xs space-y-2 mb-6 max-h-40 overflow-y-auto">
                                {!currentBOM.length && <li className="text-gray-600 italic">Selecciona un modelo...</li>}
                                {currentBOM.map((part, idx) => (
                                    <li key={idx} className="flex justify-between border-b border-white/5 pb-1">
                                        <span>{part.material}</span>
                                        <span className="text-gray-400">
                                            {part.type === 'linear' ? `${part.cuts.length} cortes` : `${part.pieces.length} piezas`}
                                        </span>
                                    </li>
                                ))}
                            </ul>

                            {/* Add Extra Part Form */}
                            <div className="border-t border-white/10 pt-4">
                                <p className="text-xs text-gold mb-2 font-bold">Agregar Pieza Extra</p>
                                <select
                                    className="w-full bg-white/5 border border-white/10 p-1 text-xs mb-2 rounded"
                                    value={newPart.materialId}
                                    onChange={e => setNewPart({ ...newPart, materialId: e.target.value })}
                                >
                                    <option value="">Seleccionar Material...</option>
                                    {inventory.map(m => (
                                        <option key={m.id} value={m.id}>{m.name}</option>
                                    ))}
                                </select>
                                <div className="flex space-x-2 mb-2">
                                    <input
                                        type="number" placeholder="Largo (cm)"
                                        className="w-1/3 bg-white/5 border border-white/10 p-1 text-xs rounded"
                                        value={newPart.length} onChange={e => setNewPart({ ...newPart, length: e.target.value })}
                                    />
                                    {/* Show width only if material is sheet (placeholder logic) */}
                                    <input
                                        type="number" placeholder="Ancho (cm)"
                                        className="w-1/3 bg-white/5 border border-white/10 p-1 text-xs rounded"
                                        value={newPart.width} onChange={e => setNewPart({ ...newPart, width: e.target.value })}
                                    />
                                    <input
                                        type="number" placeholder="Cant."
                                        className="w-1/3 bg-white/5 border border-white/10 p-1 text-xs rounded"
                                        value={newPart.qty} onChange={e => setNewPart({ ...newPart, qty: e.target.value })}
                                    />
                                </div>
                                <button onClick={handleAddPart} className="w-full btn-outline py-1 text-xs border-gold text-gold hover:bg-gold hover:text-black">
                                    <Plus size={12} className="inline mr-1" /> Agregar al Cálculo
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* CENTER COL: RESULTS (5 cols) */}
                    <div className="lg:col-span-5 space-y-6">
                        {results ? (
                            <>
                                {/* Optimization Visualization */}
                                {results.optimizations.map((opt, idx) => (
                                    <div key={idx} className="bg-black/40 p-4 rounded border border-white/5">
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className="font-bold text-sm">{opt.matName}</h4>
                                            <span className="text-xs text-gold border border-gold px-2 rounded">
                                                {opt.totalUnits} {opt.stock.type === 'linear' ? 'Barra(s)' : 'Placa(s)'}
                                            </span>
                                        </div>

                                        <p className="text-[10px] text-gray-500 mb-2">
                                            Stock: {opt.stock.dimensions.length}cm {opt.stock.dimensions.width ? `x ${opt.stock.dimensions.width}cm` : ''}
                                            @ {formatCurrency(opt.stock.cost)}
                                        </p>

                                        {/* Linear Viz */}
                                        {opt.stock.type === 'linear' && (
                                            <div className="space-y-2">
                                                {opt.items.map((bar, bIdx) => (
                                                    <div key={bIdx} className="h-4 bg-gray-800 rounded flex overflow-hidden">
                                                        {bar.cuts.map((c, cIdx) => (
                                                            <div key={cIdx} style={{ width: `${(c / opt.stock.dimensions.length) * 100}%` }}
                                                                className="h-full bg-gold border-r border-black flex items-center justify-center text-[8px] text-black font-bold">
                                                                {c}
                                                            </div>
                                                        ))}
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Sheet Viz (Simple Text for now) */}
                                        {opt.stock.type === 'sheet' && (
                                            <div className="bg-gray-800/50 p-2 rounded text-xs text-gray-400">
                                                <p>Área total piezas: {(opt.totalAreaUsed / 10000).toFixed(2)} m²</p>
                                                <p>Área por placa: {(opt.stockArea / 10000).toFixed(2)} m²</p>
                                                <p className="text-white mt-1">Se requieren {opt.totalUnits} placa(s) (con 20% margen)</p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-600 border-2 border-dashed border-gray-800 rounded">
                                <p>Resultados aparecerán aquí</p>
                            </div>
                        )}
                    </div>

                    {/* RIGHT COL: MATERIALS DB & TOTALS (3 cols) */}
                    <div className="lg:col-span-3 space-y-6">

                        {/* TOTAL CARD */}
                        {results && (
                            <div className="bg-gold text-black p-6 rounded shadow-lg shadow-gold/20">
                                <p className="text-xs uppercase tracking-widest mb-1 font-bold opacity-70">Costo Total</p>
                                <p className="text-3xl font-bold mb-4">{formatCurrency(results.totalProdCost)}</p>

                                <div className="text-xs space-y-1 mb-4 border-t border-black/10 pt-2 opacity-80">
                                    <div className="flex justify-between"><span>Materiales:</span> <span>{formatCurrency(results.totalMaterialCost)}</span></div>
                                    <div className="flex justify-between"><span>Mano Obra:</span> <span>{formatCurrency(results.laborCost)}</span></div>
                                </div>

                                <p className="text-xs uppercase tracking-widest mb-1 font-bold opacity-70">Venta Sugerida</p>
                                <p className="text-2xl font-bold mb-4">{formatCurrency(results.totalProdCost * 1.3)}</p>

                                <div className="border-t border-black/10 pt-4 space-y-3">
                                    <input
                                        type="text"
                                        placeholder="Nombre del Cliente"
                                        className="w-full bg-black/20 border border-black/10 p-2 rounded text-sm text-black placeholder-black/50 focus:outline-none focus:border-black"
                                        value={clientName}
                                        onChange={(e) => setClientName(e.target.value)}
                                    />
                                    <div className="flex items-center space-x-2">
                                        <span className="text-black/70 text-xs whitespace-nowrap">Entrega (días):</span>
                                        <input
                                            type="text"
                                            placeholder="Ej: 15-20"
                                            className="w-full bg-black/20 border border-black/10 p-2 rounded text-sm text-black placeholder-black/50 focus:outline-none focus:border-black"
                                            value={deliveryDays}
                                            onChange={(e) => setDeliveryDays(e.target.value)}
                                        />
                                    </div>
                                    <button
                                        onClick={handleDownloadPDF}
                                        className="w-full bg-black text-gold py-2 rounded font-bold hover:bg-gray-800 transition-colors flex items-center justify-center"
                                    >
                                        <Save size={16} className="mr-2" /> Descargar Presupuesto
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* INVENTORY MANAGER */}
                        <div className="bg-black/40 p-4 rounded border border-white/5 max-h-[500px] overflow-y-auto custom-scrollbar">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xs font-bold uppercase text-gray-500">Gestor de Materiales</h3>
                                <button onClick={() => setShowMatForm(!showMatForm)} className="text-gold hover:text-white"><Plus size={16} /></button>
                            </div>

                            {showMatForm && (
                                <div className="bg-gray-800 p-3 rounded mb-4 text-xs space-y-2">
                                    <input className="w-full bg-black p-1 rounded" placeholder="Nombre Material" value={newMaterial.name} onChange={e => setNewMaterial({ ...newMaterial, name: e.target.value })} />
                                    <select className="w-full bg-black p-1 rounded" value={newMaterial.type} onChange={e => setNewMaterial({ ...newMaterial, type: e.target.value })}>
                                        <option value="linear">Lineal (Barra)</option>
                                        <option value="sheet">Superficie (Placa)</option>
                                    </select>
                                    <div className="flex space-x-2">
                                        <input className="w-1/2 bg-black p-1 rounded" type="number" placeholder="Largo" value={newMaterial.length} onChange={e => setNewMaterial({ ...newMaterial, length: e.target.value })} />
                                        {newMaterial.type === 'sheet' && <input className="w-1/2 bg-black p-1 rounded" type="number" placeholder="Ancho" value={newMaterial.width} onChange={e => setNewMaterial({ ...newMaterial, width: e.target.value })} />}
                                    </div>
                                    <input className="w-full bg-black p-1 rounded" type="number" placeholder="Costo por Unidad" value={newMaterial.cost} onChange={e => setNewMaterial({ ...newMaterial, cost: e.target.value })} />
                                    <button onClick={handleCreateMaterial} className="w-full bg-gold text-black py-1 rounded font-bold">Guardar</button>
                                </div>
                            )}

                            <div className="space-y-2">
                                {inventory.map(mat => (
                                    <div key={mat.id} className="bg-white/5 p-2 rounded text-xs">
                                        <div className="flex justify-between">
                                            <span className="font-bold text-gray-300">{mat.name}</span>
                                            <button onClick={() => setEditingMat(editingMat === mat.id ? null : mat.id)}><Edit2 size={12} className="text-gray-500 hover:text-gold" /></button>
                                        </div>
                                        <div className="flex justify-between mt-1 text-gray-500">
                                            <span>{mat.dimensions.length}{mat.dimensions.width ? `x${mat.dimensions.width}` : ''}cm</span>

                                            {editingMat === mat.id ? (
                                                <div className="flex items-center">
                                                    <span className="mr-1">$</span>
                                                    <input
                                                        className="w-16 bg-black text-white p-0.5"
                                                        type="number"
                                                        defaultValue={mat.cost}
                                                        onBlur={(e) => updateMaterialCost(mat.id, e.target.value)}
                                                        autoFocus
                                                    />
                                                </div>
                                            ) : (
                                                <span>{formatCurrency(mat.cost)}</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default FactoryCalculator;
