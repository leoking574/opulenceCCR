
import React from 'react';
import { Gift, Copy, UserPlus, TrendingUp, DollarSign, Award } from 'lucide-react';
import { MOCK_CLIENTS, REFERRAL_PROGRAM } from '../constants';

const Referrals = () => {
  // Calculate Program Stats
  const topReferrers = MOCK_CLIENTS
    .filter(c => c.referralStats && c.referralStats.totalReferred > 0)
    .sort((a, b) => (b.referralStats?.totalReferred || 0) - (a.referralStats?.totalReferred || 0));
    
  const totalReferrals = topReferrers.reduce((acc, curr) => acc + (curr.referralStats?.totalReferred || 0), 0);
  const totalPaidOut = topReferrers.reduce((acc, curr) => acc + (curr.referralStats?.totalEarned || 0), 0);
  const pendingPayouts = topReferrers.reduce((acc, curr) => acc + (curr.referralStats?.pendingCredits || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h2 className="text-2xl font-serif font-bold text-gray-900">Referral Program</h2>
            <p className="text-gray-500">Manage "The Opulence Circle" brand ambassadors and rewards.</p>
        </div>
        <div className="flex items-center gap-2 bg-opulence-100 text-opulence-900 px-4 py-2 rounded-lg text-sm font-medium">
            <Gift size={18} />
            Program Active: Give ${REFERRAL_PROGRAM.friendDiscount} / Get ${REFERRAL_PROGRAM.rewardAmount}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-2">
                <h3 className="text-sm font-medium text-gray-500">Total Referrals</h3>
                <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><UserPlus size={20} /></div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{totalReferrals}</p>
            <p className="text-xs text-green-600 mt-1 flex items-center gap-1"><TrendingUp size={12} /> +12% this month</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
             <div className="flex justify-between items-start mb-2">
                <h3 className="text-sm font-medium text-gray-500">Pending Rewards</h3>
                <div className="bg-orange-100 p-2 rounded-lg text-orange-600"><DollarSign size={20} /></div>
            </div>
            <p className="text-3xl font-bold text-gray-900">${pendingPayouts}</p>
            <p className="text-xs text-gray-500 mt-1">Credits waiting for first visit</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
             <div className="flex justify-between items-start mb-2">
                <h3 className="text-sm font-medium text-gray-500">Rewards Distributed</h3>
                <div className="bg-green-100 p-2 rounded-lg text-green-600"><Gift size={20} /></div>
            </div>
            <p className="text-3xl font-bold text-gray-900">${totalPaidOut}</p>
            <p className="text-xs text-gray-500 mt-1">Lifetime value reinvested</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Leaderboard */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-bold text-gray-900">Top Ambassadors</h3>
                <button className="text-sm text-opulence-600 font-medium hover:text-opulence-800">View All</button>
            </div>
            <table className="w-full">
                <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                    <tr>
                        <th className="px-6 py-4">Patient</th>
                        <th className="px-6 py-4">Referral Code</th>
                        <th className="px-6 py-4">Successful Referrals</th>
                        <th className="px-6 py-4">Earned Credit</th>
                        <th className="px-6 py-4">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {topReferrers.map((client, idx) => (
                        <tr key={client.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${idx < 3 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'}`}>
                                        {idx + 1}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <img src={client.avatar} alt="" className="w-8 h-8 rounded-full" />
                                        <span className="font-medium text-gray-900">{client.firstName} {client.lastName}</span>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded border border-gray-200 text-gray-600">
                                    {client.referralStats?.code}
                                </span>
                            </td>
                            <td className="px-6 py-4 font-medium text-gray-900">
                                {client.referralStats?.totalReferred}
                            </td>
                            <td className="px-6 py-4 text-green-600 font-medium">
                                ${client.referralStats?.totalEarned}
                            </td>
                            <td className="px-6 py-4">
                                <button className="text-xs bg-opulence-50 text-opulence-700 px-3 py-1.5 rounded-lg border border-opulence-100 hover:bg-opulence-100 font-medium">
                                    Send Thank You
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        {/* Quick Invite Tool */}
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-xl shadow-lg p-6 flex flex-col">
            <div className="flex items-center gap-3 mb-6">
                <div className="bg-white/10 p-3 rounded-full">
                    <Award className="text-yellow-400 w-6 h-6" />
                </div>
                <div>
                    <h3 className="font-bold text-lg">VIP Invite Generator</h3>
                    <p className="text-gray-400 text-xs">Create a personalized invite for a patient.</p>
                </div>
            </div>

            <div className="space-y-4 flex-1">
                <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Patient Name</label>
                    <input type="text" placeholder="e.g. Sarah Jenkins" className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-opulence-500" />
                </div>
                <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Generated Code</label>
                    <div className="flex gap-2">
                        <input type="text" value="SARAH20" readOnly className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white font-mono" />
                        <button className="bg-white/10 hover:bg-white/20 p-2 rounded-lg text-white transition-colors"><Copy size={16}/></button>
                    </div>
                </div>
                <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                    <p className="text-xs text-gray-300 italic leading-relaxed">
                        "Hey! I thought you'd love Opulence MedSpa. Use my code <span className="text-white font-bold">SARAH20</span> for $50 off your first treatment! Book here: opulence.com/book"
                    </p>
                </div>
            </div>

            <button className="w-full bg-opulence-500 hover:bg-opulence-600 text-white py-3 rounded-lg font-bold mt-6 shadow-lg transition-colors">
                Copy SMS Invite
            </button>
        </div>
      </div>
    </div>
  );
};

export default Referrals;