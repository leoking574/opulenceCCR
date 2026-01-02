
import React, { useEffect, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area 
} from 'recharts';
import { 
  DollarSign, Users, CalendarCheck, TrendingUp, Sparkles, Activity, Zap, 
  ChevronRight, Globe, Calculator, Crown, AlertTriangle, Bell, Clock, 
  ArrowUpRight, Mail, CheckCircle2, Rocket, ShieldCheck, X, Cloud, Server, Eye, MessageSquare
} from 'lucide-react';
import { generateDashboardInsights } from '../services/geminiService';
import { useNavigate } from 'react-router-dom';

const data = [
  { name: 'Mon', revenue: 4200 },
  { name: 'Tue', revenue: 3100 },
  { name: 'Wed', revenue: 9800 },
  { name: 'Thu', revenue: 5400 },
  { name: 'Fri', revenue: 8200 },
  { name: 'Sat', revenue: 12500 },
];

const StatCard = ({ title, value, sub, icon: Icon, color, subColor }: any) => (
  <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-xl hover:-translate-y-1 transition-all group">
    <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-2xl ${color}`}>
            <Icon className="w-6 h-6 text-white" />
        </div>
        <div className={`text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-widest ${subColor}`}>
            {sub}
        </div>
    </div>
    <div>
      <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">{title}</p>
      <h3 className="text-3xl font-serif font-bold text-gray-900">{value}</h3>
    </div>
  </div>
);

const Dashboard = () => {
  const [insights, setInsights] = useState<string>('Initializing AI clinical analyst...');
  const [showChecklist, setShowChecklist] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchInsights = async () => {
        const metricString = "Weekly Revenue: $42,500. New Leads: 18. Peel Interest: High. Facial Retention: 85%. Top Specialist: Jessica.";
        const result = await generateDashboardInsights(metricString);
        setInsights(result);
    };
    fetchInsights();
  }, []);

  const launchSteps = [
    { id: 1, text: "Gemini AI Engine", done: true, path: '/settings' },
    { id: 2, text: "Vercel Deployment", done: true, path: '/settings' },
    { id: 3, text: "Vagaro Migration", done: false, path: '/settings' },
    { id: 4, text: "Staff QR Codes", done: true, path: '/settings' }
  ];

  // Fix: Changed 'User' to 'Users' on line 63 to match the imported icon from lucide-react
  const liveFeed = [
      { time: 'Just now', event: 'Sarah Jenkins checked in', icon: Users, color: 'bg-blue-500' },
      { time: '2m ago', event: '$45.00 Tip Received (QR Code)', icon: DollarSign, color: 'bg-green-500' },
      { time: '15m ago', event: 'New Web Booking: VI Peel', icon: Globe, color: 'bg-purple-500' },
      { time: '1h ago', event: 'Intake Form Signed: Michael R.', icon: CheckCircle2, color: 'bg-accent-500' }
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Production Readiness Banner */}
      {showChecklist && (
        <div className="bg-gradient-to-br from-opulence-900 via-opulence-800 to-indigo-950 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group border border-white/10">
            <div className="absolute -top-24 -right-24 bg-accent-500/10 w-64 h-64 rounded-full blur-[100px] group-hover:bg-accent-500/20 transition-all duration-1000"></div>
            <div className="relative z-10 flex flex-col lg:flex-row justify-between items-center gap-10">
                <div className="max-w-xl">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="bg-green-500 text-white text-[10px] font-black px-4 py-1.5 rounded-full shadow-lg shadow-green-500/20 uppercase tracking-widest flex items-center gap-2">
                            <Cloud size={14}/> PRODUCTION: LIVE
                        </span>
                        <div className="flex items-center gap-1 text-accent-400 text-xs font-bold">
                             Vercel Cloud Verified
                        </div>
                    </div>
                    <h2 className="text-4xl font-serif font-bold mb-4 leading-tight italic">Your CRM is officially in the cloud.</h2>
                    <p className="text-opulence-200 text-sm font-light leading-relaxed mb-6">
                        System status is 100% nominal. The Gemini AI engine is receiving telemetry and is ready for clinical analysis. All staff QR codes are generated.
                    </p>
                    <div className="flex flex-wrap gap-3">
                        {launchSteps.map(step => (
                            <div 
                                key={step.id} 
                                onClick={() => navigate(step.path)}
                                className={`flex items-center gap-3 px-5 py-2.5 rounded-2xl text-xs font-bold cursor-pointer transition-all border ${
                                    step.done 
                                    ? 'bg-white/10 border-white/20 text-white/60' 
                                    : 'bg-white text-opulence-900 border-white hover:scale-105 shadow-xl shadow-white/5'
                                }`}
                            >
                                {step.done ? <CheckCircle2 size={16} className="text-green-400" /> : <Rocket size={16} className="text-opulence-600" />}
                                {step.text}
                            </div>
                        ))}
                    </div>
                </div>
                <button onClick={() => setShowChecklist(false)} className="absolute top-6 right-8 text-white/30 hover:text-white transition-colors">
                    <X size={24} />
                </button>
            </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
            <h2 className="text-4xl font-serif font-bold text-gray-900 tracking-tight italic">Practice Intelligence</h2>
            <p className="text-gray-500 font-medium flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                System online. AI is currently analyzing <span className="text-opulence-600 font-bold">3 active segments.</span>
            </p>
        </div>
        <div className="flex gap-4">
            <button className="bg-white border border-gray-200 text-gray-700 px-8 py-4 rounded-[1.5rem] text-sm font-bold shadow-sm hover:bg-gray-50 transition-all flex items-center gap-2">
                <Server size={18} /> Cloud Health
            </button>
            <button onClick={() => navigate('/checkout')} className="bg-opulence-900 text-white px-10 py-4 rounded-[1.5rem] text-sm font-black shadow-2xl shadow-opulence-900/30 hover:bg-black transition-all active:scale-95 flex items-center gap-2">
                <Calculator size={18} className="text-accent-400"/> POS TERMINAL
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Gross Revenue" value="$42,500" sub="+12%" icon={DollarSign} color="bg-accent-500" subColor="bg-accent-100 text-accent-700" />
        <StatCard title="Client Leads" value="18" sub="High" icon={Globe} color="bg-opulence-600" subColor="bg-opulence-100 text-opulence-700" />
        <StatCard title="Treatment Mix" value="Laser" sub="+5" icon={Zap} color="bg-purple-500" subColor="bg-purple-100 text-purple-700" />
        <StatCard title="Member Ret." value="85%" sub="Stable" icon={Crown} color="bg-opulence-900" subColor="bg-gray-100 text-gray-700" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100 relative overflow-hidden">
            <div className="flex items-center justify-between mb-12">
                <div>
                    <h3 className="font-serif text-2xl font-bold text-gray-900 italic">Revenue Stream</h3>
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Clinical Performance Analytics</p>
                </div>
                <div className="flex bg-gray-100 p-1.5 rounded-2xl">
                    <button className="px-6 py-2 text-[10px] font-black uppercase tracking-widest bg-white shadow-md rounded-xl text-opulence-900">Weekly</button>
                    <button className="px-6 py-2 text-[10px] font-black uppercase tracking-widest text-gray-400">Monthly</button>
                </div>
            </div>
            <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data}>
                        <defs>
                            <linearGradient id="colorRv" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#7e22ce" stopOpacity={0.15}/>
                                <stop offset="95%" stopColor="#7e22ce" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: '900'}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                        <Tooltip contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)' }} />
                        <Area type="monotone" dataKey="revenue" stroke="#7e22ce" strokeWidth={5} fillOpacity={1} fill="url(#colorRv)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>

        <div className="space-y-8">
            <div className="bg-opulence-900 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
                <div className="absolute -top-12 -right-12 bg-accent-500/20 w-48 h-48 rounded-full blur-[60px] group-hover:scale-125 transition-transform duration-1000"></div>
                <div className="flex items-center gap-4 mb-8 relative z-10">
                    <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-xl border border-white/10">
                        <Sparkles className="text-accent-400 w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-white text-lg tracking-tight">Gemini Business Brief</h3>
                </div>
                <div className="text-sm text-opulence-100 space-y-5 leading-relaxed relative z-10 font-light italic">
                   {insights}
                </div>
                <button onClick={() => navigate('/marketing')} className="mt-10 flex items-center gap-2 text-[10px] font-black text-accent-400 uppercase tracking-widest relative z-10 hover:text-white transition-colors">
                    Execute Campaign <ArrowUpRight size={16} />
                </button>
            </div>

            <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
                <h3 className="font-bold text-gray-900 mb-8 text-xl flex items-center gap-3">
                    <Activity size={24} className="text-opulence-500" /> Live Telemetry
                </h3>
                <div className="space-y-6">
                    {liveFeed.map((item, i) => (
                        <div key={i} className="flex gap-4 group">
                             <div className={`w-10 h-10 rounded-xl ${item.color} text-white flex items-center justify-center flex-shrink-0 shadow-lg transition-transform group-hover:rotate-6`}>
                                 <item.icon size={18} />
                             </div>
                             <div>
                                 <p className="text-sm font-bold text-gray-900 leading-tight">{item.event}</p>
                                 <p className="text-[10px] font-black text-gray-400 uppercase mt-1 tracking-widest">{item.time}</p>
                             </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
