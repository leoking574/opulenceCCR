
import React, { useState } from 'react';
import { Globe, CheckCircle, Copy, Layout, Smartphone, Lock, AlertCircle, Calendar, Mail, RefreshCw, Code, ArrowUpRight, Sparkles, Server, ShieldCheck, Zap } from 'lucide-react';

const Integrations = () => {
  const [siteUrl, setSiteUrl] = useState('https://opulencemedicalspa.com');
  const [isConnected, setIsConnected] = useState(true);
  const [embedType, setEmbedType] = useState<'widget' | 'portal'>('portal');

  // The actual URL where you host this app
  const appDeploymentUrl = window.location.origin;

  const bookingWidgetCode = `<script>
  /* Add this to a 'Button' click action or 'HTML' widget in Duda */
  window.open("${appDeploymentUrl}/#/book", "_blank");
</script>`;

  const fullPortalEmbed = `<iframe 
  src="${appDeploymentUrl}/#/book" 
  width="100%" 
  height="900px" 
  frameborder="0" 
  style="border-radius: 24px; border: 1px solid #eee; overflow: hidden;"
></iframe>`;

  const copyToClipboard = (text: string) => {
      navigator.clipboard.writeText(text);
      alert('Code copied to clipboard!');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-serif font-bold text-gray-900">Go-Live & Website Integration</h2>
          <p className="text-gray-500">Connect your Duda website to the Opulence Booking Portal.</p>
        </div>
        <div className="bg-accent-100 text-accent-700 px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 border border-accent-200">
            <ShieldCheck size={16} /> HTTPS SECURE
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
              {/* Checklist Section */}
              <div className="bg-opulence-900 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12"><Server size={120} /></div>
                  <h3 className="text-xl font-serif font-bold mb-6 flex items-center gap-2">
                      <Zap size={20} className="text-accent-400" /> Deployment Checklist
                  </h3>
                  <div className="space-y-4 relative z-10">
                      {[
                          { t: 'Deploy to Host', d: 'Upload files to Netlify, Vercel, or your private server.', done: true },
                          { t: 'Configure Subdomain', d: 'Point book.opulencemedicalspa.com to your hosting IP.', done: true },
                          { t: 'Set AI API Key', d: 'Add your Gemini API Key to your host environment variables.', done: true },
                          { t: 'Embed HTML', d: 'Copy the code below into a new page on your Duda editor.', done: false },
                      ].map((step, i) => (
                          <div key={i} className="flex gap-4 items-start bg-white/5 p-4 rounded-2xl border border-white/10">
                              <div className={`mt-1 p-1 rounded-full ${step.done ? 'bg-accent-500 text-opulence-900' : 'bg-white/20 text-white/40'}`}>
                                  <CheckCircle size={16} />
                              </div>
                              <div>
                                  <p className="font-bold text-sm">{step.t}</p>
                                  <p className="text-xs text-opulence-200">{step.d}</p>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>

              {/* Embed Code Section */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-8">
                      <div>
                          <h3 className="font-bold text-gray-900 text-lg">Website Embed Codes</h3>
                          <p className="text-xs text-gray-500 mt-1">Use these snippets to add booking to opulencemedicalspa.com</p>
                      </div>
                      <div className="flex bg-gray-100 p-1 rounded-xl">
                          <button 
                            onClick={() => setEmbedType('widget')}
                            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${embedType === 'widget' ? 'bg-white shadow-sm text-opulence-900' : 'text-gray-400'}`}
                          >
                              Button Only
                          </button>
                          <button 
                            onClick={() => setEmbedType('portal')}
                            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${embedType === 'portal' ? 'bg-white shadow-sm text-opulence-900' : 'text-gray-400'}`}
                          >
                              Full Portal
                          </button>
                      </div>
                  </div>

                  <div className="bg-gray-900 rounded-2xl p-6 relative group mb-6">
                      <div className="absolute top-4 right-4 flex items-center gap-3">
                        <span className="text-[10px] font-black text-white/30 tracking-widest">HTML / IFRAME</span>
                        <button 
                            onClick={() => copyToClipboard(embedType === 'widget' ? bookingWidgetCode : fullPortalEmbed)}
                            className="bg-white/10 hover:bg-white/20 p-2 rounded-lg text-white transition-all active:scale-90"
                        >
                            <Copy size={18} />
                        </button>
                      </div>
                      <code className="text-sm text-green-400 font-mono block whitespace-pre-wrap leading-relaxed pt-4">
                          {embedType === 'widget' ? bookingWidgetCode : fullPortalEmbed}
                      </code>
                  </div>

                  <div className="flex items-start gap-3 bg-blue-50 p-4 rounded-2xl border border-blue-100">
                      <AlertCircle className="text-blue-500 mt-0.5 flex-shrink-0" size={18} />
                      <div className="text-xs text-blue-900 leading-relaxed">
                          <strong>Duda Pro-Tip:</strong> For the best Boomerang-style experience, create a new blank page in Duda called "Book Now", set the header/footer to "Hidden", and paste the <strong>Full Portal</strong> code. This creates a seamless "App" feel within your site.
                      </div>
                  </div>
              </div>
          </div>

          {/* Live Preview Sidebar */}
          <div className="space-y-6">
              <div className="bg-gray-100 rounded-3xl border border-gray-200 p-6 flex flex-col items-center justify-center min-h-[500px]">
                  <div className="w-full mb-4 text-center">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Customer Preview</p>
                  </div>
                  <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-sm h-[550px] overflow-hidden animate-scale-in flex flex-col border border-gray-200 relative">
                      <div className="absolute top-4 right-4 bg-accent-500 text-opulence-900 text-[10px] font-black px-2 py-1 rounded-full z-10 shadow-lg">LIVE</div>
                      <div className="bg-opulence-900 p-6 text-white flex justify-between items-center">
                          <div className="flex gap-1.5">
                              <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                              <div className="w-2.5 h-2.5 rounded-full bg-yellow-400"></div>
                              <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                          </div>
                      </div>
                      <div className="flex-1 p-8 flex flex-col items-center justify-center text-center">
                          <div className="w-16 h-16 bg-opulence-50 rounded-2xl flex items-center justify-center mb-6 border border-opulence-100 shadow-sm">
                            <Sparkles size={32} className="text-opulence-600" />
                          </div>
                          <h4 className="font-serif font-bold text-gray-900 text-xl">Booking Portal</h4>
                          <p className="text-xs text-gray-500 mt-3 leading-relaxed">Clients select their service, choose a provider, and pick a time slot directly on your site.</p>
                          <div className="w-full mt-10 space-y-3">
                              <div className="h-12 bg-gray-50 rounded-2xl border border-gray-100"></div>
                              <div className="h-12 bg-gray-50 rounded-2xl border border-gray-100"></div>
                              <div className="h-14 bg-opulence-900 rounded-2xl mt-6 flex items-center justify-center text-white font-bold text-sm">Request Appointment</div>
                          </div>
                      </div>
                  </div>
                  <button onClick={() => window.open(`${appDeploymentUrl}/#/book`, '_blank')} className="mt-6 flex items-center gap-2 text-sm font-bold text-opulence-600 hover:text-opulence-800">
                      Open in new tab <ArrowUpRight size={16} />
                  </button>
              </div>
          </div>
      </div>
    </div>
  );
};

export default Integrations;
