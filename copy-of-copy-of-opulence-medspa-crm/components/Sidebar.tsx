
import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Calendar, Mail, PieChart, Sparkles, Globe, 
  Calculator, Crown, ClipboardList, Package, Gift, ShoppingBag, 
  Settings, LogOut, Bell, Search, Zap, ShieldCheck, Cloud, 
  DollarSign, ShieldAlert, UserCircle
} from 'lucide-react';
import { MOCK_STAFF } from '../constants';

interface SidebarProps {
    onLogout?: () => void;
    onClose?: () => void;
    onSearchOpen?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onLogout, onClose, onSearchOpen }) => {
  const [dailyTips, setDailyTips] = useState(0);
  // Demo state: In a real app this comes from Auth context
  const [currentRole, setCurrentRole] = useState<'Owner' | 'Provider'>('Owner');

  useEffect(() => {
    const updateTips = () => {
        const staffMember = MOCK_STAFF.find(s => s.role === currentRole || (currentRole === 'Owner' && s.role === 'Owner'));
        if (staffMember) {
            setDailyTips((staffMember.tipsEarnedPOS || 0) + (staffMember.tipsEarnedQR || 0));
        }
    };
    updateTips();
    const interval = setInterval(updateTips, 2000);
    return () => clearInterval(interval);
  }, [currentRole]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
      isActive
        ? 'bg-opulence-900 text-white shadow-xl translate-x-1 border-r-4 border-accent-400'
        : 'text-gray-500 hover:bg-opulence-50 hover:text-opulence-900'
    }`;

  const isOwner = currentRole === 'Owner';

  return (
    <div className="w-64 bg-white/70 backdrop-blur-3xl border-r border-gray-200 h-screen flex flex-col overflow-y-auto">
      <div className="p-8 pb-4">
        <div className="flex items-center justify-between mb-10">
             <div className="flex items-center gap-3">
                <div className="bg-opulence-900 p-2.5 rounded-2xl shadow-lg ring-4 ring-opulence-100 relative">
                    <Sparkles className="text-accent-400 w-6 h-6" />
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
                </div>
                <div>
                    <h1 className="font-serif text-xl font-bold text-opulence-900 leading-none tracking-tight">OPULENCE</h1>
                    <span className="text-[10px] text-accent-600 font-black tracking-[0.2em] uppercase mt-1 block">Live CRM</span>
                </div>
            </div>
        </div>

        {/* Global Search Button */}
        <div className="mb-8 px-2">
            <div 
                onClick={onSearchOpen}
                className="bg-gray-100/50 rounded-xl p-3 flex items-center gap-3 text-gray-400 border border-gray-200/50 hover:border-opulence-200 hover:bg-white transition-all cursor-pointer shadow-sm group"
            >
                <Search size={14} className="group-hover:text-opulence-600 transition-colors" />
                <span className="text-[11px] font-bold uppercase tracking-widest">Command</span>
                <span className="ml-auto text-[10px] bg-white px-2 py-0.5 rounded-lg border border-gray-200 shadow-sm font-black text-gray-400">⌘K</span>
            </div>
        </div>

        <nav className="flex flex-col gap-1.5">
          <NavLink to="/" className={linkClass}>
            <LayoutDashboard size={18} />
            <span className="text-sm font-bold">Command</span>
          </NavLink>
          <NavLink to="/calendar" className={linkClass}>
            <Calendar size={18} />
            <span className="text-sm font-bold">Schedule</span>
          </NavLink>
          <NavLink to="/checkout" className={linkClass}>
            <ShoppingBag size={18} />
            <span className="text-sm font-bold">Terminal</span>
          </NavLink>
          <NavLink to="/clients" className={linkClass}>
            <Users size={18} />
            <span className="text-sm font-bold">Patients</span>
          </NavLink>
          <NavLink to="/intake" className={linkClass}>
            <ClipboardList size={18} />
            <span className="text-sm font-bold">Intake Portal</span>
          </NavLink>
          
          {/* RBAC RESTRICTED LINKS */}
          {isOwner && (
            <>
              <NavLink to="/memberships" className={linkClass}>
                <Crown size={18} />
                <span className="text-sm font-bold">Loyalty</span>
              </NavLink>
              <NavLink to="/marketing" className={linkClass}>
                <Mail size={18} />
                <span className="text-sm font-bold">Marketing</span>
              </NavLink>
              <NavLink to="/reports" className={linkClass}>
                <PieChart size={18} />
                <span className="text-sm font-bold">Analytics</span>
              </NavLink>
            </>
          )}

          <NavLink to="/integrations" className={linkClass}>
            <Globe size={18} />
            <span className="text-sm font-bold">Booking</span>
          </NavLink>
        </nav>
      </div>
      
      <div className="mt-auto p-6 border-t border-gray-100 bg-gray-50/30">
        {/* ROLE SWITCHER - DEMO ONLY */}
        <div className="mb-6 p-1 bg-gray-200/50 rounded-xl flex">
            <button 
                onClick={() => setCurrentRole('Owner')}
                className={`flex-1 py-1.5 text-[9px] font-black uppercase rounded-lg transition-all ${currentRole === 'Owner' ? 'bg-white shadow-sm text-opulence-900' : 'text-gray-400'}`}
            >
                Admin
            </button>
            <button 
                onClick={() => setCurrentRole('Provider')}
                className={`flex-1 py-1.5 text-[9px] font-black uppercase rounded-lg transition-all ${currentRole === 'Provider' ? 'bg-white shadow-sm text-opulence-900' : 'text-gray-400'}`}
            >
                Staff
            </button>
        </div>

        <div className="bg-white/80 p-4 rounded-2xl mb-6 border border-gray-100 shadow-sm group">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <div className="bg-accent-100 p-1.5 rounded-lg text-accent-700"><DollarSign size={14} /></div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-900">Personal Jar</span>
                </div>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            </div>
            <p className="text-xl font-bold text-opulence-900">${dailyTips.toLocaleString()}</p>
            <p className="text-[9px] text-gray-400 mt-1 uppercase font-bold tracking-tighter">Live Earnings Today</p>
        </div>
        
        {isOwner && (
            <NavLink to="/settings" className="flex items-center gap-3 text-gray-500 hover:text-opulence-900 transition-colors mb-6 px-4 font-bold text-sm">
                <Settings size={18} />
                <span>Practice Settings</span>
            </NavLink>
        )}

        <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
                <div className="relative">
                    <img src={`https://ui-avatars.com/api/?name=${currentRole === 'Owner' ? 'Dr+Smith' : 'Jessica'}&background=${currentRole === 'Owner' ? '3b0764' : '7e22ce'}&color=fff`} alt="User" className="w-10 h-10 rounded-2xl border-2 border-white shadow-md" />
                    {currentRole === 'Owner' && <div className="absolute -top-1 -right-1 bg-accent-500 rounded-full p-0.5 border border-white shadow-sm"><ShieldCheck size={10} className="text-white"/></div>}
                </div>
                <div>
                    <p className="text-xs font-black text-opulence-900 uppercase">{currentRole === 'Owner' ? 'Dr. Smith' : 'Jessica P.'}</p>
                    <p className="text-[10px] text-opulence-600 font-bold uppercase tracking-widest">{currentRole}</p>
                </div>
            </div>
            <button onClick={onLogout} className="text-gray-300 hover:text-red-500 transition-colors p-2">
                <LogOut size={18} />
            </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
