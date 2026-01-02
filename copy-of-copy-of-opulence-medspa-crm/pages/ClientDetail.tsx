
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, FileText, Calendar, DollarSign, User, Mail, Phone, 
  Activity, Camera, FileCheck, Star, Sparkles, MessageSquare, Plus, Send, X, CheckCircle, Save, Upload, Stethoscope, Zap, Gift, MapPin 
} from 'lucide-react';
import { MOCK_CLIENTS, saveSystemState } from '../constants';
import { InteractionType, ClinicalNote, ClientPhoto } from '../types';
import { analyzeClientHistory } from '../services/geminiService';

const ClientDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  // Find client reference from the mutable MOCK_CLIENTS array
  const client = MOCK_CLIENTS.find(c => c.id === id);
  
  const [activeTab, setActiveTab] = useState('overview');
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [refresh, setRefresh] = useState(0); // Force re-render helper
  
  // -- MODAL STATES --
  const [showFollowUp, setShowFollowUp] = useState(false);
  const [showSOAPModal, setShowSOAPModal] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  // -- FORM STATES --
  const [followUpMsg, setFollowUpMsg] = useState('Hi, just checking in to see how your skin is feeling after your treatment!');
  
  const [soapForm, setSoapForm] = useState({
      service: 'Laser Botox',
      subjective: '',
      objective: '',
      assessment: '',
      plan: '',
      joules: '',
      spotSize: ''
  });

  const [newPhoto, setNewPhoto] = useState({
      type: 'Before',
      area: 'Face',
      notes: ''
  });

  useEffect(() => {
    if (client && !aiAnalysis) {
      handleAnalyze();
    }
  }, [client]);

  const handleAnalyze = async () => {
    if (!client) return;
    setIsAnalyzing(true);
    const historyString = JSON.stringify({
        name: `${client.firstName} ${client.lastName}`,
        spent: client.totalSpent,
        visits: client.interactions.length,
        lastVisit: client.lastVisit,
        tags: client.tags
    });
    const result = await analyzeClientHistory(historyString);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  };

  const handleSendFollowUp = () => {
      if(client) {
          client.interactions.unshift({
              id: `fu-${Date.now()}`,
              type: InteractionType.SMS,
              date: new Date().toLocaleDateString('en-CA'),
              title: 'Quick Follow-up',
              details: `Sent: "${followUpMsg}"`,
              staffMember: 'User',
              outcome: 'Sent'
          });
          saveSystemState();
          setShowFollowUp(false);
          setRefresh(prev => prev + 1);
      }
  };

  const handleSaveSOAP = () => {
      if(client) {
          const newNote: ClinicalNote = {
              id: `note-${Date.now()}`,
              date: new Date().toLocaleDateString('en-CA'),
              provider: 'Dr. Smith', // Default or from context
              service: soapForm.service,
              subjective: soapForm.subjective,
              objective: soapForm.objective,
              assessment: soapForm.assessment,
              plan: soapForm.plan,
              laserSettings: soapForm.joules ? {
                  device: 'Aerolase Neo',
                  joules: soapForm.joules,
                  pulseWidth: '650ms',
                  spotSize: soapForm.spotSize,
                  passes: 3
              } : undefined
          };

          if (!client.clinicalNotes) client.clinicalNotes = [];
          client.clinicalNotes.unshift(newNote);
          
          // Also log interaction
          client.interactions.unshift({
              id: `chart-${Date.now()}`,
              type: InteractionType.NOTE,
              date: new Date().toLocaleDateString('en-CA'),
              title: `Clinical Note: ${soapForm.service}`,
              details: 'SOAP note added to chart.',
              staffMember: 'Dr. Smith',
              outcome: 'Charted'
          });

          saveSystemState();
          setShowSOAPModal(false);
          setSoapForm({ service: 'Laser Botox', subjective: '', objective: '', assessment: '', plan: '', joules: '', spotSize: '' });
          setRefresh(prev => prev + 1);
          setActiveTab('clinical notes'); // Switch to view
      }
  };

  const handleUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && client) {
          // In a real app, this would upload to S3/Cloud. 
          // Here we use FileReader to display it locally.
          const reader = new FileReader();
          reader.onload = (event) => {
              const url = event.target?.result as string;
              const photoEntry: ClientPhoto = {
                  id: `pho-${Date.now()}`,
                  date: new Date().toLocaleDateString('en-CA'),
                  url: url,
                  type: newPhoto.type as any,
                  area: newPhoto.area,
                  notes: newPhoto.notes
              };
              
              if (!client.photos) client.photos = [];
              client.photos.unshift(photoEntry);
              saveSystemState();
              setShowPhotoModal(false);
              setRefresh(prev => prev + 1);
          };
          reader.readAsDataURL(file);
      }
  };

  const isBirthdayComingUp = () => {
      if (!client?.dob) return false;
      const today = new Date();
      const birthDate = new Date(client.dob);
      return today.getMonth() === birthDate.getMonth();
  };

  if (!client) {
    return <div className="p-8 text-center text-gray-500">Patient not found.</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/clients')} className="p-2 hover:bg-gray-100 rounded-full text-gray-500">
            <ArrowLeft size={20} />
          </button>
          <div className="flex items-center gap-4">
            <img src={client.avatar} alt="" className="w-16 h-16 rounded-full border-2 border-white shadow-sm" />
            <div>
              <h2 className="text-2xl font-serif font-bold text-gray-900 flex items-center gap-2">
                {client.firstName} {client.lastName}
                {client.membershipTier && client.membershipTier !== 'None' && (
                    <span className="bg-opulence-100 text-opulence-800 text-xs px-2 py-0.5 rounded-full flex items-center gap-1 border border-opulence-200">
                        <Star size={10} fill="currentColor" /> {client.membershipTier}
                    </span>
                )}
                {isBirthdayComingUp() && (
                    <span className="bg-pink-100 text-pink-700 text-xs px-2 py-0.5 rounded-full flex items-center gap-1 border border-pink-200 animate-pulse">
                        <Gift size={10} /> Birthday Month
                    </span>
                )}
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mt-1">
                <span className="flex items-center gap-1"><Mail size={14} /> {client.email}</span>
                <span className="flex items-center gap-1"><Phone size={14} /> {client.phone}</span>
                {client.dob && <span className="text-xs text-gray-400">DOB: {client.dob}</span>}
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
            <button 
                onClick={() => setShowFollowUp(true)}
                className="bg-white text-gray-600 font-medium text-sm flex items-center gap-2 hover:bg-gray-50 px-3 py-1.5 rounded-lg transition-colors border border-gray-200"
            >
                <MessageSquare size={16} /> Quick Follow-Up
            </button>
            <button 
                onClick={() => navigate('/intake')}
                className="bg-opulence-50 text-opulence-700 font-medium text-sm flex items-center gap-2 hover:bg-opulence-100 px-3 py-1.5 rounded-lg transition-colors border border-opulence-100"
            >
                <FileText size={16} /> Send Forms
            </button>
             <button onClick={() => navigate('/calendar', { state: { preselectClientId: client.id } })} className="bg-opulence-600 text-white font-medium text-sm flex items-center gap-2 hover:bg-opulence-700 px-4 py-2 rounded-lg transition-colors shadow-sm">
                <Calendar size={16} /> Schedule Appointment
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Stats & AI */}
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-4">Patient Snapshot</h3>
                <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Lifetime Value</p>
                        <p className="text-lg font-bold text-gray-900">${client.totalSpent.toLocaleString()}</p>
                    </div>
                     <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Wallet Balance</p>
                        <p className="text-lg font-bold text-gray-900">${client.walletBalance || 0}</p>
                    </div>
                     <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Last Visit</p>
                        <p className="text-sm font-bold text-gray-900">{client.lastVisit}</p>
                    </div>
                     <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Next Appt</p>
                        <p className="text-sm font-bold text-opulence-600">{client.nextAppt || 'Not Booked'}</p>
                    </div>
                </div>
                
                {client.address && (
                    <div className="flex items-start gap-2 text-xs text-gray-500 border-t border-gray-100 pt-4">
                        <MapPin size={14} className="mt-0.5"/>
                        <div>
                            <p>{client.address}</p>
                            <p>{client.city}, {client.state} {client.zip}</p>
                        </div>
                    </div>
                )}
                
                <div className="mt-4 bg-gradient-to-br from-opulence-50 to-white border border-opulence-100 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Sparkles size={16} className="text-opulence-500" />
                        <h4 className="font-bold text-opulence-900 text-sm">AI Opportunities</h4>
                    </div>
                    {isAnalyzing ? (
                        <p className="text-xs text-gray-500 italic">Analyzing history...</p>
                    ) : (
                         <p className="text-xs text-gray-700 leading-relaxed">
                            {aiAnalysis || "No specific insights available."}
                         </p>
                    )}
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-4">Tags & Segments</h3>
                <div className="flex flex-wrap gap-2">
                    {client.tags.map(tag => (
                        <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-medium">
                            {tag}
                        </span>
                    ))}
                    <button className="px-2 py-1 border border-dashed border-gray-300 text-gray-400 rounded text-xs hover:border-gray-400 hover:text-gray-500">
                        + Add Tag
                    </button>
                </div>
            </div>
        </div>

        {/* Right Column: Detailed Tabs */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col min-h-[500px]">
            <div className="flex border-b border-gray-200 overflow-x-auto">
                {['Overview', 'Clinical Notes', 'Photos', 'History'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab.toLowerCase())}
                        className={`px-6 py-4 text-sm font-medium transition-colors whitespace-nowrap ${
                            activeTab === tab.toLowerCase() 
                            ? 'text-opulence-600 border-b-2 border-opulence-600 bg-opulence-50/50' 
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto">
                {/* OVERVIEW TAB */}
                {activeTab === 'overview' && (
                    <div className="space-y-6">
                         <div>
                            <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <Activity size={18} className="text-gray-400" /> Recent Activity
                            </h4>
                            <div className="space-y-4">
                                {client.interactions.slice(0, 5).map(interaction => (
                                    <div key={interaction.id} className="flex gap-4 p-4 rounded-lg border border-gray-100 hover:border-opulence-200 transition-colors">
                                        <div className={`mt-1 p-2 rounded-full ${
                                            interaction.type === InteractionType.APPOINTMENT ? 'bg-purple-100 text-purple-600' :
                                            interaction.type === InteractionType.PURCHASE ? 'bg-green-100 text-green-600' :
                                            interaction.type === InteractionType.EMAIL ? 'bg-blue-100 text-blue-600' :
                                            interaction.type === InteractionType.SMS ? 'bg-orange-100 text-orange-600' :
                                            interaction.type === InteractionType.NOTE ? 'bg-teal-100 text-teal-600' :
                                            'bg-gray-100 text-gray-500'
                                        }`}>
                                            {interaction.type === InteractionType.APPOINTMENT ? <Calendar size={16}/> :
                                             interaction.type === InteractionType.PURCHASE ? <DollarSign size={16}/> :
                                             interaction.type === InteractionType.NOTE ? <Stethoscope size={16}/> :
                                             <MessageSquare size={16}/>}
                                        </div>
                                        <div>
                                            <div className="flex justify-between items-start w-full">
                                                <h5 className="font-bold text-gray-900 text-sm">{interaction.title}</h5>
                                                <span className="text-xs text-gray-400">{interaction.date}</span>
                                            </div>
                                            <p className="text-sm text-gray-600 mt-1">{interaction.details}</p>
                                            <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                                                <User size={12}/> {interaction.staffMember}
                                                {interaction.amount && <span className="font-bold text-gray-900">• ${interaction.amount}</span>}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* PHOTOS TAB */}
                {activeTab === 'photos' && (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                             <h4 className="font-bold text-gray-900">Before & After Gallery</h4>
                             <button onClick={() => setShowPhotoModal(true)} className="text-sm text-opulence-600 font-medium flex items-center gap-1 hover:text-opulence-700">
                                 <Plus size={16} /> Upload New
                             </button>
                        </div>
                        {client.photos && client.photos.length > 0 ? (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                {client.photos.map(photo => (
                                    <div key={photo.id} className="group relative rounded-lg overflow-hidden border border-gray-200 aspect-square">
                                        <img src={photo.url} alt={photo.type} className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                                            <div className="flex justify-between items-end">
                                                <div>
                                                    <p className="text-white font-bold text-sm">{photo.type}</p>
                                                    <p className="text-white/80 text-xs">{photo.date}</p>
                                                </div>
                                                <span className="text-[10px] bg-white/20 text-white px-2 py-1 rounded backdrop-blur-sm">{photo.area}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                <Camera className="mx-auto text-gray-300 w-12 h-12 mb-2" />
                                <p className="text-gray-500 mb-4">No photos uploaded yet.</p>
                                <button onClick={() => setShowPhotoModal(true)} className="text-sm bg-white border border-gray-300 px-4 py-2 rounded-lg font-medium hover:bg-gray-50">
                                    Upload First Photo
                                </button>
                            </div>
                        )}
                    </div>
                )}
                
                {/* CLINICAL NOTES TAB */}
                {activeTab === 'clinical notes' && (
                    <div>
                        <div className="flex justify-between items-center mb-6">
                             <h4 className="font-bold text-gray-900">Medical Charts (SOAP)</h4>
                             <button onClick={() => setShowSOAPModal(true)} className="bg-opulence-600 text-white text-sm font-medium px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-opulence-700 shadow-sm">
                                 <Plus size={16} /> New Clinical Note
                             </button>
                        </div>
                        {client.clinicalNotes && client.clinicalNotes.length > 0 ? (
                            <div className="space-y-4">
                                {client.clinicalNotes.map(note => (
                                    <div key={note.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                                        <div className="flex justify-between items-start border-b border-gray-100 pb-3 mb-3">
                                            <div>
                                                <h5 className="font-bold text-gray-900">{note.service}</h5>
                                                <span className="text-xs text-gray-500">Provider: {note.provider}</span>
                                            </div>
                                            <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded text-gray-600">{note.date}</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <span className="block text-xs font-bold text-gray-400 uppercase">Subjective</span>
                                                <p className="text-gray-700">{note.subjective}</p>
                                            </div>
                                            <div>
                                                <span className="block text-xs font-bold text-gray-400 uppercase">Objective</span>
                                                <p className="text-gray-700">{note.objective}</p>
                                            </div>
                                            <div>
                                                <span className="block text-xs font-bold text-gray-400 uppercase">Assessment</span>
                                                <p className="text-gray-700">{note.assessment}</p>
                                            </div>
                                            <div>
                                                <span className="block text-xs font-bold text-gray-400 uppercase">Plan</span>
                                                <p className="text-gray-700">{note.plan}</p>
                                            </div>
                                        </div>
                                        {note.laserSettings && (
                                            <div className="mt-4 pt-3 border-t border-gray-50 bg-yellow-50/50 -mx-4 -mb-4 p-4 rounded-b-lg">
                                                <p className="text-xs font-bold text-yellow-800 uppercase mb-2 flex items-center gap-1"><Zap size={12}/> Laser Settings</p>
                                                <div className="flex gap-4 text-xs text-gray-700">
                                                    <span><strong>Joules:</strong> {note.laserSettings.joules}</span>
                                                    <span><strong>Spot:</strong> {note.laserSettings.spotSize}</span>
                                                    <span><strong>Pulse:</strong> {note.laserSettings.pulseWidth}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                                <FileCheck className="mx-auto text-gray-300 w-12 h-12 mb-2" />
                                <p className="text-gray-500">No charts on file.</p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'history' && (
                     <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                        <FileCheck className="mx-auto text-gray-300 w-12 h-12 mb-2" />
                        <p className="text-gray-500">View complete transaction history in Reports.</p>
                    </div>
                )}
            </div>
        </div>
      </div>

      {/* --- MODALS --- */}

      {/* SOAP Note Modal */}
      {showSOAPModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden animate-fade-in max-h-[90vh] flex flex-col">
                  <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                      <h3 className="font-bold text-gray-900 flex items-center gap-2"><Stethoscope size={18} className="text-opulence-600"/> New Clinical Note</h3>
                      <button onClick={() => setShowSOAPModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
                  </div>
                  <div className="p-6 overflow-y-auto space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs font-bold text-gray-500 mb-1">Service Performed</label>
                              <select className="w-full border rounded p-2 text-sm" value={soapForm.service} onChange={e => setSoapForm({...soapForm, service: e.target.value})}>
                                  <option>Laser Botox</option>
                                  <option>Aerolase Hair Removal</option>
                                  <option>VI Peel</option>
                                  <option>Facial</option>
                              </select>
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-gray-500 mb-1">Date</label>
                              <input type="date" disabled value={new Date().toLocaleDateString('en-CA')} className="w-full border rounded p-2 text-sm bg-gray-50" />
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs font-bold text-gray-500 mb-1">Subjective (Patient Report)</label>
                              <textarea className="w-full border rounded p-2 text-sm h-20" placeholder="Patient concerns..." value={soapForm.subjective} onChange={e => setSoapForm({...soapForm, subjective: e.target.value})}></textarea>
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-gray-500 mb-1">Objective (Observations)</label>
                              <textarea className="w-full border rounded p-2 text-sm h-20" placeholder="Skin analysis..." value={soapForm.objective} onChange={e => setSoapForm({...soapForm, objective: e.target.value})}></textarea>
                          </div>
                      </div>

                      <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100">
                          <h4 className="text-xs font-bold text-yellow-800 uppercase mb-2">Laser Settings (If Applicable)</h4>
                          <div className="grid grid-cols-2 gap-4">
                              <div>
                                  <label className="block text-xs text-gray-600 mb-1">Fluence (Joules)</label>
                                  <input type="text" className="w-full border rounded p-1.5 text-sm bg-white" placeholder="e.g. 14J" value={soapForm.joules} onChange={e => setSoapForm({...soapForm, joules: e.target.value})} />
                              </div>
                              <div>
                                  <label className="block text-xs text-gray-600 mb-1">Spot Size</label>
                                  <select className="w-full border rounded p-1.5 text-sm bg-white" value={soapForm.spotSize} onChange={e => setSoapForm({...soapForm, spotSize: e.target.value})}>
                                      <option value="">Select...</option>
                                      <option value="2mm">2mm (Lens)</option>
                                      <option value="6mm">6mm (Lens)</option>
                                      <option value="Collimated">Collimated</option>
                                  </select>
                              </div>
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs font-bold text-gray-500 mb-1">Assessment</label>
                              <textarea className="w-full border rounded p-2 text-sm h-20" placeholder="Results..." value={soapForm.assessment} onChange={e => setSoapForm({...soapForm, assessment: e.target.value})}></textarea>
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-gray-500 mb-1">Plan</label>
                              <textarea className="w-full border rounded p-2 text-sm h-20" placeholder="Next steps..." value={soapForm.plan} onChange={e => setSoapForm({...soapForm, plan: e.target.value})}></textarea>
                          </div>
                      </div>
                  </div>
                  <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
                      <button onClick={() => setShowSOAPModal(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded-lg">Cancel</button>
                      <button onClick={handleSaveSOAP} className="px-6 py-2 bg-opulence-600 text-white text-sm font-bold rounded-lg hover:bg-opulence-700 shadow-sm flex items-center gap-2">
                          <Save size={16} /> Sign & Save Chart
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Photo Upload Modal */}
      {showPhotoModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden animate-scale-in">
                  <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                      <h3 className="font-bold text-gray-900 flex items-center gap-2"><Camera size={18}/> Upload Photo</h3>
                      <button onClick={() => setShowPhotoModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Photo Type</label>
                          <select className="w-full border rounded p-2 text-sm" value={newPhoto.type} onChange={e => setNewPhoto({...newPhoto, type: e.target.value})}>
                              <option>Before</option>
                              <option>After</option>
                              <option>Progress</option>
                          </select>
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Area</label>
                          <input type="text" className="w-full border rounded p-2 text-sm" placeholder="e.g. Face Left Side" value={newPhoto.area} onChange={e => setNewPhoto({...newPhoto, area: e.target.value})} />
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1">Notes</label>
                          <input type="text" className="w-full border rounded p-2 text-sm" placeholder="e.g. Redness reduced" value={newPhoto.notes} onChange={e => setNewPhoto({...newPhoto, notes: e.target.value})} />
                      </div>
                      
                      <div className="mt-4">
                          <label className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 hover:border-opulence-400 transition-colors">
                              <Upload className="text-gray-400 w-8 h-8 mb-2" />
                              <span className="text-xs text-gray-500 font-medium">Click to Select File</span>
                              <input type="file" accept="image/*" className="hidden" onChange={handleUploadPhoto} />
                          </label>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Quick Follow Up Modal */}
      {showFollowUp && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in">
                  <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                      <h3 className="font-bold text-gray-900 flex items-center gap-2"><MessageSquare size={18}/> Quick Follow-Up</h3>
                      <button onClick={() => setShowFollowUp(false)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <p className="text-sm text-gray-500 mb-2">Select a template or type your message:</p>
                      <div className="flex gap-2 mb-2 overflow-x-auto">
                          <button onClick={() => setFollowUpMsg("Hi! Checking in post-treatment. How is your skin feeling today?")} className="text-xs bg-gray-100 px-3 py-1.5 rounded-full hover:bg-gray-200 whitespace-nowrap">Post-Tx Check</button>
                          <button onClick={() => setFollowUpMsg("It was great seeing you! Please leave us a review here: [Link]")} className="text-xs bg-gray-100 px-3 py-1.5 rounded-full hover:bg-gray-200 whitespace-nowrap">Review Request</button>
                          <button onClick={() => setFollowUpMsg("Don't forget your post-care instructions: Avoid sun & keep hydrated!")} className="text-xs bg-gray-100 px-3 py-1.5 rounded-full hover:bg-gray-200 whitespace-nowrap">Care Reminder</button>
                      </div>
                      <textarea 
                        className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-opulence-500 outline-none h-32 resize-none"
                        value={followUpMsg}
                        onChange={(e) => setFollowUpMsg(e.target.value)}
                      ></textarea>
                      <button onClick={handleSendFollowUp} className="w-full bg-opulence-600 text-white font-bold py-3 rounded-lg hover:bg-opulence-700 flex items-center justify-center gap-2 shadow-sm">
                          <Send size={18} /> Send Message
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default ClientDetail;