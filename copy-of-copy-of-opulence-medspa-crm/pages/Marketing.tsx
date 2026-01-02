
import React, { useState } from 'react';
import { SEGMENTS } from '../constants';
import { generateMarketingContent } from '../services/geminiService';
import { Send, Wand2, RefreshCw, Users, Mail, Target, MessageSquare, Sparkles } from 'lucide-react';

const Marketing = () => {
  const [selectedSegment, setSelectedSegment] = useState(SEGMENTS[0].id);
  const [tone, setTone] = useState('Luxury & Educational');
  const [generatedContent, setGeneratedContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    const segment = SEGMENTS.find(s => s.id === selectedSegment);
    const result = await generateMarketingContent(
        segment?.name || 'Clients',
        tone,
        'Offer a 15% discount on their first treatment or upgrade. Highlight the "Opulence Reveal" for peels.'
    );
    setGeneratedContent(result);
    setIsGenerating(false);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
                <h2 className="text-2xl font-serif font-bold text-gray-900">Marketing Intelligence</h2>
                <p className="text-gray-500">Curated AI outreach for high-conversion clinical segments.</p>
            </div>
            <div className="flex bg-gray-200 p-1 rounded-xl">
                <button className="px-6 py-2 text-xs font-bold rounded-lg bg-white shadow-sm text-opulence-900 transition-all">Email</button>
                <button className="px-6 py-2 text-xs font-bold rounded-lg text-gray-400">SMS</button>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="space-y-6">
                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <Target size={18} className="text-opulence-600" /> 1. Audience
                    </h3>
                    <div className="space-y-3">
                        {SEGMENTS.map(seg => (
                            <label key={seg.id} className={`flex items-center p-4 border-2 rounded-2xl cursor-pointer transition-all ${selectedSegment === seg.id ? 'border-opulence-500 bg-opulence-50 shadow-md translate-x-1' : 'border-gray-50 hover:bg-gray-50'}`}>
                                <input 
                                    type="radio" 
                                    className="hidden"
                                    checked={selectedSegment === seg.id}
                                    onChange={() => setSelectedSegment(seg.id)}
                                />
                                <div className="flex-1">
                                    <span className="block text-sm font-bold text-gray-900">{seg.name}</span>
                                    <span className="block text-[10px] text-gray-500 uppercase font-black tracking-widest mt-1">{seg.count} Potential Clients</span>
                                </div>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <Wand2 size={18} className="text-accent-600" /> 2. Strategy
                    </h3>
                    <div className="space-y-6">
                        <div>
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Campaign Tone</label>
                            <select 
                                value={tone} 
                                onChange={(e) => setTone(e.target.value)}
                                className="w-full border-gray-100 rounded-xl text-sm p-3.5 bg-gray-50 outline-none focus:ring-4 focus:ring-opulence-500/10 font-medium"
                            >
                                <option>Luxury & Educational</option>
                                <option>Scientific & Clinical</option>
                                <option>Warm & Personal</option>
                                <option>Exclusive VIP Invitation</option>
                            </select>
                        </div>
                        <button 
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            className="w-full bg-opulence-900 text-white py-4 rounded-2xl flex items-center justify-center gap-3 font-bold shadow-2xl shadow-opulence-900/20 hover:bg-black transition-all active:scale-95 disabled:opacity-50"
                        >
                            {isGenerating ? <RefreshCw className="animate-spin w-5 h-5"/> : <Sparkles className="text-accent-400 w-5 h-5" />}
                            Generate AI Draft
                        </button>
                    </div>
                </div>
            </div>

            <div className="lg:col-span-2">
                 <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100 h-full flex flex-col relative overflow-hidden min-h-[500px]">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-opulence-500 via-accent-500 to-opulence-900"></div>
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="font-serif text-2xl font-bold text-gray-900">Campaign Preview</h3>
                        <div className="flex gap-2">
                             <span className="px-4 py-1.5 bg-green-50 text-green-700 rounded-full text-[10px] font-black tracking-widest uppercase border border-green-100">AI Verified</span>
                        </div>
                    </div>
                    
                    {generatedContent ? (
                        <div className="flex-1 whitespace-pre-wrap font-sans text-gray-700 leading-relaxed p-10 bg-gray-50 rounded-3xl border border-gray-100 shadow-inner">
                            {generatedContent}
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-100 rounded-[2.5rem] bg-gray-50/50">
                            <Mail className="w-20 h-20 mb-6 opacity-5" />
                            <p className="font-bold text-gray-900">Ready to Convert?</p>
                            <p className="text-xs mt-2 text-center max-w-xs">Select your target segment and click generate to craft a clinical marketing campaign.</p>
                        </div>
                    )}

                    <div className="mt-10 flex justify-end gap-4">
                        <button className="px-8 py-4 text-gray-400 font-bold hover:text-gray-900 transition-colors uppercase text-[10px] tracking-widest">Clear</button>
                        <button className="bg-opulence-900 text-white px-12 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-black shadow-2xl transition-all active:scale-95">
                            <Send size={18} /> Send Campaign
                        </button>
                    </div>
                 </div>
            </div>
        </div>
    </div>
  );
};

export default Marketing;
