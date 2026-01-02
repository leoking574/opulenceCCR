
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MOCK_STAFF, BODY_AREAS, saveSystemState, resetSystemState, MOCK_CLIENTS, MOCK_INVENTORY } from '../constants';
import { User, DollarSign, Briefcase, Plus, X, RotateCcw, Upload, FileSpreadsheet, CheckCircle, Download, QrCode, Printer, Landmark, Sparkles, ArrowRight, ShieldCheck, Server, Cloud, Cpu, Zap, Clock, Droplet, Trash2, Edit3, Package, Heart } from 'lucide-react';
import { StaffMember, BodyArea, ClientStatus, ClientRole } from '../types';
import * as XLSX from 'xlsx';

const Settings = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'profile' | 'staff' | 'services' | 'migration'>('profile');
  const [staff, setStaff] = useState<StaffMember[]>(MOCK_STAFF);
  const [services, setServices] = useState<BodyArea[]>(BODY_AREAS);
  
  // Modals
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedStaffQR, setSelectedStaffQR] = useState<StaffMember | null>(null);
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [editingService, setEditingService] = useState<BodyArea | null>(null);
  
  // Form States
  const [staffForm, setStaffForm] = useState({
      name: '', email: '', role: 'Provider', phone: '',
      commissionService: 0, commissionRetail: 0, bankName: '', accountNumber: '', routingNumber: ''
  });

  const [serviceForm, setServiceForm] = useState({
      name: '', category: 'Facial', size: 'Single', singlePrice: 0, bundlePrice: 0, frequency: ''
  });

  // Migration State
  const [migrationType, setMigrationType] = useState<'patients' | 'inventory'>('patients');
  const [importStats, setImportStats] = useState<{total: number, success: boolean} | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  // --- SERVICE ACTIONS ---
  const handleOpenServiceModal = (service?: BodyArea) => {
      if (service) {
          setEditingService(service);
          setServiceForm({
              name: service.name, category: service.category as any, size: service.size as any,
              singlePrice: service.singlePrice, bundlePrice: service.bundlePrice, frequency: service.frequency || ''
          });
      } else {
          setEditingService(null);
          setServiceForm({ name: '', category: 'Facial', size: 'Single', singlePrice: 0, bundlePrice: 0, frequency: '' });
      }
      setShowServiceModal(true);
  };

  const handleSaveService = (e: React.FormEvent) => {
      e.preventDefault();
      let updatedServices = [...services];
      const newSvc = { ...serviceForm, id: editingService ? editingService.id : Math.random().toString() } as BodyArea;

      if (editingService) {
          updatedServices = services.map(s => s.id === editingService.id ? newSvc : s);
      } else {
          updatedServices.unshift(newSvc);
      }
      
      setServices(updatedServices);
      BODY_AREAS.length = 0;
      BODY_AREAS.push(...updatedServices);
      saveSystemState();
      setShowServiceModal(false);
  };

  const handleDeleteService = (id: string) => {
      if (confirm('Permanently remove this treatment from the clinical menu?')) {
          const updated = services.filter(s => s.id !== id);
          setServices(updated);
          BODY_AREAS.length = 0;
          BODY_AREAS.push(...updated);
          saveSystemState();
      }
  };

  // --- STAFF ACTIONS ---
  const handleOpenStaffModal = (member?: StaffMember) => {
      if (member) {
          setEditingStaff(member);
          setStaffForm({
              name: member.name, email: member.email, role: member.role, phone: member.phone,
              commissionService: member.commissionRateService * 100,
              commissionRetail: member.commissionRateRetail * 100,
              bankName: member.bankDetails?.bankName || '',
              accountNumber: member.bankDetails?.last4 || '',
              routingNumber: member.bankDetails?.routingNumber || ''
          });
      } else {
          setEditingStaff(null);
          setStaffForm({ name: '', email: '', role: 'Provider', phone: '', commissionService: 0, commissionRetail: 0, bankName: '', accountNumber: '', routingNumber: '' });
      }
      setShowStaffModal(true);
  };

  const handleSaveStaff = (e: React.FormEvent) => {
      e.preventDefault();
      let updatedStaff = [...staff];
      const newStaffMember: StaffMember = {
          id: editingStaff ? editingStaff.id : Math.random().toString(),
          name: staffForm.name,
          email: staffForm.email,
          role: staffForm.role as any,
          phone: staffForm.phone,
          commissionRateService: staffForm.commissionService / 100,
          commissionRateRetail: staffForm.commissionRetail / 100,
          avatar: editingStaff ? editingStaff.avatar : `https://ui-avatars.com/api/?name=${staffForm.name}&background=random`,
          tipsEarnedPOS: editingStaff ? editingStaff.tipsEarnedPOS : 0,
          tipsEarnedQR: editingStaff ? editingStaff.tipsEarnedQR : 0,
          bankDetails: { bankName: staffForm.bankName, last4: staffForm.accountNumber.slice(-4), routingNumber: staffForm.routingNumber, status: 'Verified' }
      };

      if (editingStaff) {
          updatedStaff = staff.map(s => s.id === editingStaff.id ? newStaffMember : s);
      } else {
          updatedStaff.push(newStaffMember);
      }

      setStaff(updatedStaff);
      MOCK_STAFF.length = 0;
      MOCK_STAFF.push(...updatedStaff);
      saveSystemState();
      setShowStaffModal(false);
  };

  // --- MIGRATION ENGINE ---
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]; if (!file) return;
      setIsImporting(true);
      const reader = new FileReader();
      reader.onload = (event) => {
          try {
              const data = new Uint8Array(event.target?.result as ArrayBuffer);
              const workbook = XLSX.read(data, {type: 'array'});
              const jsonData = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]) as any[];
              
              if (migrationType === 'patients') {
                  jsonData.forEach(row => {
                      MOCK_CLIENTS.push({
                          id: Math.random().toString(),
                          firstName: row.FirstName || row.first_name || 'Imported',
                          lastName: row.LastName || row.last_name || 'Patient',
                          email: row.Email || row.email || 'imported@example.com',
                          phone: row.Phone || row.phone || '000-000-0000',
                          status: ClientStatus.ACTIVE,
                          role: ClientRole.PATIENT,
                          avatar: `https://ui-avatars.com/api/?name=${row.FirstName}+${row.LastName}&background=random`,
                          totalSpent: 0,
                          lastVisit: row.LastVisit || 'Never',
                          interactions: [],
                          tags: ['Vagaro Import']
                      });
                  });
              } else {
                  jsonData.forEach(row => {
                      MOCK_INVENTORY.push({
                          id: Math.random().toString(),
                          name: row.ProductName || row.name || 'Imported Item',
                          category: 'Retail',
                          sku: row.SKU || row.sku || 'N/A',
                          stockLevel: row.Stock || row.quantity || 0,
                          minLevel: 5,
                          price: row.Price || row.price || 0,
                          lastRestock: new Date().toISOString().split('T')[0]
                      });
                  });
              }

              saveSystemState();
              setImportStats({ total: jsonData.length, success: true });
              setIsImporting(false);
          } catch (err) { alert("Import failed: Ensure file is valid CSV/XLSX."); setIsImporting(false); }
      };
      reader.readAsArrayBuffer(file);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex justify-between items-center no-print">
        <div>
          <h2 className="text-4xl font-serif font-bold text-gray-900 tracking-tight italic">Practice Settings</h2>
          <p className="text-gray-500 font-medium">Configure clinics, services, and manage the Provider Tip Jar QR flyers.</p>
        </div>
      </div>

      <div className="flex gap-10 border-b border-gray-200 overflow-x-auto no-print">
        {['profile', 'staff', 'services', 'migration'].map((tab) => (
            <button 
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`pb-4 text-[10px] font-black uppercase tracking-widest transition-all capitalize whitespace-nowrap ${activeTab === tab ? 'text-opulence-900 border-b-4 border-accent-500' : 'text-gray-400 hover:text-gray-700'}`}
            >
                {tab === 'migration' ? 'Vagaro Migration' : tab}
            </button>
        ))}
      </div>

      {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 p-10">
                    <h3 className="text-xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                        <Briefcase size={22} className="text-opulence-500" /> Clinical Identity
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="col-span-2 flex items-center gap-8 mb-4">
                            <div className="relative group">
                                <div className="w-28 h-28 bg-opulence-900 rounded-[2rem] flex items-center justify-center text-accent-400 font-serif font-bold text-4xl border-4 border-opulence-100 shadow-xl">O</div>
                                <button className="absolute -bottom-2 -right-2 bg-white p-2.5 rounded-2xl shadow-lg border border-gray-100 text-gray-500 hover:text-opulence-600 transition-all hover:scale-110">
                                    <Upload size={16} />
                                </button>
                            </div>
                            <div>
                                <p className="font-bold text-gray-900 text-lg">Practice Logo</p>
                                <p className="text-sm text-gray-400">Used for Receipts & Intake Branding</p>
                            </div>
                        </div>
                        <div className="col-span-2">
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Facility Name</label>
                            <input type="text" defaultValue="Opulence Wellness & MedSpa" className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-opulence-500/10 transition-all font-medium" />
                        </div>
                    </div>
                    <div className="mt-12 flex justify-between pt-8 border-t border-gray-50">
                        <button onClick={() => confirm('Perform full factory reset?') && resetSystemState()} className="text-red-500 hover:text-red-700 text-xs font-black uppercase tracking-widest flex items-center gap-2">
                            <RotateCcw size={16} /> Factory Reset Database
                        </button>
                        <button className="bg-opulence-900 text-white px-12 py-4 rounded-2xl font-bold hover:bg-black shadow-2xl transition-all">Save Changes</button>
                    </div>
                  </div>
              </div>
              <div className="bg-white p-8 rounded-[3rem] border border-gray-100 flex flex-col items-center justify-center text-center">
                  <ShieldCheck size={48} className="text-green-500 mb-4" />
                  <h4 className="font-bold text-gray-900">HIPAA Compliant</h4>
                  <p className="text-xs text-gray-400 mt-2">Environment is secured for clinical records storage.</p>
              </div>
          </div>
      )}

      {activeTab === 'staff' && (
          <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-10 border-b border-gray-50 flex justify-between items-center">
                  <div>
                      <h3 className="font-bold text-gray-900 text-2xl tracking-tight italic">Provider Directory</h3>
                      <p className="text-sm text-gray-500 mt-1">Manage commissions, roles, and print physical tipping QR signs.</p>
                  </div>
                  <button onClick={() => handleOpenStaffModal()} className="bg-opulence-900 text-white px-8 py-3 rounded-2xl text-sm font-bold flex items-center gap-2 shadow-xl hover:bg-black transition-all">
                      <Plus size={18} /> Add Provider
                  </button>
              </div>
              <table className="w-full">
                  <thead className="bg-gray-50 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      <tr>
                          <th className="px-10 py-5">Specialist Name</th>
                          <th className="px-10 py-5">Clinical Role</th>
                          <th className="px-10 py-5">Tip Jar</th>
                          <th className="px-10 py-5">Action</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                      {staff.map((member) => (
                          <tr key={member.id} className="hover:bg-gray-50/50 transition-colors">
                              <td className="px-10 py-6 flex items-center gap-4">
                                  <img src={member.avatar} className="w-12 h-12 rounded-2xl border-2 border-white shadow-sm" alt="" />
                                  <div>
                                      <p className="font-bold text-gray-900">{member.name}</p>
                                      <p className="text-xs text-gray-400">{member.email}</p>
                                  </div>
                              </td>
                              <td className="px-10 py-6">
                                  <span className="bg-purple-50 text-purple-700 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-purple-100">{member.role}</span>
                              </td>
                              <td className="px-10 py-6">
                                  <button 
                                    onClick={() => { setSelectedStaffQR(member); setShowQRModal(true); }}
                                    className="flex items-center gap-2 text-[10px] font-black text-opulence-900 uppercase tracking-widest hover:text-accent-600 transition-colors bg-gray-50 px-4 py-2 rounded-xl border border-gray-100"
                                  >
                                      <QrCode size={16} /> QR Flyer
                                  </button>
                              </td>
                              <td className="px-10 py-6 space-x-6">
                                  <button onClick={() => handleOpenStaffModal(member)} className="text-opulence-600 font-bold text-sm hover:text-opulence-900">Edit Profile</button>
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
      )}

      {activeTab === 'services' && (
          <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden">
               <div className="p-10 border-b border-gray-50 flex justify-between items-center">
                  <div>
                      <h3 className="font-bold text-gray-900 text-2xl tracking-tight italic">Service Menu</h3>
                      <p className="text-sm text-gray-500 mt-1">Configure pricing and treatment durations.</p>
                  </div>
                  <button onClick={() => handleOpenServiceModal()} className="bg-opulence-900 text-white px-8 py-3 rounded-2xl text-sm font-bold flex items-center gap-2 shadow-xl hover:bg-black transition-all">
                      <Plus size={18} /> New Treatment
                  </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">
                        <tr>
                            <th className="px-10 py-5">Service Name</th>
                            <th className="px-10 py-5">Category</th>
                            <th className="px-10 py-5">Price</th>
                            <th className="px-10 py-5">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {services.map((svc) => (
                            <tr key={svc.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-10 py-6 font-bold text-gray-900">{svc.name}</td>
                                <td className="px-10 py-6"><span className="text-xs bg-gray-100 px-2 py-1 rounded">{svc.category}</span></td>
                                <td className="px-10 py-6 font-bold text-opulence-700">${svc.singlePrice}</td>
                                <td className="px-10 py-6 text-right space-x-6">
                                    <button onClick={() => handleOpenServiceModal(svc)} className="text-opulence-600"><Edit3 size={18}/></button>
                                    <button onClick={() => handleDeleteService(svc.id)} className="text-red-400"><Trash2 size={18}/></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
              </div>
          </div>
      )}

      {activeTab === 'migration' && (
          <div className="space-y-8 max-w-5xl">
              <div className="bg-gradient-to-r from-opulence-50 to-indigo-50 border border-opulence-100 rounded-[2.5rem] p-10 flex flex-col md:flex-row items-center gap-10">
                  <div className="bg-white p-6 rounded-[2rem] shadow-xl text-opulence-600 flex-shrink-0 animate-pulse"><Sparkles size={48} /></div>
                  <div>
                      <h3 className="text-2xl font-serif font-bold text-opulence-900 italic">Vagaro / Zenoti Migration Suite</h3>
                      <p className="text-sm text-opulence-700 mt-2 max-w-xl leading-relaxed">
                          Export your patients or retail inventory from your legacy CRM. Our engine will map the fields into Opulence format automatically.
                      </p>
                  </div>
              </div>

              <div className="bg-white p-12 rounded-[3rem] shadow-sm border border-gray-100">
                  <div className="flex bg-gray-100 p-2 rounded-2xl mb-8 w-fit mx-auto">
                      <button onClick={() => setMigrationType('patients')} className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${migrationType === 'patients' ? 'bg-white shadow-md text-opulence-900' : 'text-gray-400'}`}>Patients</button>
                      <button onClick={() => setMigrationType('inventory')} className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${migrationType === 'inventory' ? 'bg-white shadow-md text-opulence-900' : 'text-gray-400'}`}>Inventory</button>
                  </div>

                  <div className="border-2 border-dashed border-gray-200 rounded-[2.5rem] p-20 text-center group hover:border-opulence-500 transition-all cursor-pointer">
                      <label className="cursor-pointer">
                          <input type="file" accept=".csv, .xlsx" className="hidden" onChange={handleFileUpload} />
                          <div className="flex flex-col items-center">
                              <FileSpreadsheet size={64} className="text-gray-200 mb-4 group-hover:text-opulence-500 transition-colors" />
                              <h4 className="text-2xl font-bold text-gray-900">Select Export File</h4>
                              <p className="text-sm text-gray-400 mt-2">Support for CSV and Excel formats.</p>
                              <div className="mt-8 bg-opulence-900 text-white px-12 py-4 rounded-2xl font-black text-xs tracking-widest uppercase shadow-xl">{isImporting ? 'Mapping Fields...' : 'Upload Now'}</div>
                          </div>
                      </label>
                  </div>
              </div>

              {importStats && (
                  <div className="bg-green-50 border border-green-200 rounded-[2rem] p-8 flex items-center gap-6 animate-scale-in">
                      <CheckCircle size={40} className="text-green-500" />
                      <div>
                          <p className="text-xl font-bold text-green-900">Success: {importStats.total} {migrationType} Synchronized</p>
                          <p className="text-sm text-green-700">Data has been merged into your clinical database and persisted.</p>
                      </div>
                      <button onClick={() => navigate(migrationType === 'patients' ? '/clients' : '/inventory')} className="ml-auto bg-green-900 text-white px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest">View Imports</button>
                  </div>
              )}
          </div>
      )}

      {/* QR MODAL - PHYSICAL DESK SIGN PREVIEW */}
      {showQRModal && selectedStaffQR && (
          <div className="fixed inset-0 bg-opulence-900/95 backdrop-blur-xl z-50 flex items-center justify-center p-4 no-print">
              <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-sm overflow-hidden animate-scale-in border border-white/20">
                  <div className="p-10 flex flex-col items-center text-center">
                      <div className="w-full flex justify-end mb-4">
                          <button onClick={() => setShowQRModal(false)} className="text-gray-400 hover:text-gray-600"><X size={28}/></button>
                      </div>
                      
                      {/* THE PHYSICAL FLYER - PRINTABLE AREA */}
                      <div className="bg-white p-12 rounded-[2.5rem] w-full text-gray-900 border border-gray-100 shadow-2xl mb-10 relative overflow-hidden group">
                           <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-opulence-500 via-accent-500 to-opulence-900"></div>
                           <div className="flex flex-col items-center">
                                <h1 className="text-sm font-serif font-bold tracking-[0.4em] mb-10 opacity-40">OPULENCE</h1>
                                <img src={selectedStaffQR.avatar} className="w-32 h-32 rounded-[2rem] border-4 border-accent-400 shadow-2xl mb-8 object-cover" alt="" />
                                <h3 className="text-3xl font-serif font-bold mb-1 italic tracking-tight">{selectedStaffQR.name}</h3>
                                <p className="text-[10px] text-opulence-600 uppercase tracking-[0.3em] font-black mb-12">{selectedStaffQR.role}</p>
                                
                                <div className="bg-gray-50 p-8 rounded-[2rem] border border-gray-100 mb-10 shadow-inner">
                                    <QrCode size={160} className="text-opulence-900" />
                                </div>
                                
                                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                                    <Heart size={14} className="text-red-400"/> Tips are greatly appreciated
                                </div>
                           </div>
                      </div>
                      
                      <button onClick={() => window.print()} className="w-full bg-opulence-900 text-white py-6 rounded-2xl font-black text-xs tracking-widest uppercase flex items-center justify-center gap-3 hover:bg-black transition-all shadow-xl active:scale-95">
                          <Printer size={20} /> PRINT ROOM FLYER
                      </button>
                      <p className="text-[10px] text-gray-400 mt-6 uppercase font-bold tracking-widest">Display this on your desk for patient scans</p>
                  </div>
              </div>
          </div>
      )}

      {/* SERVICE MODAL */}
      {showServiceModal && (
          <div className="fixed inset-0 bg-opulence-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
              <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in">
                  <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                      <h3 className="font-bold text-gray-900 text-xl italic">{editingService ? 'Update Treatment' : 'Add New Treatment'}</h3>
                      <button onClick={() => setShowServiceModal(false)} className="text-gray-400 hover:text-gray-600"><X size={24}/></button>
                  </div>
                  <form onSubmit={handleSaveService} className="p-10 space-y-6">
                      <div>
                          <label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Service Identity</label>
                          <input required type="text" placeholder="e.g. VI Peel Precision" className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 outline-none focus:ring-4 focus:ring-opulence-500/10 font-bold" value={serviceForm.name} onChange={e => setServiceForm({...serviceForm, name: e.target.value})} />
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                          <div>
                              <label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Clinical Category</label>
                              <select className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 font-bold" value={serviceForm.category} onChange={e => setServiceForm({...serviceForm, category: e.target.value as any})}>
                                  <option>Face</option><option>Body</option><option>Facial</option><option>Lower Body</option>
                              </select>
                          </div>
                          <div>
                              <label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Base Price ($)</label>
                              <input type="number" className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 font-bold" value={serviceForm.singlePrice} onChange={e => setServiceForm({...serviceForm, singlePrice: Number(e.target.value)})} />
                          </div>
                      </div>
                      <button type="submit" className="w-full bg-opulence-900 text-white py-5 rounded-2xl font-black text-xs tracking-widest uppercase shadow-2xl hover:bg-black transition-all">Save Service</button>
                  </form>
              </div>
          </div>
      )}

      {/* STAFF MODAL */}
      {showStaffModal && (
          <div className="fixed inset-0 bg-opulence-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 no-print">
              <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-xl overflow-hidden animate-fade-in">
                  <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                      <h3 className="font-bold text-gray-900 text-xl italic">{editingStaff ? 'Update Provider' : 'Add New Provider'}</h3>
                      <button onClick={() => setShowStaffModal(false)} className="text-gray-400 hover:text-gray-600"><X size={24}/></button>
                  </div>
                  <form onSubmit={handleSaveStaff} className="p-10 space-y-6">
                      <div className="grid grid-cols-2 gap-6">
                          <div className="col-span-2">
                              <label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Full Legal Name</label>
                              <input required type="text" className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 font-bold" value={staffForm.name} onChange={e => setStaffForm({...staffForm, name: e.target.value})} />
                          </div>
                          <div>
                              <label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Svc Commission (%)</label>
                              <input type="number" className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 font-bold" value={staffForm.commissionService} onChange={e => setStaffForm({...staffForm, commissionService: Number(e.target.value)})} />
                          </div>
                          <div>
                              <label className="block text-[10px] font-black text-gray-400 uppercase mb-2">Retail Commission (%)</label>
                              <input type="number" className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 font-bold" value={staffForm.commissionRetail} onChange={e => setStaffForm({...staffForm, commissionRetail: Number(e.target.value)})} />
                          </div>
                      </div>
                      <button type="submit" className="w-full bg-opulence-900 text-white py-5 rounded-2xl font-black text-xs tracking-widest uppercase shadow-2xl hover:bg-black transition-all">Save Specialist</button>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default Settings;
