
import React, { useState } from 'react';
/* Added User to the imports */
import { Check, Star, Crown, X, Sparkles, CreditCard, Gift, Printer, Download, User } from 'lucide-react';
import { MEMBERSHIP_PLANS } from '../constants';
import { MembershipPlan } from '../types';

const Memberships = () => {
  const [selectedPlan, setSelectedPlan] = useState<MembershipPlan | null>(null);
  const [showSignup, setShowSignup] = useState(false);
  const [printFilter, setPrintFilter] = useState<string | null>(null);

  const handleSelectPlan = (plan: MembershipPlan) => {
    setSelectedPlan(plan);
    setShowSignup(true);
  };

  const handlePrintPromo = (plan: MembershipPlan) => {
    setPrintFilter(plan.id);
    // Use a small timeout to let the UI update before the print dialog takes focus
    setTimeout(() => {
        window.print();
        // Delay resetting filter so the print system can finish processing the captured DOM
        setTimeout(() => setPrintFilter(null), 500);
    }, 100);
  };

  return (
    <div className="space-y-6 relative h-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
            <div>
                <h2 className="text-2xl font-serif font-bold text-gray-900">Membership Program</h2>
                <p className="text-gray-500">Recurring revenue plans and patient loyalty tiers.</p>
            </div>
            <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-opulence-600 bg-opulence-50 px-2 py-1 rounded border border-opulence-100 uppercase tracking-widest">Admin Actions</span>
                <button onClick={() => window.print()} className="flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-opulence-700 bg-white border border-gray-200 px-3 py-1.5 rounded-lg shadow-sm transition-all active:scale-95">
                    <Printer size={14} /> Print Full Menu
                </button>
            </div>
        </div>

        {/* Print Header (Visible only when printing) */}
        <div className="hidden print:block text-center mb-10 border-b-2 border-opulence-900 pb-6">
            <h1 className="text-4xl font-serif font-bold text-opulence-900 tracking-tight">OPULENCE</h1>
            <p className="uppercase tracking-[0.3em] text-xs font-bold text-opulence-600 mt-1">Wellness & MedSpa</p>
            <h2 className="text-xl font-bold mt-4 uppercase">Official Membership Guide</h2>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-1 print:gap-12">
            {MEMBERSHIP_PLANS.filter(p => !printFilter || p.id === printFilter).map((plan) => (
                <div 
                    key={plan.id}
                    className={`relative rounded-2xl border p-8 flex flex-col transition-all hover:shadow-lg print:border-2 print:border-gray-200 print:shadow-none print:page-break-inside-avoid ${
                        plan.id === 'platinum' 
                        ? 'bg-opulence-900 border-opulence-800 text-white' 
                        : plan.id === 'gold' 
                            ? 'bg-opulence-50 border-opulence-200 text-gray-900' 
                            : 'bg-white border-gray-200 text-gray-900'
                    } print:bg-white print:text-black`}
                >
                    {plan.id === 'gold' && (
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-opulence-600 text-white text-xs font-bold px-4 py-1 rounded-full shadow-md flex items-center gap-1 border border-opulence-400 print:hidden">
                            <Star size={10} fill="currentColor" /> MOST POPULAR
                        </div>
                    )}
                    {plan.id === 'platinum' && (
                         <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-accent-500 text-opulence-900 text-xs font-bold px-4 py-1 rounded-full shadow-md flex items-center gap-1 border border-accent-400 print:hidden">
                            <Crown size={10} fill="currentColor" /> BEST VALUE
                        </div>
                    )}

                    <div className="mb-6 text-center">
                        <h3 className="font-serif text-2xl font-bold mb-1 print:text-3xl">{plan.name}</h3>
                        <p className={`text-sm opacity-80 print:text-gray-600`}>{plan.tagline}</p>
                    </div>

                    <div className="mb-8 text-center">
                        <div className={`text-5xl font-bold print:text-6xl`}>
                            ${plan.price}
                            <span className={`text-base font-normal ml-1 opacity-60`}>/mo</span>
                        </div>
                    </div>

                    <div className="flex-1 space-y-8">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-widest mb-4 opacity-60 print:text-black print:border-b print:pb-2">Primary Benefit</p>
                            <ul className="space-y-4">
                                {plan.benefits.map((benefit, i) => (
                                    <li key={i} className="flex items-start gap-3 text-sm font-medium print:text-lg">
                                        <div className={`mt-1 rounded-full p-1 ${plan.id === 'platinum' ? 'bg-accent-500/20 text-accent-400' : 'bg-opulence-200 text-opulence-700'} print:bg-gray-100 print:text-black`}>
                                            <Check size={12} strokeWidth={3} />
                                        </div>
                                        <span>{benefit}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <p className="text-xs font-bold uppercase tracking-widest mb-4 opacity-60 print:text-black print:border-b print:pb-2">Member Perks</p>
                            <ul className="space-y-4">
                                {plan.perks.map((perk, i) => (
                                    <li key={i} className="flex items-start gap-3 text-sm print:text-lg">
                                        <Star size={14} className="mt-1 flex-shrink-0" fill="currentColor" />
                                        <span>{perk}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="mt-10 flex flex-col gap-3 print:hidden">
                        <button 
                            onClick={() => handleSelectPlan(plan)}
                            className={`w-full py-4 rounded-xl font-bold text-sm transition-all shadow-lg active:scale-95 ${
                                plan.id === 'platinum' 
                                ? 'bg-accent-500 text-opulence-900 hover:bg-accent-400 shadow-accent-500/20' 
                                : 'bg-opulence-900 text-white hover:bg-opulence-800 shadow-opulence-900/20'
                            }`}
                        >
                            Enroll New Patient
                        </button>
                        <button 
                            onClick={() => handlePrintPromo(plan)}
                            className="w-full py-3 rounded-xl text-xs font-bold text-gray-500 hover:text-opulence-700 bg-gray-50 border border-gray-100 transition-all flex items-center justify-center gap-2"
                        >
                            <Printer size={16} /> Print Promotional Flyer
                        </button>
                    </div>

                    {/* Print Footer */}
                    <div className="hidden print:block mt-12 pt-8 border-t border-gray-200 text-center">
                        <p className="font-bold text-lg text-opulence-900">JOIN THE CIRCLE TODAY</p>
                        <p className="text-sm text-gray-500 mt-2">4229 1st Ave, Tucker, GA 30084 • 404-383-8340 • opulencemedicalspa.com</p>
                    </div>
                </div>
            ))}
        </div>

        {/* Enrollment Modal */}
        {showSignup && selectedPlan && (
            <div className="fixed inset-0 bg-opulence-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in print:hidden">
                <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-white/20">
                    <div className="p-6 bg-opulence-50 border-b border-opulence-100 flex justify-between items-center">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">Enrollment Portal</h3>
                            <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Assigning {selectedPlan.name}</p>
                        </div>
                        <button onClick={() => setShowSignup(false)} className="bg-white p-2 rounded-full text-gray-400 hover:text-gray-600 shadow-sm border border-gray-100">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="p-8 space-y-6">
                        <div className="bg-opulence-900 rounded-2xl p-5 flex items-center justify-between text-white shadow-lg">
                            <div className="flex items-center gap-4">
                                <div className="bg-white/10 p-3 rounded-xl border border-white/10 text-accent-400">
                                    <Crown size={24} />
                                </div>
                                <div>
                                    <p className="font-bold text-lg leading-none">{selectedPlan.name}</p>
                                    <p className="text-sm text-opulence-300 mt-1">${selectedPlan.price}/mo billed monthly</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="text-[10px] font-black bg-accent-500 px-3 py-1 rounded-full text-opulence-900">Ambassador Level</span>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Search Patient Record</label>
                            <div className="relative">
                                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input type="text" placeholder="Start typing patient name..." className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-3 focus:ring-2 focus:ring-opulence-500 focus:border-opulence-500 outline-none transition-all" />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Start Date</label>
                                <input type="date" defaultValue={new Date().toISOString().split('T')[0]} className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-opulence-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Billing Day</label>
                                <select className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-opulence-500 outline-none appearance-none">
                                    <option>1st of month</option>
                                    <option>15th of month</option>
                                </select>
                            </div>
                        </div>

                        <button className="w-full bg-opulence-600 text-white py-4 rounded-2xl font-bold shadow-xl hover:bg-opulence-700 flex items-center justify-center gap-2 transition-all active:scale-[0.98]">
                            <Sparkles size={18} className="text-accent-400" /> Activate Membership
                        </button>
                        <p className="text-[10px] text-center text-gray-400 font-medium px-6 leading-relaxed">By clicking Activate, the first month's payment will be charged immediately and recurring billing will begin on the selected day.</p>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default Memberships;
