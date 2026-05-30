import React from 'react';

export default function App() {
  const services = [
    { id: 1, name: "CCTV & NVR Solutions", icon: "📹", desc: "Premium HD & IP Camera setups with remote mobile viewing." },
    { id: 2, name: "VDP & Intercom Systems", icon: "🔔", desc: "Smart video door phones and multi-apartment intercoms." },
    { id: 3, name: "Advanced Alarm Systems", icon: "🚨", desc: "Intrusion and fire alerts for houses and commercial shops." },
    { id: 4, name: "Door Lock Access Control", icon: "🔐", desc: "Biometric, RFID, and smart digital locks for high security." },
    { id: 5, name: "Wi-Fi & Networking", icon: "🌐", desc: "High-speed router configuration and complete office cabling." },
    { id: 6, name: "Monitor & TV Installations", icon: "🖥️", desc: "LED displays, commercial monitors, and wall mounting." },
    { id: 7, name: "Speaker & Sound Systems", icon: "🔊", desc: "Professional background music and PA sound setup." },
    { id: 8, name: "Mobile & Computer Accessories", icon: "🔌", desc: "Premium cables, adapters, and daily tech essentials." }
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans selection:bg-cyan-500 selection:text-slate-900">
      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-50 px-6 py-4 flex justify-between items-center">
        <div className="text-2xl font-black tracking-wider bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
          AB COMPUTER
        </div>
        <div className="text-sm bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-3 py-1 rounded-full font-medium">
          🟢 Security & Tech Expert
        </div>
      </nav>

      {/* Hero Section */}
      <header className="max-w-6xl mx-auto text-center px-6 pt-20 pb-16">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
          Your Trusted Partner for <br />
          <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-500 bg-clip-text text-transparent">
            Smart Security Solutions
          </span>
        </h1>
        <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10">
          Professional sales, installation, and services for advanced CCTV cameras, automated locks, networking, and essential tech accessories.
        </p>
        <div className="inline-flex gap-4 p-1 rounded-2xl bg-slate-950 border border-slate-800 text-sm font-semibold">
          <span className="bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 rounded-xl shadow-lg shadow-cyan-500/20">CCTV Camera</span>
          <span className="text-slate-400 px-6 py-3 self-center">NVR & Storage Setup Available</span>
        </div>
      </header>

      {/* Services Section */}
      <main className="max-w-6xl mx-auto px-6 pb-24">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold mb-2">Our Premium Services</h2>
          <p className="text-slate-500 text-sm">We provide end-to-end installation and maintenance support</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service) => (
            <div 
              key={service.id} 
              className="group p-6 rounded-2xl bg-gradient-to-b from-slate-800/50 to-slate-900/50 border border-slate-800 hover:border-cyan-500/50 transition-all duration-300 shadow-xl flex flex-col justify-between"
            >
              <div>
                <div className="text-4xl mb-4 bg-slate-950 w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  {service.icon}
                </div>
                <h3 className="text-lg font-bold mb-2 group-hover:text-cyan-400 transition-colors duration-200">
                  {service.name}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  {service.desc}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-800/60 flex items-center text-xs font-semibold text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span>Book Installation</span>
                <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 text-center py-6 text-sm text-slate-500">
        © {new Date().getFullYear()} AB Computer. All rights reserved.
      </footer>
    </div>
  );
}