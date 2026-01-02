


import React, { useState, useEffect } from 'react';
import { BODY_AREAS } from '../constants';
import { PricingTier, BodyArea } from '../types';
import { Check, Calculator, Info, BookOpen, Clock, AlertCircle, Droplet, Sparkles } from 'lucide-react';

const TreatmentPlanner = () => {
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<'Face' | 'Body' | 'Facial'>('Face');
  const [proposals, setProposals] = useState<PricingTier[]>([]);
  
  // New state for detailed protocol display
  const [activeProtocol, setActiveProtocol] = useState<BodyArea | null>(null);

  // Calculate proposals when selection changes
  useEffect(() => {
    if (selectedAreas.length === 0) {
        setProposals([]);
        setActiveProtocol(null);
        return;
    }

    const areas = BODY_AREAS.filter(a => selectedAreas.includes(a.id));
    
    // Set active protocol to the last selected item if it has one
    const lastArea = areas[areas.length - 1];
    if (lastArea?.protocol) {
        setActiveProtocol(lastArea);
    } else {
        // If unselected or no protocol, reset unless another one exists
        const withProtocol = areas.find(a => a.protocol);
        setActiveProtocol(withProtocol || null);
    }

    const totalSinglePrice = areas.reduce((sum, a) => sum + a.singlePrice, 0);
    const totalBundlePrice = areas.reduce((sum, a) => sum + a.bundlePrice, 0);
    const hasFace = areas.some(a => a.category === 'Face');
    const hasFacial = areas.some(a => a.category === 'Facial');

    // Pricing Logic
    let goodPrice, betterPrice, bestPrice;
    let goodName = 'Good', betterName = 'Better', bestName = 'Best';
    
    if (hasFacial && !hasFace) {
        // Facial Only Logic
        goodName = 'Single Treatment';
        goodPrice = totalSinglePrice;
        
        betterName = 'Series of 3';
        betterPrice = Math.round(totalSinglePrice * 3 * 0.9); // 10% off
        
        bestName = 'Series of 6';
        bestPrice = totalBundlePrice; // Use the bundle price from constants
    } else {
        // Laser Logic
        goodPrice = Math.round(totalBundlePrice * 0.6); 
        betterPrice = totalBundlePrice;
        bestPrice = totalBundlePrice + 600;
        if (hasFace) bestPrice += 500; 
    }

    const goodMonthly = Math.round(goodPrice / (hasFacial ? 6 : 18)); // Shorter term for smaller amounts
    const betterMonthly = Math.round(betterPrice / (hasFacial ? 12 : 24));
    const bestMonthly = Math.round(bestPrice / 24);

    setProposals([
        {
            name: hasFacial ? 'Single' : 'Good',
            description: hasFacial ? 'Pay as you go' : 'Starter Package',
            includes: hasFacial ? ['1 Treatment Session', 'Skin Analysis', 'Product Recommendation'] : [
                '3 Treatment Sessions',
                'Medical Grade SPF',
                'Post-Procedure Recovery Balm',
                '1 complimentary Follow-up'
            ],
            totalValue: hasFacial ? totalSinglePrice : Math.round(totalSinglePrice * 3),
            monthlyPrice: goodMonthly,
            months: hasFacial ? 6 : 18
        },
        {
            name: hasFacial ? 'Series' : 'Better',
            description: hasFacial ? 'Results Oriented' : 'Corrective Series',
            includes: hasFacial ? ['3 Treatment Sessions', '10% Savings', 'Priority Booking'] : [
                '6 Treatment Sessions (Full Protocol)',
                'Full Medical Grade Skincare Kit',
                '1 VI Peel (Skin Brightening)',
                'Collagen Banking Protocol'
            ],
            totalValue: hasFacial ? totalSinglePrice * 3 : Math.round(totalSinglePrice * 6) + 300,
            monthlyPrice: betterMonthly,
            months: hasFacial ? 12 : 24,
            savings: hasFacial ? 10 : 15
        },
        {
            name: hasFacial ? 'Transformation' : 'Best',
            description: 'Total Transformation',
            includes: hasFacial ? ['6 Treatment Sessions', 'Buy 5 Get 1 Free', 'Free Add-on (Eye Bright)'] : [
                '6 Treatment Sessions',
                '3 VI Peels or Microneedling',
                '3 Collagen Banking Add-ons',
                'Buy Face/Body, Get 1 Small Area Free',
                'VIP Membership Status'
            ],
            totalValue: hasFacial ? totalSinglePrice * 6 : Math.round(totalSinglePrice * 6) + 1200,
            monthlyPrice: bestMonthly,
            months: 24,
            savings: hasFacial ? 20 : 25
        }
    ]);
  }, [selectedAreas]);

  const toggleArea = (id: string) => {
      setSelectedAreas(prev => 
        prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
      );
  };

  return (
    <div className="space-y-6">
        <div>
            <h2 className="text-2xl font-serif font-bold text-gray-900">Treatment Planner</h2>
            <p className="text-gray-500">Calculate packages and view detailed clinical protocols.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Area Selector */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col h-[600px]">
                <div className="flex gap-4 border-b border-gray-100 pb-4 mb-4 overflow-x-auto">
                    {['Face', 'Body', 'Facial'].map(cat => (
                        <button 
                            key={cat}
                            onClick={() => setActiveCategory(cat as any)}
                            className={`text-sm font-bold pb-1 transition-colors whitespace-nowrap ${activeCategory === cat ? 'text-opulence-600 border-b-2 border-opulence-600' : 'text-gray-400'}`}
                        >
                            {cat} Services
                        </button>
                    ))}
                </div>
                
                <div className="overflow-y-auto flex-1 space-y-3 pr-2">
                    {BODY_AREAS.filter(a => (
                        activeCategory === 'Body' 
                            ? ['Body', 'Upper Body', 'Lower Body'].includes(a.category) 
                            : a.category === activeCategory
                    )).map(area => (
                         <div 
                            key={area.id}
                            onClick={() => toggleArea(area.id)}
                            className={`p-3 rounded-lg border cursor-pointer flex justify-between items-center transition-all ${
                                selectedAreas.includes(area.id) 
                                ? 'bg-opulence-50 border-opulence-500 shadow-sm' 
                                : 'border-gray-200 hover:bg-gray-50'
                            }`}
                         >
                             <div>
                                 <p className="font-bold text-gray-900 text-sm">{area.name}</p>
                                 <span className="text-xs text-gray-500">
                                     {area.size === 'Single' ? 'Full Session' : `${area.size} Area`} • ${area.singlePrice}
                                 </span>
                             </div>
                             {selectedAreas.includes(area.id) && <div className="bg-opulence-500 text-white rounded-full p-0.5"><Check size={12}/></div>}
                         </div>
                    ))}
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex justify-between items-center text-sm font-medium">
                        <span>Selected Items:</span>
                        <span className="text-opulence-600">{selectedAreas.length}</span>
                    </div>
                </div>
            </div>

            {/* Proposals & Protocols */}
            <div className="lg:col-span-2 space-y-6">
                {selectedAreas.length === 0 ? (
                    <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl h-full flex flex-col items-center justify-center text-gray-400">
                        <Calculator className="w-12 h-12 mb-2 opacity-20" />
                        <p>Select treatment areas or facials to begin</p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {proposals.map((tier) => (
                                <div key={tier.name} className={`relative bg-white rounded-xl border p-6 flex flex-col ${tier.name === 'Better' || tier.name === 'Series' ? 'border-opulence-500 shadow-md ring-1 ring-opulence-100' : 'border-gray-200'}`}>
                                    {(tier.name === 'Better' || tier.name === 'Series') && <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-opulence-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">RECOMMENDED</span>}
                                    
                                    <h3 className="text-lg font-serif font-bold text-gray-900 text-center">{tier.name}</h3>
                                    <p className="text-xs text-gray-500 text-center mb-4">{tier.description}</p>
                                    
                                    <div className="text-center mb-6">
                                        <span className="text-3xl font-bold text-gray-900">${tier.monthlyPrice}</span>
                                        <span className="text-xs text-gray-500">/mo</span>
                                        <div className="text-[10px] text-gray-400 mt-1">
                                            via Cherry ({tier.months} mo)
                                        </div>
                                    </div>

                                    <ul className="space-y-2 mb-6 flex-1">
                                        {tier.includes.map((item, i) => (
                                            <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                                                <Check size={12} className="text-green-500 mt-0.5 flex-shrink-0" />
                                                <span className="leading-tight">{item}</span>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="pt-4 border-t border-gray-100 text-center">
                                        <p className="text-xs text-gray-400">Total Value: ${tier.totalValue}</p>
                                        {tier.savings && <p className="text-xs text-green-600 font-bold">Saves {tier.savings}%</p>}
                                        <button className={`w-full mt-3 py-2 rounded-lg text-xs font-bold transition-colors ${(tier.name === 'Better' || tier.name === 'Series') ? 'bg-opulence-600 text-white hover:bg-opulence-700' : 'bg-gray-100 text-gray-900 hover:bg-gray-200'}`}>
                                            Select Plan
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Detailed Protocol Display */}
                        {activeProtocol && activeProtocol.protocol ? (
                            <div className="bg-white border border-opulence-200 rounded-xl overflow-hidden shadow-sm">
                                <div className="bg-opulence-50 p-4 border-b border-opulence-100 flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <BookOpen className="text-opulence-600 w-5 h-5" />
                                        <div>
                                            <h3 className="font-bold text-opulence-900 text-sm">{activeProtocol.name} Protocol</h3>
                                            <p className="text-xs text-opulence-600">{activeProtocol.protocol.duration} • {activeProtocol.protocol.focus}</p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] bg-white border border-opulence-200 text-opulence-700 px-2 py-1 rounded font-medium">PROVIDER GUIDE</span>
                                </div>
                                
                                <div className="p-6">
                                    <div className="flex flex-wrap gap-2 mb-6">
                                        {activeProtocol.protocol.keyProducts.map((prod, i) => (
                                            <span key={i} className="flex items-center gap-1 text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-1 rounded border border-blue-100 uppercase">
                                                <Droplet size={10} /> {prod}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="space-y-4">
                                        {activeProtocol.protocol.steps.map((step) => (
                                            <div key={step.step} className="flex gap-4 group">
                                                <div className="flex flex-col items-center">
                                                    <div className="w-6 h-6 rounded-full bg-gray-100 text-gray-500 font-bold text-xs flex items-center justify-center border border-gray-200 group-hover:bg-opulence-500 group-hover:text-white transition-colors">
                                                        {step.step}
                                                    </div>
                                                    <div className="w-0.5 h-full bg-gray-100 my-1 group-last:hidden"></div>
                                                </div>
                                                <div className="pb-4 flex-1">
                                                    <div className="flex justify-between items-start mb-1">
                                                        <h4 className="font-bold text-sm text-gray-900">{step.name}</h4>
                                                        <span className="flex items-center gap-1 text-[10px] font-mono text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded">
                                                            <Clock size={10} /> {step.duration}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-gray-600 leading-relaxed">{step.instruction}</p>
                                                    {step.warning && (
                                                        <div className="mt-2 flex items-start gap-2 text-xs bg-red-50 text-red-700 p-2 rounded border border-red-100">
                                                            <AlertCircle size={12} className="mt-0.5 flex-shrink-0" />
                                                            <span className="font-medium">{step.warning}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            // Legacy simple notes for Aerolase
                            <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">
                                <div className="flex items-center gap-2 mb-3">
                                    <Sparkles className="text-blue-600 w-5 h-5" />
                                    <h3 className="font-bold text-blue-900 text-sm">Treatment Notes</h3>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {selectedAreas.map(areaId => {
                                        const area = BODY_AREAS.find(a => a.id === areaId);
                                        return area?.clinicalNotes?.map((note, idx) => (
                                            <div key={`${areaId}-${idx}`} className="flex items-start gap-2 text-xs text-blue-800 bg-white/50 p-2 rounded">
                                                <Info size={14} className="mt-0.5 flex-shrink-0 opacity-50" />
                                                <span><span className="font-bold">{area.name}:</span> {note}</span>
                                            </div>
                                        ));
                                    })}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    </div>
  );
};

export default TreatmentPlanner;