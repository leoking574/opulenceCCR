
import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, ChevronRight, CheckCircle, ArrowLeft, Sparkles, MapPin, Phone, Mail, ShieldCheck, Heart, Plus, Minus, X, Calculator, ShoppingBag } from 'lucide-react';
import { BODY_AREAS, MOCK_STAFF, MOCK_APPOINTMENTS, saveSystemState } from '../constants';

const PublicBooking = () => {
  const [step, setStep] = useState(1);
  const [selectedServices, setSelectedServices] = useState<any[]>([]);
  const [booking, setBooking] = useState({
    staffName: '',
    date: new Date().toISOString().split('T')[0],
    time: '',
    clientName: '',
    clientEmail: '',
    clientPhone: ''
  });

  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  const toggleService = (svc: any) => {
    setSelectedServices(prev => {
      const exists = prev.find(s => s.id === svc.id);
      if (exists) {
        return prev.filter(s => s.id !== svc.id);
      } else {
        return [...prev, svc];
      }
    });
  };

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    const serviceNames = selectedServices.map(s => s.name).join(' + ');
    const newAppt = {
        id: `web-${Date.now()}`,
        clientId: 'new-web-lead',
        clientName: booking.clientName,
        service: serviceNames,
        date: booking.date,
        time: booking.time,
        duration: 60,
        staff: booking.staffName,
        status: 'Pending' as const,
        source: 'Website' as const
    };
    MOCK_APPOINTMENTS.push(newAppt);
    saveSystemState();
    setConfirmed(true);
  };

  const totalPrice = selectedServices.reduce((sum, s) => sum + s.singlePrice, 0);

  if (confirmed) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8 text-center animate-fade-in">
        <div className="w-24 h-24 bg-accent-500 rounded-[2.5rem] flex items-center justify-center mb-8 shadow-2xl shadow-accent-500/30">
            <CheckCircle size={48} className="text-white" />
        </div>
        <h2 className="text-4xl font-serif font-bold text-opulence-900 mb-4 tracking-tight">Request Received</h2>
        <p className="text-gray-500 max-w-md mb-10 text-lg leading-relaxed font-light">
          Your request for <span className="text-opulence-900 font-bold">{selectedServices.map(s => s.name).join(' & ')}</span> is being reviewed. We will confirm your slot via SMS shortly.
        </p>
        
        <div className="bg-gray-50 p-10 rounded-[3rem] border border-gray-100 w-full max-w-sm mb-12 shadow-sm text-left">
            <div className="space-y-4">
                <div className="flex justify-between border-b border-gray-100 pb-3"><span className="text-gray-400 text-xs font-bold uppercase">Date</span><span className="font-bold text-gray-900">{booking.date}</span></div>
                <div className="flex justify-between border-b border-gray-100 pb-3"><span className="text-gray-400 text-xs font-bold uppercase">Time</span><span className="font-bold text-gray-900">{booking.time}</span></div>
                <div className="flex justify-between"><span className="text-gray-400 text-xs font-bold uppercase">Provider</span><span className="font-bold text-gray-900">{booking.staffName}</span></div>
            </div>
        </div>
        
        <button onClick={() => window.location.reload()} className="bg-opulence-900 text-white px-12 py-5 rounded-3xl font-black shadow-2xl shadow-opulence-900/20 hover:bg-black transition-all active:scale-95">Book Another Treatment</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans">
      <div className="w-full md:w-[450px] bg-opulence-900 p-16 text-white flex flex-col justify-between sticky top-0 md:h-screen overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] border-2 border-white/20 rounded-full animate-pulse"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] border border-white/10 rounded-full"></div>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-5 mb-20">
            <div className="bg-accent-500 p-4 rounded-3xl shadow-xl shadow-accent-500/20"><Sparkles className="text-opulence-900 w-8 h-8" /></div>
            <div>
                <h1 className="text-3xl font-serif font-bold tracking-widest leading-none">OPULENCE</h1>
                <p className="text-[10px] uppercase font-black tracking-[0.4em] text-accent-400 mt-2">Wellness & MedSpa</p>
            </div>
          </div>
          <h2 className="text-5xl font-serif mb-10 leading-[1.2] font-bold">The Gold Standard in Medical Aesthetics.</h2>
          <p className="text-opulence-200 leading-relaxed text-xl font-light mb-12">Expert clinical providers, medical-grade results, and an atmosphere of pure luxury.</p>
        </div>
        
        <div className="space-y-6 relative z-10 pt-16 border-t border-white/10">
           <div className="flex items-center gap-5 text-sm font-medium"><MapPin size={22} className="text-accent-500"/> 4229 1st Ave, Tucker, GA 30084</div>
           <div className="flex items-center gap-5 text-sm font-medium"><Phone size={22} className="text-accent-500"/> (404) 383-8340</div>
           <div className="flex items-center gap-5 text-sm font-medium opacity-60"><ShieldCheck size={22} className="text-accent-500"/> Secure HIPAA Compliant Booking</div>
        </div>
      </div>

      <div className="flex-1 p-8 md:p-24 overflow-y-auto bg-white md:rounded-l-[4rem] shadow-2xl relative z-20">
        <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-4 mb-20">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="flex-1 flex flex-col gap-3">
                        <div className={`h-2.5 rounded-full transition-all duration-1000 ${step >= i ? 'bg-opulence-600 shadow-md shadow-opulence-600/20' : 'bg-gray-100'}`}></div>
                        <span className={`text-[10px] font-black uppercase tracking-widest ${step === i ? 'text-opulence-900' : 'text-gray-300'}`}>Step 0{i}</span>
                    </div>
                ))}
            </div>

            {step === 1 && (
                <div className="animate-fade-in space-y-12">
                    <div>
                        <h3 className="text-5xl font-serif font-bold text-gray-900 mb-4">Treatment Builder</h3>
                        <p className="text-gray-500 text-lg">Select one or more services to build your customized session.</p>
                    </div>
                    
                    <div className="grid grid-cols-1 gap-6 pb-24">
                        {BODY_AREAS.filter(a => ['Facial', 'Face', 'Body'].includes(a.category)).map(svc => {
                            const isSelected = selectedServices.some(s => s.id === svc.id);
                            return (
                                <div 
                                    key={svc.id}
                                    onClick={() => toggleService(svc)}
                                    className={`p-10 rounded-[3rem] border-2 transition-all cursor-pointer group flex justify-between items-center ${
                                        isSelected 
                                        ? 'bg-opulence-50 border-opulence-500 shadow-xl' 
                                        : 'bg-gray-50 border-transparent hover:border-opulence-200 hover:bg-white'
                                    }`}
                                >
                                    <div className="flex items-center gap-8">
                                        <div className={`p-5 rounded-3xl shadow-sm transition-all ${isSelected ? 'bg-opulence-900 text-white' : 'bg-white text-opulence-600'}`}>
                                            {isSelected ? <CheckCircle size={28} /> : <Plus size={28} />}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-2xl text-gray-900">{svc.name}</h4>
                                            <p className="text-sm text-gray-500 mt-1 font-medium">${svc.singlePrice} • {svc.category}</p>
                                        </div>
                                    </div>
                                    {isSelected && <span className="text-xs font-black text-opulence-600 uppercase tracking-widest bg-white px-4 py-2 rounded-full border border-opulence-100 shadow-sm">Added</span>}
                                </div>
                            );
                        })}
                    </div>

                    {/* STICKY BOOKING BAR */}
                    {selectedServices.length > 0 && (
                        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 md:left-auto md:right-24 md:translate-x-0 w-full max-w-lg bg-opulence-900 text-white p-6 rounded-[2.5rem] shadow-2xl flex items-center justify-between animate-slide-up z-50 border border-white/10">
                            <div className="flex items-center gap-4">
                                <div className="bg-accent-500 text-opulence-900 w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl">{selectedServices.length}</div>
                                <div>
                                    <p className="text-xs font-black uppercase tracking-widest text-opulence-300">Estimated Total</p>
                                    <p className="text-2xl font-bold font-serif">${totalPrice}</p>
                                </div>
                            </div>
                            <button onClick={handleNext} className="bg-white text-opulence-900 px-10 py-4 rounded-2xl font-black text-sm tracking-widest uppercase hover:bg-accent-500 transition-all flex items-center gap-2">
                                Continue <ChevronRight size={18} />
                            </button>
                        </div>
                    )}
                </div>
            )}

            {step === 2 && (
                <div className="animate-fade-in space-y-12">
                    <button onClick={handleBack} className="text-gray-400 hover:text-gray-900 mb-6 flex items-center gap-3 text-xs font-black uppercase tracking-widest transition-colors">
                        <ArrowLeft size={18}/> Back to Builder
                    </button>
                    <div>
                        <h3 className="text-5xl font-serif font-bold text-gray-900 mb-4">Medical Specialist</h3>
                        <p className="text-gray-500 text-lg">Our providers are board-certified and expert-trained.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        {MOCK_STAFF.filter(s => s.role === 'Provider').map(s => (
                            <div 
                                key={s.id}
                                onClick={() => { setBooking({...booking, staffName: s.name}); handleNext(); }}
                                className="bg-white p-10 rounded-[3.5rem] border-2 border-gray-100 hover:border-opulence-500 cursor-pointer transition-all hover:shadow-3xl group text-center"
                            >
                                <img src={s.avatar} className="w-32 h-32 rounded-full mx-auto mb-8 border-8 border-gray-50 shadow-xl group-hover:scale-110 transition-transform" alt="" />
                                <h4 className="font-bold text-2xl text-gray-900 group-hover:text-opulence-700">{s.name}</h4>
                                <p className="text-[10px] text-opulence-600 font-black uppercase tracking-[0.2em] mt-3">Expert Aesthetician</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {step === 3 && (
                <div className="animate-fade-in space-y-12">
                    <button onClick={handleBack} className="text-gray-400 hover:text-gray-900 mb-6 flex items-center gap-3 text-xs font-black uppercase tracking-widest transition-colors">
                        <ArrowLeft size={18}/> Back to Specialist
                    </button>
                    <div>
                        <h3 className="text-5xl font-serif font-bold text-gray-900 mb-4">Select Slot</h3>
                        <p className="text-gray-500 text-lg">Find a time that matches your wellness goals.</p>
                    </div>
                    <div className="space-y-10">
                        <div className="bg-gray-50 p-10 rounded-[3rem] border border-gray-100">
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6 ml-2">Requested Date</label>
                            <input 
                                type="date" 
                                className="w-full p-8 border-2 border-white rounded-[2rem] outline-none focus:border-opulence-500 transition-all font-bold text-2xl shadow-inner bg-white"
                                onChange={(e) => setBooking({...booking, date: e.target.value})}
                                value={booking.date}
                                min={new Date().toISOString().split('T')[0]}
                            />
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                            {['09:00 AM', '10:30 AM', '12:00 PM', '02:00 PM', '03:30 PM', '05:00 PM'].map(t => (
                                <button 
                                    key={t}
                                    type="button"
                                    onClick={() => { setBooking({...booking, time: t}); handleNext(); }}
                                    className={`py-6 rounded-[2rem] border-2 font-black transition-all shadow-sm ${booking.time === t ? 'bg-opulence-900 border-opulence-900 text-white shadow-2xl' : 'bg-white border-gray-50 text-gray-600 hover:border-opulence-200 hover:shadow-md'}`}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {step === 4 && (
                <div className="animate-fade-in space-y-12 pb-10">
                    <button onClick={handleBack} className="text-gray-400 hover:text-gray-900 mb-6 flex items-center gap-3 text-xs font-black uppercase tracking-widest transition-colors">
                        <ArrowLeft size={18}/> Back to Timing
                    </button>
                    <div>
                        <h3 className="text-5xl font-serif font-bold text-gray-900 mb-4">Patient Details</h3>
                        <p className="text-gray-500 text-lg">Securing your clinical reservation.</p>
                    </div>
                    <form onSubmit={handleComplete} className="space-y-10">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-3">
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">First & Last Name</label>
                                <input required type="text" placeholder="Sarah Jenkins" className="p-6 bg-gray-50 border-2 border-transparent focus:border-opulence-500 rounded-3xl outline-none w-full font-bold transition-all shadow-inner" onChange={e => setBooking({...booking, clientName: e.target.value})} />
                            </div>
                            <div className="space-y-3">
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Mobile Phone</label>
                                <input required type="tel" placeholder="(404) 555-0100" className="p-6 bg-gray-50 border-2 border-transparent focus:border-opulence-500 rounded-3xl outline-none w-full font-bold transition-all shadow-inner" onChange={e => setBooking({...booking, clientPhone: e.target.value})} />
                            </div>
                        </div>
                        <div className="space-y-3">
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Email for Verification</label>
                            <input required type="email" placeholder="sarah@example.com" className="p-6 bg-gray-50 border-2 border-transparent focus:border-opulence-500 rounded-3xl outline-none w-full font-bold transition-all shadow-inner" onChange={e => setBooking({...booking, clientEmail: e.target.value})} />
                        </div>
                        
                        <div className="p-10 bg-opulence-900 rounded-[3.5rem] border border-opulence-800 text-white shadow-3xl relative overflow-hidden">
                             <div className="absolute top-0 right-0 p-12 opacity-10"><Sparkles size={140} /></div>
                             <div className="relative z-10">
                                <p className="text-[10px] font-black text-accent-400 uppercase tracking-[0.3em] mb-6">Reservation Overview</p>
                                <div className="space-y-4 mb-10">
                                    {selectedServices.map(s => (
                                        <div key={s.id} className="flex justify-between items-center border-b border-white/5 pb-3">
                                            <h4 className="text-xl font-serif font-bold italic">{s.name}</h4>
                                            <span className="text-sm font-bold text-opulence-300">${s.singlePrice}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="flex justify-between items-end">
                                    <div>
                                        <p className="text-opulence-200 text-sm font-medium">Under the care of {booking.staffName}</p>
                                        <p className="text-xs text-accent-400 font-black uppercase mt-1">Total Estimate: ${totalPrice}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-black text-white">{booking.date}</p>
                                        <p className="text-accent-400 text-sm font-black uppercase tracking-widest">{booking.time}</p>
                                    </div>
                                </div>
                             </div>
                        </div>

                        <button type="submit" className="w-full bg-accent-500 text-opulence-900 font-black py-8 rounded-[2.5rem] hover:bg-accent-400 shadow-2xl shadow-accent-500/30 transition-all active:scale-[0.98] text-2xl flex items-center justify-center gap-4">
                            <CheckCircle size={28} /> REQUEST CLINICAL SPOT
                        </button>
                    </form>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default PublicBooking;
