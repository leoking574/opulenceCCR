
import React, { useMemo, useState } from 'react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
    PieChart, Pie, Cell 
} from 'recharts';
import { MOCK_CLIENTS, MOCK_APPOINTMENTS, MOCK_STAFF, saveSystemState } from '../constants';
import { InteractionType } from '../types';
import { Landmark, QrCode, DollarSign, CheckCircle2, X, AlertCircle, ShoppingBag, Sparkles } from 'lucide-react';

const COLORS = ['#7e22ce', '#84cc16', '#3b0764', '#a3e635', '#e9d5ff'];

const Reports = () => {
    const [showPayoutModal, setShowPayoutModal] = useState(false);
    const [isPayoutProcessing, setIsPayoutProcessing] = useState(false);
    const [payoutSuccess, setPayoutSuccess] = useState(false);
    const [staffData, setStaffData] = useState(MOCK_STAFF);

    const handleProcessPayouts = () => {
        setIsPayoutProcessing(true);
        setTimeout(() => {
            // Reset the tip balances in the global object
            MOCK_STAFF.forEach(s => {
                s.tipsEarnedPOS = 0;
                s.tipsEarnedQR = 0;
            });
            saveSystemState();
            
            setStaffData([...MOCK_STAFF]);
            setIsPayoutProcessing(false);
            setPayoutSuccess(true);
            setTimeout(() => {
                setShowPayoutModal(false);
                setPayoutSuccess(false);
            }, 2000);
        }, 1500);
    };

    const revenueData = useMemo(() => {
        return [
            { name: 'Jan', revenue: 42000 },
            { name: 'Feb', revenue: 38000 },
            { name: 'Mar', revenue: 51000 },
            { name: 'Apr', revenue: 47000 },
            { name: 'May', revenue: 52000 },
            { name: 'Jun', revenue: 64000 },
        ];
    }, []);

    const totalTipsToPay = staffData.reduce((acc, s) => acc + (s.tipsEarnedPOS || 0) + (s.tipsEarnedQR || 0), 0);

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            <div>
                <h2 className="text-4xl font-serif font-bold text-gray-900 tracking-tight italic">Financial Performance</h2>
                <p className="text-gray-500 font-medium">Aggregate tip jar reporting and automated provider payouts.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-900 mb-8 flex items-center gap-2"><DollarSign size={20} className="text-green-600"/> Revenue Stream</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={revenueData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: '900'}} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                                <Bar dataKey="revenue" fill="#7e22ce" radius={[12, 12, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-opulence-900 p-10 rounded-[3rem] shadow-2xl flex flex-col justify-between text-white relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform duration-700"><DollarSign size={140} /></div>
                    <div className="relative z-10">
                        <p className="text-[10px] font-black text-accent-400 uppercase tracking-widest mb-2">Total Tip Jar (All Sources)</p>
                        <h3 className="text-5xl font-black font-mono tracking-tighter">${totalTipsToPay.toLocaleString()}</h3>
                        <div className="mt-6 flex flex-col gap-2">
                             <div className="flex justify-between text-[10px] font-bold text-opulence-300 uppercase tracking-widest border-b border-white/10 pb-2">
                                 <span>POS Terminals</span>
                                 <span className="text-white">${staffData.reduce((a, s) => a + (s.tipsEarnedPOS || 0), 0).toLocaleString()}</span>
                             </div>
                             <div className="flex justify-between text-[10px] font-bold text-opulence-300 uppercase tracking-widest border-b border-white/10 pb-2">
                                 <span>QR Room Scans</span>
                                 <span className="text-white">${staffData.reduce((a, s) => a + (s.tipsEarnedQR || 0), 0).toLocaleString()}</span>
                             </div>
                        </div>
                    </div>
                    <button 
                        onClick={() => setShowPayoutModal(true)}
                        disabled={totalTipsToPay === 0}
                        className="w-full bg-accent-500 text-opulence-900 py-5 rounded-2xl font-black text-xs tracking-widest uppercase shadow-xl shadow-accent-500/20 hover:bg-accent-400 disabled:opacity-30 transition-all active:scale-95 relative z-10"
                    >
                        Initiate Provider Payouts
                    </button>
                </div>
            </div>

            <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="font-bold text-gray-900 text-xl italic">Provider Compensation Index</h3>
                    <div className="flex gap-4">
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase text-gray-400">
                             <div className="w-2 h-2 rounded-full bg-blue-500"></div> POS
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase text-gray-400">
                             <div className="w-2 h-2 rounded-full bg-accent-500"></div> QR
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">
                            <tr>
                                <th className="px-10 py-5">Specialist</th>
                                <th className="px-10 py-5">Source Breakdown</th>
                                <th className="px-10 py-5 text-right">Total Owed</th>
                                <th className="px-10 py-5 text-center">Lifecycle</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {staffData.map((staff, idx) => {
                                const pos = staff.tipsEarnedPOS || 0;
                                const qr = staff.tipsEarnedQR || 0;
                                const totalPayable = pos + qr;
                                return (
                                    <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-10 py-6">
                                            <div className="flex items-center gap-4">
                                                <img src={staff.avatar} className="w-12 h-12 rounded-2xl border-2 border-white shadow-sm" />
                                                <div>
                                                    <p className="font-bold text-gray-900">{staff.name}</p>
                                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{staff.role}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-10 py-6">
                                            <div className="flex gap-4">
                                                 <div className="flex items-center gap-2 text-xs font-bold text-blue-600">
                                                     <ShoppingBag size={14}/> ${pos.toLocaleString()}
                                                 </div>
                                                 <div className="flex items-center gap-2 text-xs font-bold text-accent-600">
                                                     <QrCode size={14}/> ${qr.toLocaleString()}
                                                 </div>
                                            </div>
                                        </td>
                                        <td className="px-10 py-6 text-right font-black text-gray-900 text-lg">
                                            ${totalPayable.toLocaleString()}
                                        </td>
                                        <td className="px-10 py-6 text-center">
                                            <span className={`text-[10px] font-black uppercase px-4 py-1.5 rounded-full border ${totalPayable > 0 ? 'bg-orange-50 text-orange-600 border-orange-100' : 'bg-green-50 text-green-600 border-green-100'}`}>
                                                {totalPayable > 0 ? 'Pending Payout' : 'Cleared'}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* PAYOUT MODAL */}
            {showPayoutModal && (
                <div className="fixed inset-0 bg-opulence-900/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-md overflow-hidden animate-scale-in">
                        {payoutSuccess ? (
                            <div className="p-12 text-center">
                                <CheckCircle2 size={64} className="text-green-500 mx-auto mb-6" />
                                <h3 className="text-3xl font-serif font-bold mb-2 italic">Dispersal Successful</h3>
                                <p className="text-gray-500 text-sm">ACH batch has been processed and jars are cleared.</p>
                            </div>
                        ) : (
                            <div className="p-10 text-center">
                                <Sparkles size={48} className="text-accent-500 mx-auto mb-6" />
                                <h3 className="text-2xl font-serif font-bold mb-4 italic">Confirm Provider Payout</h3>
                                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 mb-8">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Combined Batch Value</p>
                                    <p className="text-4xl font-black text-opulence-900 font-mono tracking-tighter">${totalTipsToPay.toLocaleString()}</p>
                                </div>
                                <div className="flex gap-4">
                                    <button onClick={() => setShowPayoutModal(false)} className="flex-1 py-4 text-xs font-black uppercase tracking-widest text-gray-400">Abort</button>
                                    <button 
                                        onClick={handleProcessPayouts} 
                                        disabled={isPayoutProcessing}
                                        className="flex-1 bg-opulence-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl flex items-center justify-center gap-2"
                                    >
                                        {isPayoutProcessing ? 'Connecting...' : 'Release Funds'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Reports;
