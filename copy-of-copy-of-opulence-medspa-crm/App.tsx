
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import ClientDetail from './pages/ClientDetail';
import CalendarPage from './pages/Calendar';
import Marketing from './pages/Marketing';
import Reports from './pages/Reports';
import Integrations from './pages/Integrations';
import TreatmentPlanner from './pages/TreatmentPlanner';
import Memberships from './pages/Memberships';
import IntakeForm from './pages/IntakeForm';
import Inventory from './pages/Inventory';
import Referrals from './pages/Referrals';
import Checkout from './pages/Checkout';
import Settings from './pages/Settings';
import Login from './pages/Login';
import PublicBooking from './pages/PublicBooking';
// Added Sparkles to the import list from lucide-react
import { Menu, Search, X, Command, User, ShoppingBag, PieChart, Calendar, ClipboardList, Bell, Package, AlertTriangle, CheckCircle2, Star, Zap, Sparkles } from 'lucide-react';
import { MOCK_CLIENTS } from './constants';

const NotificationDrawer = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
    const alerts = [
        { id: 1, title: 'Low Stock Alert', desc: 'VI Peel Kits are below threshold (2 remaining).', icon: Package, color: 'text-orange-500', bg: 'bg-orange-50' },
        { id: 2, title: 'New Web Booking', desc: 'Sarah Jenkins requested VI Peel for Friday.', icon: Zap, color: 'text-purple-500', bg: 'bg-purple-50' },
        { id: 3, title: 'Revenue Milestone', desc: 'Monthly goal 85% achieved. Keep it up!', icon: Star, color: 'text-accent-600', bg: 'bg-accent-50' },
        { id: 4, title: 'Sync Complete', desc: 'Vagaro patient database import successful.', icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' },
    ];

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex justify-end no-print">
            <div className="fixed inset-0 bg-opulence-900/20 backdrop-blur-sm" onClick={onClose}></div>
            <div className="bg-white w-full max-w-sm h-full shadow-2xl relative z-10 flex flex-col animate-slide-in-right border-l border-gray-100">
                <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900 italic">Practice Alerts</h3>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Live Clinical Feed</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-200 rounded-xl transition-colors"><X size={20}/></button>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {alerts.map(alert => (
                        <div key={alert.id} className={`${alert.bg} p-5 rounded-3xl border border-white shadow-sm hover:shadow-md transition-all group cursor-pointer`}>
                            <div className="flex gap-4">
                                <div className={`p-3 rounded-2xl bg-white shadow-sm ${alert.color}`}>
                                    <alert.icon size={20} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-900 text-sm group-hover:text-opulence-700 transition-colors">{alert.title}</h4>
                                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">{alert.desc}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="p-6 bg-gray-50 border-t border-gray-100">
                    <button className="w-full py-4 text-xs font-black uppercase tracking-widest text-gray-400 hover:text-opulence-900 transition-colors">Clear All Notifications</button>
                </div>
            </div>
        </div>
    );
};

const CommandPalette = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
    const navigate = useNavigate();
    const [query, setQuery] = useState('');

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                isOpen ? onClose() : (onClose(), window.dispatchEvent(new CustomEvent('toggle-search')));
            }
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const filteredClients = MOCK_CLIENTS.filter(c => 
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(query.toLowerCase())
    ).slice(0, 5);

    const quickLinks = [
        { name: 'POS Terminal', path: '/checkout', icon: ShoppingBag },
        { name: 'Clinical Analytics', path: '/reports', icon: PieChart },
        { name: 'Patient Intake', path: '/intake', icon: ClipboardList },
        { name: 'Schedule', path: '/calendar', icon: Calendar }
    ];

    return (
        <div className="fixed inset-0 z-[120] flex items-start justify-center pt-[15vh] px-4 no-print">
            <div className="fixed inset-0 bg-opulence-900/60 backdrop-blur-md" onClick={onClose}></div>
            <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden relative z-10 animate-scale-in border border-white/20">
                <div className="p-8 border-b border-gray-100 flex items-center gap-4 bg-gray-50/50">
                    <Search className="text-gray-400" size={24} />
                    <input 
                        autoFocus
                        placeholder="Search patients, actions, or shortcuts..." 
                        className="bg-transparent border-none outline-none w-full text-xl font-medium text-gray-900 placeholder:text-gray-300"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-gray-400 bg-white border border-gray-200 px-2 py-1 rounded-lg shadow-sm">ESC</span>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={24}/></button>
                    </div>
                </div>
                
                <div className="p-4 max-h-[60vh] overflow-y-auto">
                    {query.length > 0 && (
                        <div className="mb-6">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-4 mb-4">Patient Matches</p>
                            <div className="space-y-2">
                                {filteredClients.map(c => (
                                    <div 
                                        key={c.id} 
                                        onClick={() => { navigate(`/clients/${c.id}`); onClose(); }}
                                        className="flex items-center justify-between p-4 hover:bg-opulence-50 rounded-[1.5rem] cursor-pointer group transition-all"
                                    >
                                        <div className="flex items-center gap-4">
                                            <img src={c.avatar} className="w-10 h-10 rounded-xl border border-white shadow-sm" alt="" />
                                            <div>
                                                <p className="font-bold text-gray-900">{c.firstName} {c.lastName}</p>
                                                <p className="text-xs text-gray-400">{c.email}</p>
                                            </div>
                                        </div>
                                        <ChevronRight size={18} className="text-gray-200 group-hover:text-opulence-900" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="mb-2">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-4 mb-4">Quick Command Center</p>
                        <div className="grid grid-cols-2 gap-3">
                            {quickLinks.map(link => (
                                <div 
                                    key={link.path}
                                    onClick={() => { navigate(link.path); onClose(); }}
                                    className="flex items-center gap-4 p-5 rounded-[2rem] border border-gray-100 hover:border-opulence-500 hover:bg-opulence-50 cursor-pointer transition-all group"
                                >
                                    <div className="bg-white p-3 rounded-2xl shadow-sm text-gray-400 group-hover:text-opulence-900 group-hover:shadow-md transition-all">
                                        <link.icon size={20} />
                                    </div>
                                    <span className="font-bold text-gray-700 group-hover:text-opulence-900">{link.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                
                <div className="p-6 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-[10px] font-black uppercase text-gray-400 tracking-widest">
                    <div className="flex gap-4">
                        <span className="flex items-center gap-1"><Command size={12}/> + K to Toggle</span>
                        <span className="flex items-center gap-1">↑↓ to Navigate</span>
                    </div>
                    <span>Opulence Engine v3.0</span>
                </div>
            </div>
        </div>
    );
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
      return localStorage.getItem('opulence_auth') === 'true';
  });
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifyOpen, setIsNotifyOpen] = useState(false);

  useEffect(() => {
    const handleToggleSearch = () => setIsSearchOpen(prev => !prev);
    window.addEventListener('toggle-search', handleToggleSearch);
    return () => window.removeEventListener('toggle-search', handleToggleSearch);
  }, []);

  const handleLogin = () => {
      localStorage.setItem('opulence_auth', 'true');
      setIsAuthenticated(true);
  };

  const handleLogout = () => {
      localStorage.removeItem('opulence_auth');
      setIsAuthenticated(false);
  };

  return (
    <Router>
      <CommandPalette isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <NotificationDrawer isOpen={isNotifyOpen} onClose={() => setIsNotifyOpen(false)} />
      <Routes>
        <Route path="/book" element={<PublicBooking />} />
        {!isAuthenticated ? (
            <Route path="*" element={<Login onLogin={handleLogin} />} />
        ) : (
            <Route path="*" element={
                <div className="min-h-screen bg-gray-50 font-sans text-gray-900 flex">
                    <style>
                    {`
                        @media print {
                        body, html { height: auto !important; overflow: visible !important; background: white !important; }
                        main { height: auto !important; overflow: visible !important; display: block !important; padding: 0 !important; margin: 0 !important; }
                        .no-print { display: none !important; }
                        * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                        }
                    `}
                    </style>

                    {isMobileMenuOpen && (
                        <div className="fixed inset-0 bg-black/50 z-40 md:hidden no-print" onClick={() => setIsMobileMenuOpen(false)} />
                    )}

                    <div className={`fixed inset-y-0 left-0 z-50 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-200 ease-in-out md:relative md:block no-print`}>
                    <Sidebar onLogout={handleLogout} onClose={() => setIsMobileMenuOpen(false)} onSearchOpen={() => setIsSearchOpen(true)} />
                    </div>

                    <main className="flex-1 min-w-0 md:h-screen md:overflow-y-auto bg-gray-50 print:bg-white print:overflow-visible flex flex-col">
                        {/* GLOBAL TOP NAV */}
                        <div className="bg-white/80 backdrop-blur-xl border-b border-gray-200 p-4 md:px-12 flex items-center justify-between sticky top-0 z-40 no-print">
                            <div className="flex items-center gap-4">
                                <div className="md:hidden flex items-center gap-2">
                                    <div className="bg-opulence-900 p-1.5 rounded-lg text-white shadow-md"><Sparkles size={16} /></div>
                                </div>
                                <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full border border-gray-200">
                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                    <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest">Clinic Status: Online</span>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-4">
                                <button onClick={() => setIsNotifyOpen(true)} className="p-3 text-gray-400 hover:text-opulence-900 hover:bg-gray-100 rounded-2xl transition-all relative group">
                                    <Bell size={22} />
                                    <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
                                </button>
                                <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden p-2 hover:bg-gray-100 rounded-lg"><Menu size={24} /></button>
                            </div>
                        </div>

                        <div className="p-4 md:p-8 md:px-12 max-w-7xl w-full mx-auto print:p-0 print:max-w-none flex-1">
                            <Routes>
                                <Route path="/" element={<Dashboard />} />
                                <Route path="/clients" element={<Clients />} />
                                <Route path="/clients/:id" element={<ClientDetail />} />
                                <Route path="/calendar" element={<CalendarPage />} />
                                <Route path="/checkout" element={<Checkout />} />
                                <Route path="/planner" element={<TreatmentPlanner />} />
                                <Route path="/memberships" element={<Memberships />} />
                                <Route path="/referrals" element={<Referrals />} />
                                <Route path="/marketing" element={<Marketing />} />
                                <Route path="/reports" element={<Reports />} />
                                <Route path="/intake" element={<IntakeForm />} />
                                <Route path="/inventory" element={<Inventory />} />
                                <Route path="/integrations" element={<Integrations />} />
                                <Route path="/settings" element={<Settings />} />
                                <Route path="*" element={<Navigate to="/" replace />} />
                            </Routes>
                        </div>
                    </main>
                </div>
            } />
        )}
      </Routes>
    </Router>
  );
}

export default App;
// Helper for Palette
const ChevronRight = ({ size, className }: any) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m9 18 6-6-6-6"/></svg>;
