
import React, { useState } from 'react';
import { ShoppingBag, Search, Trash2, CreditCard, DollarSign, Crown, Plus, Gift, CheckCircle, Mail, Calendar, Printer, ArrowRight, Sparkles, Minus, Heart, QrCode, X, Star } from 'lucide-react';
import { MOCK_CLIENTS, BODY_AREAS, MOCK_INVENTORY, MOCK_APPOINTMENTS, saveSystemState, MOCK_STAFF } from '../constants';
import { useNavigate } from 'react-router-dom';
import { InteractionType } from '../types';

const Checkout = () => {
  const navigate = useNavigate();
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [selectedProvider, setSelectedProvider] = useState<any>(MOCK_STAFF[0]);
  const [cart, setCart] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Tipping State
  const [tipAmount, setTipAmount] = useState(0);
  const [tipType, setTipType] = useState<'none' | '15' | '20' | '25' | 'custom'>('none');
  const [customTip, setCustomTip] = useState('');
  
  // Checkout States
  const [isProcessing, setIsProcessing] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [transactionId, setTransactionId] = useState('');

  const getLocalToday = () => new Date().toLocaleDateString('en-CA');

  const getDiscountRate = () => {
      if (!selectedClient) return 0;
      if (selectedClient.membershipTier === 'Platinum') return 0.15;
      if (selectedClient.membershipTier === 'Gold') return 0.10;
      if (selectedClient.membershipTier === 'Silver') return 0.05;
      return 0;
  };

  const addToCart = (item: any, type: 'Service' | 'Product' | 'Gift Card') => {
      setCart(prev => [...prev, { ...item, type, cartId: Math.random() }]);
  };

  const removeFromCart = (cartId: number) => {
      setCart(prev => prev.filter(item => item.cartId !== cartId));
  };

  const subtotal = cart.reduce((acc, item) => acc + (item.singlePrice || item.price), 0);
  const discountRate = getDiscountRate();
  const discountAmount = cart.filter(i => i.type !== 'Gift Card').reduce((acc, item) => acc + (item.singlePrice || item.price), 0) * discountRate;
  const tax = (subtotal - discountAmount) * 0.07;
  
  const handleTipSelection = (type: any, value?: number) => {
      setTipType(type);
      if (type === 'none') setTipAmount(0);
      else if (type === 'custom') setTipAmount(Number(customTip) || 0);
      else {
          const percentage = Number(type) / 100;
          setTipAmount(Math.round((subtotal - discountAmount) * percentage));
      }
  };

  const total = subtotal - discountAmount + tax + tipAmount;

  const handleCharge = () => {
      setIsProcessing(true);
      setTimeout(() => {
          setIsProcessing(false);
          setTransactionId(`TXN-${Math.floor(Math.random() * 1000000)}`);
          setShowReceipt(true);
          setShowQRModal(false);

          // Attribute Tip to Provider
          if (selectedProvider && tipAmount > 0) {
              const staff = MOCK_STAFF.find(s => s.id === selectedProvider.id);
              if (staff) {
                  staff.tipsEarnedPOS = (staff.tipsEarnedPOS || 0) + tipAmount;
              }
          }

          if (selectedClient) {
              const todayKey = getLocalToday();
              const globalClient = MOCK_CLIENTS.find(c => c.id === selectedClient.id);
              if (globalClient) {
                  globalClient.interactions.unshift({
                      id: `txn-${Date.now()}`,
                      type: InteractionType.PURCHASE,
                      date: todayKey,
                      title: 'Checkout Completed',
                      details: `Purchased: ${cart.map(i => i.name).join(', ')}. Provider: ${selectedProvider?.name}. Tip: $${tipAmount}`,
                      amount: total,
                      staffMember: selectedProvider?.name || 'Front Desk',
                      outcome: 'Paid'
                  });
              }
              saveSystemState();
          }
      }, 2000);
  };

  const handleReset = () => {
      setCart([]);
      setSelectedClient(null);
      setTipAmount(0);
      setTipType('none');
      setCustomTip('');
      setShowReceipt(false);
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex gap-6 animate-fade-in">
        <div className="w-2/3 flex flex-col gap-6 h-full">
            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm flex items-center justify-between">
                {selectedClient ? (
                    <div className="flex items-center gap-6">
                        <img src={selectedClient.avatar} className="w-16 h-16 rounded-3xl shadow-lg" alt="" />
                        <div>
                            <h3 className="text-xl font-bold text-gray-900">{selectedClient.firstName} {selectedClient.lastName}</h3>
                            <div className="flex gap-2 text-xs mt-1">
                                {selectedClient.membershipTier !== 'None' && (
                                    <span className="bg-opulence-900 text-white px-3 py-1 rounded-full font-bold flex items-center gap-1 shadow-sm">
                                        <Crown size={10} className="text-accent-400"/> {selectedClient.membershipTier} Member
                                    </span>
                                )}
                            </div>
                        </div>
                        <button onClick={() => setSelectedClient(null)} className="text-xs font-black text-gray-400 hover:text-red-500 uppercase tracking-widest ml-10">Change Patient</button>
                    </div>
                ) : (
                    <div className="w-full">
                         <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input 
                                type="text" 
                                placeholder="Search Patient for Checkout..." 
                                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-opulence-500/10 outline-none transition-all"
                                onChange={(e) => {
                                    const c = MOCK_CLIENTS.find(client => `${client.firstName} ${client.lastName}`.toLowerCase().includes(e.target.value.toLowerCase()));
                                    if (e.target.value.length > 2 && c) setSelectedClient(c);
                                }}
                            />
                        </div>
                    </div>
                )}
            </div>

            <div className="bg-white rounded-3xl border border-gray-200 shadow-sm flex-1 overflow-hidden flex flex-col">
                <div className="p-6 border-b border-gray-100 flex gap-4">
                     <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input 
                            type="text" 
                            placeholder="Add services or products..." 
                            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-4 focus:ring-opulence-500/10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8 pt-4">
                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Treatment Services</h4>
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
                        {BODY_AREAS.filter(a => a.name.toLowerCase().includes(searchTerm.toLowerCase())).map(service => (
                            <div key={service.id} onClick={() => addToCart(service, 'Service')} className="p-5 bg-white border-2 border-gray-50 rounded-2xl cursor-pointer hover:border-opulence-500 hover:bg-opulence-50 transition-all active:scale-95 group">
                                <p className="font-bold text-gray-900 group-hover:text-opulence-900">{service.name}</p>
                                <p className="text-sm font-bold text-opulence-600">${service.singlePrice}</p>
                            </div>
                        ))}
                    </div>

                    <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Retail Selection</h4>
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                        {MOCK_INVENTORY.filter(p => p.category === 'Retail' && p.name.toLowerCase().includes(searchTerm.toLowerCase())).map(product => (
                            <div key={product.id} onClick={() => addToCart(product, 'Product')} className="p-5 bg-white border-2 border-gray-50 rounded-2xl cursor-pointer hover:border-accent-500 hover:bg-accent-50 transition-all active:scale-95 group">
                                <p className="font-bold text-gray-900 group-hover:text-accent-700">{product.name}</p>
                                <p className="text-sm font-bold text-accent-600">${product.price}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>

        <div className="w-1/3 bg-white h-full rounded-3xl border border-gray-200 shadow-sm flex flex-col">
            <div className="p-8 border-b border-gray-100 bg-opulence-900 text-white rounded-t-3xl">
                <h2 className="text-xl font-bold flex items-center gap-3"><ShoppingBag size={24}/> Checkout</h2>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {cart.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400 italic">
                        <ShoppingBag size={48} className="mb-4 opacity-10" />
                        <p>No items added to cart</p>
                    </div>
                ) : (
                    cart.map((item) => (
                        <div key={item.cartId} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                            <div className="flex-1 pr-4">
                                <p className="font-bold text-sm text-gray-900 truncate">{item.name}</p>
                                <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{item.type}</span>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="font-black text-sm text-gray-900">${(item.singlePrice || item.price).toFixed(2)}</span>
                                <button onClick={() => removeFromCart(item.cartId)} className="text-gray-300 hover:text-red-500"><Trash2 size={16}/></button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="p-8 bg-gray-50 border-t border-gray-100 space-y-6">
                {/* TIPPING UI - THE POS TIP JAR */}
                {cart.length > 0 && (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Provider Tip Jar</label>
                            <select 
                                className="text-[10px] font-bold bg-white border border-gray-200 rounded-lg px-2 py-1 outline-none"
                                value={selectedProvider?.id}
                                onChange={(e) => setSelectedProvider(MOCK_STAFF.find(s => s.id === e.target.value))}
                            >
                                {MOCK_STAFF.filter(s => s.role !== 'Support').map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                            {['15', '20', '25'].map(p => (
                                <button 
                                    key={p} 
                                    onClick={() => handleTipSelection(p)}
                                    className={`py-3 rounded-xl text-xs font-black transition-all border ${tipType === p ? 'bg-opulence-900 text-white border-opulence-900 shadow-md' : 'bg-white text-gray-400 border-gray-200 hover:border-opulence-500'}`}
                                >
                                    {p}%
                                </button>
                            ))}
                            <button 
                                onClick={() => handleTipSelection('custom')}
                                className={`py-3 rounded-xl text-xs font-black transition-all border ${tipType === 'custom' ? 'bg-opulence-900 text-white border-opulence-900 shadow-md' : 'bg-white text-gray-400 border-gray-200 hover:border-opulence-500'}`}
                            >
                                <Plus size={14} className="mx-auto" />
                            </button>
                        </div>
                        {tipType === 'custom' && (
                            <div className="relative animate-fade-in">
                                <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input 
                                    type="number" 
                                    placeholder="Custom Tip" 
                                    className="w-full pl-8 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-bold outline-none"
                                    value={customTip}
                                    onChange={(e) => {
                                        setCustomTip(e.target.value);
                                        setTipAmount(Number(e.target.value) || 0);
                                    }}
                                />
                            </div>
                        )}
                    </div>
                )}

                <div className="space-y-3 text-sm pt-4 border-t border-gray-200">
                    <div className="flex justify-between text-gray-500 font-medium">
                        <span>Subtotal</span>
                        <span className="text-gray-900">${subtotal.toFixed(2)}</span>
                    </div>
                    {discountAmount > 0 && (
                        <div className="flex justify-between text-opulence-600 font-black">
                            <span>Member Savings</span>
                            <span>-${discountAmount.toFixed(2)}</span>
                        </div>
                    )}
                    {tipAmount > 0 && (
                         <div className="flex justify-between text-green-600 font-black">
                            <span>Provider Tip ({selectedProvider?.name})</span>
                            <span>+${tipAmount.toFixed(2)}</span>
                        </div>
                    )}
                    <div className="flex justify-between text-2xl font-black text-gray-900 pt-4 border-t border-gray-300">
                        <span>Total Due</span>
                        <span className="text-opulence-900">${total.toFixed(2)}</span>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                    <button 
                        onClick={handleCharge}
                        className="flex flex-col items-center justify-center p-4 bg-white border-2 border-gray-100 rounded-2xl hover:border-opulence-500 transition-all group"
                    >
                        <CreditCard size={20} className="mb-2 text-gray-400 group-hover:text-opulence-600" />
                        <span className="text-[10px] font-black text-gray-400 group-hover:text-opulence-900 uppercase">Card</span>
                    </button>
                    <button 
                        onClick={() => setShowQRModal(true)}
                        className="flex flex-col items-center justify-center p-4 bg-white border-2 border-gray-100 rounded-2xl hover:border-accent-500 transition-all group"
                    >
                        <QrCode size={20} className="mb-2 text-gray-400 group-hover:text-accent-600" />
                        <span className="text-[10px] font-black text-gray-400 group-hover:text-accent-900 uppercase">QR Pay</span>
                    </button>
                    <button 
                        onClick={handleCharge}
                        className="flex flex-col items-center justify-center p-4 bg-white border-2 border-gray-100 rounded-2xl hover:border-green-500 transition-all group"
                    >
                        <DollarSign size={20} className="mb-2 text-gray-400 group-hover:text-green-600" />
                        <span className="text-[10px] font-black text-gray-400 group-hover:text-green-900 uppercase">Cash</span>
                    </button>
                </div>
                
                <button 
                    onClick={handleCharge}
                    disabled={cart.length === 0 || isProcessing}
                    className="w-full bg-opulence-900 text-white py-5 rounded-[1.5rem] font-black text-lg hover:bg-black shadow-2xl shadow-opulence-500/20 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-all active:scale-95"
                >
                    {isProcessing ? (
                        <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                        <>COMPLETE CHECKOUT</>
                    )}
                </button>
            </div>
        </div>

        {/* QR Payment Modal */}
        {showQRModal && (
            <div className="fixed inset-0 bg-opulence-900/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
                 <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-sm overflow-hidden animate-scale-in border border-white/20">
                    <div className="p-10 flex flex-col items-center text-center">
                        <div className="w-full flex justify-end mb-4">
                            <button onClick={() => setShowQRModal(false)} className="text-gray-400 hover:text-gray-600"><X size={24}/></button>
                        </div>
                        <h3 className="text-2xl font-serif font-bold text-gray-900 mb-2">Scan to Pay</h3>
                        <p className="text-sm text-gray-500 mb-8">Patient scan to finalize ${total.toFixed(2)}</p>
                        
                        <div className="bg-gray-50 p-8 rounded-[2rem] border-2 border-gray-100 mb-10 shadow-inner">
                            <QrCode size={200} className="text-opulence-900" />
                        </div>
                        
                        <div className="flex items-center gap-3 text-opulence-600 font-bold mb-4">
                            <Sparkles size={18} className="text-accent-500"/> Digital Checkout Active
                        </div>
                        
                        <button 
                            onClick={handleCharge}
                            className="w-full bg-gray-900 text-white py-4 rounded-2xl font-bold hover:bg-black"
                        >
                            Confirm Success
                        </button>
                    </div>
                 </div>
            </div>
        )}

        {/* Success Modal */}
        {showReceipt && (
            <div className="fixed inset-0 bg-opulence-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
                <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-sm overflow-hidden animate-fade-in border border-white/10">
                    <div className="bg-accent-500 p-8 flex flex-col items-center text-opulence-900">
                        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mb-4 shadow-xl">
                            <CheckCircle size={40} className="text-accent-600" />
                        </div>
                        <h3 className="text-2xl font-serif font-bold italic">Check-Out Approved</h3>
                        <p className="font-black opacity-80 text-[10px] tracking-widest uppercase mt-1">Provider: {selectedProvider?.name}</p>
                    </div>
                    
                    <div className="p-10 text-center">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Transaction Total</p>
                        <p className="text-5xl font-black text-gray-900 mb-4 font-mono tracking-tighter">${total.toFixed(2)}</p>
                        <p className="text-[10px] text-green-600 font-black uppercase mb-10">Tip Included: ${tipAmount.toFixed(2)}</p>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <button onClick={handleReset} className="flex items-center justify-center gap-2 bg-gray-50 text-gray-700 py-4 rounded-2xl text-xs font-bold border border-gray-100 hover:bg-gray-100 transition-colors">
                                <Printer size={16} /> PRINT
                            </button>
                            <button onClick={handleReset} className="flex items-center justify-center gap-2 bg-gray-50 text-gray-700 py-4 rounded-2xl text-xs font-bold border border-gray-100 hover:bg-gray-100 transition-colors">
                                <Mail size={16} /> EMAIL
                            </button>
                        </div>
                        
                        <button onClick={handleReset} className="mt-8 text-xs font-black text-gray-400 hover:text-opulence-600 uppercase tracking-widest transition-colors">
                            Next Patient
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default Checkout;
