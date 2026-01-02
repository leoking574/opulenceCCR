
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronLeft, CheckCircle, Save, Signature, User, Sun, Zap, ArrowLeft, FlaskConical, Smile, Printer, Sparkles, AlertCircle, ShieldAlert, Stethoscope, X, Droplet, Info } from 'lucide-react';

const IntakeForm = () => {
  const navigate = useNavigate();
  const [selectedForm, setSelectedForm] = useState<'none' | 'intake' | 'aerolase' | 'peel' | 'whitening'>('none');
  
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dob: '',
    email: '',
    phone: '',
    occupation: '',
    skinType: '',
    medicalHistory: {
        diabetes: false,
        autoimmune: false,
        epilepsy: false,
        keloids: false,
        herpes: false,
        pregnant: false,
        accutane: false,
        retinol: false,
        sensitivity: false,
        medications: ''
    },
    signature: ''
  });

  const [consentData, setConsentData] = useState({
      signature: '',
      date: new Date().toISOString().split('T')[0]
  });

  const handleNext = () => setStep(prev => prev + 1);
  const handleBack = () => setStep(prev => prev - 1);
  
  const triggerPrint = (e?: React.MouseEvent) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      setTimeout(() => {
        window.print();
      }, 150);
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleMedChange = (field: string, value: boolean) => {
      setFormData(prev => ({
          ...prev,
          medicalHistory: { ...prev.medicalHistory, [field]: value }
      }));
  };

  const PrintHeader = ({ title }: { title: string }) => (
      <div className="hidden print:block text-center mb-10 border-b-4 border-black pb-8">
          <h1 className="text-5xl font-serif font-bold tracking-tighter">OPULENCE</h1>
          <p className="uppercase tracking-[0.5em] text-[10px] font-black text-gray-500 mt-2">Wellness & MedSpa • Clinical Documentation</p>
          <div className="mt-8 inline-block bg-black text-white px-8 py-2 text-sm font-black uppercase tracking-widest">{title}</div>
      </div>
  );

  const ConsentLayout = ({ title, subtitle, icon: Icon, children, colorClass, textClass }: any) => (
      <div className="max-w-4xl mx-auto bg-white rounded-[3rem] shadow-2xl border border-gray-100 overflow-hidden animate-fade-in print:shadow-none print:border-0 print:max-w-none">
          <div className={`${colorClass} p-10 text-white flex justify-between items-center no-print`}>
              <div className="flex items-center gap-6">
                  <div className="bg-white/20 p-4 rounded-[1.5rem] backdrop-blur-md border border-white/10">
                    <Icon className={`${textClass}`} size={32} />
                  </div>
                  <div>
                      <h2 className="text-3xl font-bold font-serif italic">{title}</h2>
                      <p className="text-white/70 text-xs font-black uppercase tracking-widest mt-1">{subtitle}</p>
                  </div>
              </div>
              <div className="flex items-center gap-4">
                  <button onClick={(e) => triggerPrint(e)} className="bg-white/10 hover:bg-white/20 p-4 rounded-2xl transition-all border border-white/10"><Printer size={24}/></button>
                  <button onClick={() => setSelectedForm('none')} className="bg-white/10 hover:bg-white/20 p-4 rounded-2xl transition-all border border-white/10"><X size={24}/></button>
              </div>
          </div>
          
          <PrintHeader title={title} />
          
          <div className="p-16 space-y-12 print:p-0 print:mt-10">
              <div className="prose prose-lg max-w-none text-gray-700">
                  {children}
              </div>

              <div className="bg-opulence-50 p-12 rounded-[2.5rem] border border-opulence-100 print:bg-white print:border-black print:border-t-2 print:p-0 print:rounded-none">
                  <h4 className="text-xl font-bold text-gray-900 mb-8 flex items-center gap-3 print:text-black">
                      <Signature size={24} className="text-opulence-600 no-print"/> Patient Acknowledgment & Consent
                  </h4>
                  <div className="space-y-10">
                      <div className="no-print">
                          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Type Legal Signature to Authorize</label>
                          <input 
                              type="text" 
                              placeholder="Type Full Name" 
                              className="w-full border-b-4 border-gray-200 bg-transparent py-6 text-5xl font-serif italic outline-none focus:border-opulence-900 transition-colors"
                              value={consentData.signature}
                              onChange={e => setConsentData({...consentData, signature: e.target.value})}
                          />
                      </div>
                      <div className="hidden print:block border-b-2 border-black h-32 mb-8"></div>
                      <div className="flex justify-between items-end">
                          <div className="hidden print:block text-black">
                             <p className="text-[10px] font-black uppercase tracking-widest">Authorized Signature</p>
                             <p className="text-3xl font-serif italic mt-2">X {consentData.signature || '__________________________'}</p>
                          </div>
                          <div className="text-right">
                              <p className="text-[10px] uppercase font-black text-gray-400 print:text-black tracking-widest">Dated at Clinical Facility</p>
                              <p className="text-2xl font-bold text-gray-900 print:text-black mt-1">{consentData.date}</p>
                          </div>
                      </div>
                  </div>
              </div>
              
              <div className="flex justify-end gap-6 pt-10 no-print">
                  <button onClick={() => setSelectedForm('none')} className="px-10 py-5 text-gray-400 font-black uppercase text-xs tracking-widest hover:text-gray-900 transition-colors">Discard</button>
                  <button 
                    onClick={() => navigate('/clients/1')} 
                    disabled={!consentData.signature}
                    className="px-16 py-5 bg-opulence-900 text-white font-black rounded-2xl hover:bg-black shadow-2xl shadow-opulence-900/30 disabled:opacity-50 transition-all active:scale-95 flex items-center gap-3 text-sm tracking-widest uppercase"
                  >
                      <CheckCircle size={20} /> Complete & Save to Chart
                  </button>
              </div>
          </div>
      </div>
  );

  if (selectedForm === 'none') {
      return (
          <div className="max-w-6xl mx-auto space-y-12 animate-fade-in no-print">
              <div className="text-center">
                  <h2 className="text-5xl font-serif font-bold text-gray-900 tracking-tight italic">Clinical Intake Portal</h2>
                  <p className="text-gray-500 mt-4 max-w-2xl mx-auto text-lg">Select a specialized medical consent form or health history packet to begin your session.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {[
                      { id: 'intake', title: 'Clinical Health History', icon: User, color: 'bg-opulence-900', text: 'text-white', desc: 'Comprehensive medical screening required for all new patients.' },
                      { id: 'peel', title: 'Chemical Peel & BioRePeel', icon: FlaskConical, color: 'bg-indigo-600', text: 'text-white', desc: 'Resurfacing consent including Retinol/Accutane screening.' },
                      { id: 'aerolase', title: 'Aerolase Neo® Laser', icon: Zap, color: 'bg-accent-500', text: 'text-opulence-900', desc: '650ms Medical Laser therapy and post-care protocol.' },
                      { id: 'whitening', title: 'Teeth Whitening LED', icon: Smile, color: 'bg-yellow-500', text: 'text-white', desc: 'Professional brightening consent and sensitivity screening.' },
                  ].map((form) => (
                      <div 
                        key={form.id}
                        onClick={() => setSelectedForm(form.id as any)}
                        className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-200 hover:border-opulence-500 hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer group flex flex-col justify-between"
                      >
                          <div>
                              <div className="flex items-center justify-between mb-10">
                                  <div className={`p-5 rounded-[1.5rem] ${form.color} ${form.text} shadow-xl transition-transform group-hover:rotate-6`}>
                                      <form.icon size={32} />
                                  </div>
                                  <div className="bg-gray-50 p-3 rounded-full text-gray-400 group-hover:bg-opulence-900 group-hover:text-white transition-colors">
                                      <ChevronRight size={20} />
                                  </div>
                              </div>
                              <h3 className="text-2xl font-bold text-gray-900 mb-3">{form.title}</h3>
                              <p className="text-sm text-gray-500 leading-relaxed mb-10">{form.desc}</p>
                          </div>
                          <div className="flex items-center justify-between pt-8 border-t border-gray-50">
                               <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedForm(form.id as any);
                                    triggerPrint();
                                }}
                                className="flex items-center gap-2 text-[10px] font-black tracking-[0.2em] text-gray-400 hover:text-opulence-900 transition-colors uppercase"
                              >
                                  <Printer size={16} /> Print Packet
                              </button>
                              <span className="text-[10px] font-black uppercase text-opulence-300">Digital Portal Ready</span>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      );
  }

  // --- DETAILED FORM CONTENT ---
  if (selectedForm === 'peel') {
      return (
          <ConsentLayout title="Chemical Peel Consent" subtitle="Medical Grade Resurfacing" icon={FlaskConical} colorClass="bg-indigo-900" textClass="text-white">
              <div className="space-y-10">
                <p className="text-xl font-medium text-gray-900 italic border-l-4 border-indigo-500 pl-6">Clinical resurfacing involves the application of acids to induce controlled exfoliation. Please verify the following:</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 print:grid-cols-1">
                    {[
                        { title: 'Retin-A / Tretinoin', desc: 'I have discontinued all Retinols, AHAs, and BHAs for at least 7 days prior to today.', icon: AlertCircle },
                        { title: 'Accutane History', desc: 'I have not taken Isotretinoin (Accutane) in the last 6 months.', icon: ShieldAlert },
                        { title: 'The Peeling Process', desc: 'I understand peeling may occur for 3-7 days and I will NOT pick or pull the skin.', icon: Droplet },
                        { title: 'SPF Compliance', desc: 'I agree to wear SPF 30+ daily, as my skin will be highly sensitive to UV light.', icon: Sun }
                    ].map((item, idx) => (
                        <div key={idx} className="flex gap-6 p-8 bg-gray-50 rounded-[2rem] border border-gray-100 print:bg-white print:border-black print:p-4">
                            <div className="bg-white p-4 rounded-2xl shadow-sm text-indigo-600 print:hidden h-fit"><item.icon size={28} /></div>
                            <div>
                                <h4 className="font-bold text-gray-900 mb-2 text-lg">{item.title}</h4>
                                <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-blue-50 p-8 rounded-[2rem] border border-blue-100 no-print">
                    <p className="text-blue-800 text-sm flex items-start gap-3">
                        <Info className="mt-1 flex-shrink-0" size={20} />
                        Note for BioRePeel: This is a 35% TCA peel but is formulated to minimize visible shedding while maximizing dermal stimulation. Results vary by skin type.
                    </p>
                </div>
              </div>
          </ConsentLayout>
      );
  }

  if (selectedForm === 'whitening') {
      return (
          <ConsentLayout title="Teeth Whitening Consent" subtitle="LED Activated Brightening" icon={Smile} colorClass="bg-yellow-600" textClass="text-white">
              <div className="space-y-10">
                <p className="text-xl font-medium text-gray-900 italic border-l-4 border-yellow-500 pl-6">Professional whitening uses hydrogen peroxide gel activated by LED light. Please review clinical expectations:</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 print:grid-cols-1">
                    {[
                        { title: 'Existing Dental Work', desc: 'I understand that whitening will NOT change the color of crowns, veneers, or fillings.', icon: ShieldAlert },
                        { title: 'Transient Sensitivity', desc: 'Tooth or gum sensitivity is temporary and typically subsides within 24-48 hours.', icon: Zap },
                        { title: 'The "White Diet"', desc: 'I agree to avoid coffee, tea, red wine, and dark sauces for 24 hours post-treatment.', icon: Droplet },
                        { title: 'Clinical Results', desc: 'Average results are 4-8 shades lighter, but individual enamel porosity determines outcome.', icon: Sparkles }
                    ].map((item, idx) => (
                        <div key={idx} className="flex gap-6 p-8 bg-gray-50 rounded-[2rem] border border-gray-100 print:bg-white print:border-black print:p-4">
                            <div className="bg-white p-4 rounded-2xl shadow-sm text-yellow-600 print:hidden h-fit"><item.icon size={28} /></div>
                            <div>
                                <h4 className="font-bold text-gray-900 mb-2 text-lg">{item.title}</h4>
                                <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
              </div>
          </ConsentLayout>
      );
  }

  if (selectedForm === 'aerolase') {
      return (
          <ConsentLayout title="Aerolase Neo® Consent" subtitle="650ms Medical Laser Therapy" icon={Zap} colorClass="bg-opulence-900" textClass="text-accent-400">
              <div className="space-y-10">
                  <p className="text-xl font-medium text-gray-900 italic border-l-4 border-accent-500 pl-6">The Aerolase Neo Elite® uses high-power 1064nm technology. I acknowledge the following safety protocols:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 print:grid-cols-1">
                      {[
                        { title: 'Device Safety', desc: 'The Aerolase is safe for all skin types (Fitzpatrick I-VI) and does not require skin cooling.', icon: ShieldAlert },
                        { title: 'Number of Sessions', desc: 'Corrective results typically require a series of 6 treatments spaced 3-4 weeks apart.', icon: Sparkles },
                        { title: 'Post-Care Duty', desc: 'I will avoid direct sun exposure and use clinical-grade SPF for 7 days post-laser.', icon: Sun },
                        { title: 'Treatment Area', desc: 'I have disclosed all tattoos or permanent makeup in the treatment area to my provider.', icon: Stethoscope }
                      ].map((item, idx) => (
                          <div key={idx} className="flex gap-6 p-8 bg-gray-50 rounded-[2rem] border border-gray-100 print:bg-white print:border-black print:p-4">
                              <div className="bg-white p-4 rounded-2xl shadow-sm text-opulence-600 print:hidden h-fit"><item.icon size={28} /></div>
                              <div>
                                  <h4 className="font-bold text-gray-900 mb-2 text-lg">{item.title}</h4>
                                  <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          </ConsentLayout>
      );
  }

  // --- HEALTH HISTORY (4 STAGES) ---
  return (
    <div className="max-w-5xl mx-auto bg-white rounded-[3.5rem] shadow-2xl border border-gray-100 overflow-hidden animate-fade-in print:border-0 print:shadow-none print:max-w-none">
        <div className="bg-opulence-900 p-8 text-white flex justify-between items-center no-print">
            <div className="flex items-center gap-6">
                <button onClick={() => setSelectedForm('none')} className="p-3 hover:bg-white/10 rounded-full transition-colors border border-white/10"><ArrowLeft size={24}/></button>
                <div className="flex items-center gap-4">
                    <div className="bg-accent-500 text-opulence-900 w-12 h-12 rounded-[1.5rem] flex items-center justify-center font-black text-2xl shadow-lg">{step}</div>
                    <div>
                        <h2 className="text-xl font-bold font-serif italic">Health History Intake</h2>
                        <p className="text-[10px] text-opulence-300 uppercase tracking-widest font-black">Clinical Stage {step} of 3</p>
                    </div>
                </div>
            </div>
            <button onClick={(e) => triggerPrint(e)} className="bg-white/10 hover:bg-white/20 p-4 rounded-2xl transition-all border border-white/10"><Printer size={24}/></button>
        </div>

        <PrintHeader title="Patient Medical Intake & Health History" />
        
        <div className="p-20 print:p-0 print:mt-10">
            {/* STEP 1: DEMOGRAPHICS */}
            <div className={`${step === 1 ? 'block' : 'hidden'} print:block mb-24 animate-fade-in`}>
                <h3 className="text-3xl font-serif font-bold text-gray-900 border-b-2 border-gray-100 pb-6 flex items-center gap-4 print:text-black print:border-black">
                    <User size={32} className="text-opulence-500 no-print"/> I. Patient Demographics
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-12">
                    <div className="space-y-2">
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest print:text-black">Legal First Name</label>
                        <input type="text" className="w-full bg-gray-50 border-b-2 border-gray-200 py-4 px-6 outline-none focus:border-opulence-900 transition-colors rounded-t-2xl font-bold print:bg-white print:border-black" value={formData.firstName} onChange={e => handleChange('firstName', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest print:text-black">Legal Last Name</label>
                        <input type="text" className="w-full bg-gray-50 border-b-2 border-gray-200 py-4 px-6 outline-none focus:border-opulence-900 transition-colors rounded-t-2xl font-bold print:bg-white print:border-black" value={formData.lastName} onChange={e => handleChange('lastName', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest print:text-black">Date of Birth</label>
                        <input type="date" className="w-full bg-gray-50 border-b-2 border-gray-200 py-4 px-6 outline-none print:bg-white print:border-black font-bold" value={formData.dob} onChange={e => handleChange('dob', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest print:text-black">Phone Number</label>
                        <input type="tel" className="w-full bg-gray-50 border-b-2 border-gray-200 py-4 px-6 outline-none print:bg-white print:border-black font-bold" value={formData.phone} onChange={e => handleChange('phone', e.target.value)} />
                    </div>
                </div>
            </div>

            {/* STEP 2: MEDICAL SCREENING */}
            <div className={`${step === 2 ? 'block' : 'hidden'} print:block mb-24 animate-fade-in`}>
                <h3 className="text-3xl font-serif font-bold text-gray-900 border-b-2 border-gray-100 pb-6 flex items-center gap-4 print:text-black print:border-black">
                    <ShieldAlert size={32} className="text-red-500 no-print"/> II. Medical Screening
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 mt-12">
                    {[
                        { id: 'diabetes', label: 'Diabetes or Heart Disease' },
                        { id: 'autoimmune', label: 'Autoimmune Disorders (Lupus, etc)' },
                        { id: 'epilepsy', label: 'History of Seizures / Epilepsy' },
                        { id: 'keloids', label: 'History of Hypertrophic / Keloid Scarring' },
                        { id: 'accutane', label: 'Used Accutane (Isotretinoin) in last 6mo' },
                        { id: 'pregnant', label: 'Currently Pregnant or Breastfeeding' }
                    ].map((item) => (
                        <label key={item.id} className="flex items-center gap-5 cursor-pointer p-6 border rounded-[2rem] hover:bg-gray-50 transition-all print:border-black print:p-2">
                            <input 
                                id={item.id}
                                type="checkbox" 
                                className="w-8 h-8 text-opulence-900 border-2 border-gray-300 rounded-xl focus:ring-opulence-500"
                                checked={(formData.medicalHistory as any)[item.id]}
                                onChange={(e) => handleMedChange(item.id, e.target.checked)}
                            />
                            <span className="text-lg font-bold text-gray-700 print:text-black">{item.label}</span>
                        </label>
                    ))}
                </div>
            </div>

            {/* STEP 3: AUTHORIZATION */}
            <div className={`${step === 3 ? 'block' : 'hidden'} print:block animate-fade-in`}>
                <h3 className="text-3xl font-serif font-bold text-gray-900 border-b-2 border-gray-100 pb-6 print:text-black print:border-black">III. Authorization</h3>
                <div className="bg-gray-50 p-12 rounded-[3rem] border border-gray-200 mt-12 print:bg-white print:border-black print:rounded-none">
                    <p className="text-lg text-gray-600 mb-10 leading-relaxed print:text-black italic">I certify that the information provided is correct and that I will notify my provider of any health changes.</p>
                    <div className="no-print">
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Patient Digital Signature</label>
                        <input 
                            type="text" 
                            placeholder="Type Full Name" 
                            className="w-full border-b-4 border-gray-300 bg-transparent py-6 font-serif text-5xl italic outline-none focus:border-opulence-900" 
                            value={formData.signature} 
                            onChange={e => handleChange('signature', e.target.value)} 
                        />
                    </div>
                    <div className="hidden print:block border-b-2 border-black h-32 w-full mt-10"></div>
                    <p className="text-sm text-gray-400 mt-8 print:text-black font-black uppercase tracking-widest">
                        Patient / Guardian Signature • Dated: {new Date().toLocaleDateString()}
                    </p>
                </div>
            </div>
        </div>

        {/* Footer Actions (Only for Web) */}
        <div className="bg-gray-50 p-10 border-t border-gray-100 flex justify-between no-print">
            <button onClick={handleBack} disabled={step === 1} className="flex items-center gap-3 text-gray-500 font-black px-10 py-5 rounded-2xl hover:bg-white transition-all disabled:opacity-30 uppercase text-xs tracking-widest"><ChevronLeft size={20} /> Previous</button>
            {step < 3 ? (
                <button onClick={handleNext} className="flex items-center gap-4 bg-opulence-900 text-white font-black px-16 py-5 rounded-2xl hover:bg-black shadow-2xl transition-all active:scale-95 uppercase text-xs tracking-widest">Next Stage <ChevronRight size={20} /></button>
            ) : (
                <button onClick={() => navigate('/clients/1')} disabled={!formData.signature} className="flex items-center gap-4 bg-green-600 text-white font-black px-16 py-5 rounded-2xl hover:bg-green-700 shadow-2xl disabled:opacity-50 transition-all active:scale-95 uppercase text-xs tracking-widest"><Save size={20} /> Submit Document</button>
            )}
        </div>
    </div>
  );
};

export default IntakeForm;
