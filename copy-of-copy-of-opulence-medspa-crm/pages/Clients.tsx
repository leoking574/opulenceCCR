
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Filter, Plus, ChevronRight, Star, Users, UserPlus, Crown, Zap, X, Save, AlertCircle, Target, Sparkles, Mail } from 'lucide-react';
import { MOCK_CLIENTS, SEGMENTS, saveSystemState } from '../constants';
import { ClientStatus, ClientRole } from '../types';

const Clients = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'all' | 'segments'>('all');
  const [roleFilter, setRoleFilter] = useState<ClientRole | 'All' | 'Missing Info'>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  
  const [clients, setClients] = useState(MOCK_CLIENTS);
  const [newClient, setNewClient] = useState({ firstName: '', lastName: '', email: '', phone: '' });

  useEffect(() => {
    setClients([...MOCK_CLIENTS]);
  }, []);

  const filteredClients = clients.filter(c => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
        (c.firstName?.toLowerCase() || '').includes(term) || 
        (c.lastName?.toLowerCase() || '').includes(term) || 
        (c.email?.toLowerCase() || '').includes(term) ||
        (c.phone?.replace(/\D/g, '') || '').includes(term.replace(/\D/g, ''));

    if (roleFilter === 'Missing Info') {
        const hasMissing = !c.email || !c.email.includes('@') || !c.phone || c.phone.length < 5;
        return matchesSearch && hasMissing;
    }
    const matchesRole = roleFilter === 'All' || c.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleAddClient = (e: React.FormEvent) => {
      e.preventDefault();
      const client = {
          ...MOCK_CLIENTS[0],
          id: Math.random().toString(),
          firstName: newClient.firstName,
          lastName: newClient.lastName,
          email: newClient.email,
          phone: newClient.phone,
          role: ClientRole.LEAD,
          status: ClientStatus.LEAD,
          totalSpent: 0,
          interactions: [],
          tags: ['New Lead'],
          avatar: `https://ui-avatars.com/api/?name=${newClient.firstName}+${newClient.lastName}&background=random`
      };
      setClients([client, ...clients]);
      MOCK_CLIENTS.unshift(client); 
      saveSystemState();
      setShowAddModal(false);
      setNewClient({ firstName: '', lastName: '', email: '', phone: '' });
  };

  return (
    <div className="space-y-6 relative animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-4xl font-serif font-bold text-gray-900 italic tracking-tight">Patient Directory</h2>
          <p className="text-gray-500 font-medium">Search and organize your medical spa records.</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="bg-opulence-900 hover:bg-black text-white px-8 py-3 rounded-2xl flex items-center gap-2 shadow-xl transition-all">
            <UserPlus size={18} /> Add Patient
        </button>
      </div>

      <div className="flex gap-10 border-b border-gray-200">
        <button 
            onClick={() => setActiveTab('all')} 
            className={`pb-4 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'all' ? 'text-opulence-900 border-b-4 border-accent-500' : 'text-gray-400'}`}
        >
            Patients & Leads
        </button>
        <button 
            onClick={() => setActiveTab('segments')} 
            className={`pb-4 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'segments' ? 'text-opulence-900 border-b-4 border-accent-500' : 'text-gray-400'}`}
        >
            Smart Segments
        </button>
      </div>

      {activeTab === 'all' && (
        <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row gap-6 justify-between items-center">
                <div className="flex gap-3 overflow-x-auto w-full md:w-auto">
                    {['All', 'Missing Info', ClientRole.LEAD, ClientRole.PATIENT, ClientRole.MEMBER, ClientRole.VIP].map((r) => (
                        <button
                            key={r}
                            onClick={() => setRoleFilter(r as any)}
                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border ${
                                roleFilter === r 
                                ? 'bg-opulence-900 text-white border-opulence-900 shadow-lg' 
                                : 'bg-gray-50 text-gray-500 border-gray-100 hover:bg-gray-100'
                            } ${r === 'Missing Info' ? 'text-red-500 border-red-100 bg-red-50/50' : ''}`}
                        >
                            {r === 'All' ? 'Full Archive' : r}
                        </button>
                    ))}
                </div>
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 w-5 h-5" />
                    <input 
                        type="text" placeholder="Search by name, email, or tag..." 
                        className="w-full pl-12 pr-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-opulence-500/10 transition-all font-medium"
                        value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50/50 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">
                        <tr>
                            <th className="px-10 py-5">Identity</th>
                            <th className="px-10 py-5">Lifecycle</th>
                            <th className="px-10 py-5">Total Value</th>
                            <th className="px-10 py-5">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {filteredClients.length > 0 ? (
                            filteredClients.map((client) => {
                                const hasMissing = !client.email?.includes('@') || !client.phone;
                                return (
                                    <tr key={client.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-10 py-6">
                                            <div className="flex items-center gap-4">
                                                <img src={client.avatar} alt="" className="w-12 h-12 rounded-2xl border-2 border-white shadow-md" />
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <p className="font-bold text-gray-900">{client.firstName} {client.lastName}</p>
                                                        {hasMissing && <AlertCircle size={14} className="text-red-500" />}
                                                    </div>
                                                    <p className={`text-xs ${!client.email?.includes('@') ? 'text-red-500 font-bold' : 'text-gray-400'}`}>
                                                        {client.email || 'CONTACT INFO MISSING'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-10 py-6">
                                            <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                                                client.status === ClientStatus.ACTIVE ? 'bg-green-50 text-green-700 border-green-100' : 'bg-gray-100 text-gray-600 border-gray-200'
                                            }`}>{client.status}</span>
                                        </td>
                                        <td className="px-10 py-6 text-sm font-black text-gray-900">${client.totalSpent?.toLocaleString()}</td>
                                        <td className="px-10 py-6">
                                            <Link to={`/clients/${client.id}`} className="text-opulence-600 hover:text-opulence-900 text-xs font-black uppercase tracking-widest flex items-center gap-1 transition-colors">Chart <ChevronRight size={14} /></Link>
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr><td colSpan={4} className="px-10 py-20 text-center text-gray-400 font-medium italic">No clinical records match your query.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
      )}

      {activeTab === 'segments' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {SEGMENTS.map((segment) => (
                  <div key={segment.id} className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-2xl hover:-translate-y-2 transition-all group">
                      <div>
                          <div className="flex items-center justify-between mb-8">
                              <div className="bg-opulence-50 p-4 rounded-[1.5rem] text-opulence-600 group-hover:bg-opulence-900 group-hover:text-white transition-all shadow-sm">
                                  <Target size={28} />
                              </div>
                              <span className="text-3xl font-serif font-black text-opulence-900">{segment.count}</span>
                          </div>
                          <h3 className="text-xl font-bold text-gray-900 mb-2">{segment.name}</h3>
                          <p className="text-sm text-gray-500 leading-relaxed mb-8">{segment.description}</p>
                      </div>
                      <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
                          <button onClick={() => navigate('/marketing')} className="flex items-center gap-2 text-[10px] font-black text-opulence-900 uppercase tracking-widest hover:text-accent-600 transition-colors">
                              <Mail size={16}/> Market to Segment
                          </button>
                          <div className="bg-green-50 text-green-700 px-3 py-1 rounded-lg text-[9px] font-black uppercase border border-green-100 flex items-center gap-1">
                              <Sparkles size={10}/> AI Updated
                          </div>
                      </div>
                  </div>
              ))}
          </div>
      )}

      {showAddModal && (
          <div className="fixed inset-0 bg-opulence-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-[2.5rem] shadow-xl w-full max-w-md overflow-hidden animate-fade-in border border-white/20">
                  <div className="p-8 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                      <h3 className="font-bold text-gray-900 italic text-xl">New Patient Registration</h3>
                      <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X size={24}/></button>
                  </div>
                  <form onSubmit={handleAddClient} className="p-10 space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                          <input required type="text" placeholder="First Name" className="bg-gray-50 border border-gray-100 rounded-2xl p-4 font-bold outline-none focus:ring-4 focus:ring-opulence-500/10" value={newClient.firstName} onChange={e => setNewClient({...newClient, firstName: e.target.value})} />
                          <input required type="text" placeholder="Last Name" className="bg-gray-50 border border-gray-100 rounded-2xl p-4 font-bold outline-none focus:ring-4 focus:ring-opulence-500/10" value={newClient.lastName} onChange={e => setNewClient({...newClient, lastName: e.target.value})} />
                      </div>
                      <input required type="email" placeholder="Patient Email" className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 font-bold outline-none focus:ring-4 focus:ring-opulence-500/10" value={newClient.email} onChange={e => setNewClient({...newClient, email: e.target.value})} />
                      <input required type="tel" placeholder="Mobile Phone" className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 font-bold outline-none focus:ring-4 focus:ring-opulence-500/10" value={newClient.phone} onChange={e => setNewClient({...newClient, phone: e.target.value})} />
                      <button type="submit" className="w-full bg-opulence-900 text-white font-black py-5 rounded-2xl hover:bg-black shadow-2xl transition-all active:scale-95 tracking-widest uppercase text-xs">Authorize Profile</button>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default Clients;
