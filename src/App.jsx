import React, { useState, useMemo } from 'react';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCCTVType, setSelectedCCTVType] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [requiredDays, setRequiredDays] = useState('');
  
  // Wired CCTV Multi-step form state (only for Wired CCTV)
  const [wiredFormData, setWiredFormData] = useState({
    cameraType: '', // IP Camera or AhD Camera
    resolution: '', // 2MP, 3MP, 4MP, 5MP, 6MP
    cameraBrand: '', // CP Plus, Hikvision, Prama, Secureye, OEM
    cameraQuantity: '', // 1-64
    nvrChannels: '', // 4CH, 8CH, 16CH, 32CH, 64CH
    nvrBrand: '', // CP Plus, Hikvision, Prama, Secureye, OEM
    storage: '', // 500GB, 1TB, 2TB, 3TB, 4TB, 6TB, 8TB, 10TB
    poeSwitch: '', // 4P, 8P, 16P
    poeType: '', // Giga, Normal
    cableType: '', // Cat6 Copper, Cat6 CCA, Cat5 Copper, Cat5 CCA
    cableLength: '', // 1-305 meters
    nvrRack: '', // 2U, 3U, 4U, 6U
    poeRack: '', // 2U, 3U, 4U, 6U
    installation: 'No' // Yes / No
  });

  // Simple form state for Wireless, 4G, Solar CCTV
  const [simpleFormData, setSimpleFormData] = useState({
    brand: '', // Camera Brand/Model
    quantity: '', // 1-16
    sdStorage: '', // 64GB, 128GB, 256GB
    installation: 'No' // Yes / No
  });

  // Constants for calculations (only used for Wired CCTV)
  const BITRATE_PER_MP_PER_DAY = {
    '2MP': 15, // ~15GB per day for 2MP using H.265
    '3MP': 20,
    '4MP': 25,
    '5MP': 30,
    '6MP': 35
  };

  const STORAGE_GB = {
    '500GB': 500,
    '1TB': 1024,
    '2TB': 2048,
    '3TB': 3072,
    '4TB': 4096,
    '6TB': 6144,
    '8TB': 8192,
    '10TB': 10240
  };

  // Calculate backup days based on cameras, resolution, and storage (Wired CCTV only)
  const calculateBackupDays = (cameraQty, resolution, storageSize) => {
    if (!cameraQty || !resolution || !storageSize) return 0;
    const bitrate = BITRATE_PER_MP_PER_DAY[resolution] || 0;
    const totalStorageGB = STORAGE_GB[storageSize] || 0;
    const totalBitratePerDay = cameraQty * bitrate;
    return Math.floor(totalStorageGB / totalBitratePerDay);
  };

  // Suggest HDD size based on required days (Wired CCTV only)
  const suggestHDDSize = (cameraQty, resolution, requiredDaysNum) => {
    if (!cameraQty || !resolution || !requiredDaysNum) return null;
    const bitrate = BITRATE_PER_MP_PER_DAY[resolution] || 0;
    const requiredGB = cameraQty * bitrate * requiredDaysNum;
    
    const sizes = Object.entries(STORAGE_GB);
    const suggested = sizes.find(([_, gb]) => gb >= requiredGB);
    return suggested ? suggested[0] : '10TB';
  };

  // Calculate labor cost based on cable length (Wired CCTV only)
  const calculateLaborCost = (length) => {
    if (!length || length === 0) return 0;
    const numLength = parseFloat(length);
    if (numLength <= 50) {
      return numLength * 15;
    } else if (numLength <= 100) {
      return numLength * 14;
    } else if (numLength <= 150) {
      return numLength * 13;
    } else if (numLength <= 200) {
      return numLength * 12;
    } else {
      return numLength * 10;
    }
  };

  const cctvTypes = [
    { id: 1, name: 'Wired CCTV', icon: '🔌', desc: 'Professional wired installation' },
    { id: 2, name: 'Wireless CCTV', icon: '📶', desc: 'WiFi-based cameras' },
    { id: 3, name: '4G CCTV Camera', icon: '📡', desc: '4G/LTE enabled cameras' },
    { id: 4, name: 'Solar CCTV', icon: '☀️', desc: 'Solar-powered cameras' }
  ];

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

  const steps = [
    { title: 'Camera Type', description: 'IP or AhD?' },
    { title: 'Resolution & Brand', description: 'Quality & Manufacturer' },
    { title: 'Camera Quantity', description: 'How many cameras?' },
    { title: 'NVR Channels', description: 'Storage capacity' },
    { title: 'Storage & Days', description: 'HDD configuration' },
    { title: 'POE Switch', description: 'Network ports' },
    { title: 'Cable Config', description: 'Wiring setup' },
    { title: 'Racks & Install', description: 'Final setup' }
  ];

  const handleStartWiredQuote = () => {
    setSelectedCCTVType('Wired CCTV');
    setCurrentStep(0);
    setRequiredDays('');
    setWiredFormData({
      cameraType: '', resolution: '', cameraBrand: '', cameraQuantity: '',
      nvrChannels: '', nvrBrand: '', storage: '', poeSwitch: '', poeType: '',
      cableType: '', cableLength: '', nvrRack: '', poeRack: '', installation: 'No'
    });
  };

  const handleStartSimpleQuote = (type) => {
    setSelectedCCTVType(type);
    setSimpleFormData({
      brand: '', quantity: '', sdStorage: '', installation: 'No'
    });
  };

  const handleNextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleReset = () => {
    setSelectedCCTVType(null);
    setCurrentStep(0);
    setSearchQuery('');
    setRequiredDays('');
  };

  const backupDays = calculateBackupDays(wiredFormData.cameraQuantity, wiredFormData.resolution, wiredFormData.storage);
  const suggestedHDD = suggestHDDSize(wiredFormData.cameraQuantity, wiredFormData.resolution, requiredDays ? parseInt(requiredDays) : 0);
  const laborCost = calculateLaborCost(wiredFormData.cableLength);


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
      </header>

      <main className="max-w-7xl mx-auto px-6 pb-24">
        {/* Services Section */}
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold mb-2">Our Premium Services</h2>
          <p className="text-slate-500 text-sm">We provide end-to-end installation and maintenance support</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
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

        {/* Smart CCTV Quotation Builder */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h3 className="text-2xl md:text-3xl font-bold mb-3">Smart CCTV Quotation Builder</h3>
            <p className="text-slate-400">Build your perfect CCTV system with our interactive quote generator</p>
          </div>

          {!selectedCCTVType ? (
            // Search & CCTV Type Selection
            <div>
              {/* Search Bar */}
              <div className="relative max-w-2xl mx-auto mb-12">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-2xl blur-xl opacity-75"></div>
                <div className="relative bg-slate-900/80 backdrop-blur border border-cyan-500/30 rounded-2xl p-1">
                  <div className="flex items-center bg-slate-950 rounded-xl px-6 py-4">
                    <svg className="w-5 h-5 text-cyan-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                      type="text"
                      placeholder="Type: 'cctv', 'camera', or 'cctv camera'..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="flex-1 bg-transparent text-white placeholder-slate-500 focus:outline-none text-lg font-medium"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="text-slate-400 hover:text-cyan-400 transition-colors"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* CCTV Type Cards */}
              {searchQuery.toLowerCase().includes('cctv') || searchQuery.toLowerCase().includes('camera') ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {cctvTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => type.name === 'Wired CCTV' ? handleStartWiredQuote() : handleStartSimpleQuote(type.name)}
                      className="group relative overflow-hidden rounded-2xl bg-gradient-to-b from-slate-800/60 to-slate-900/80 border border-slate-700/60 hover:border-cyan-500/60 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/20 p-8 flex flex-col items-center justify-center h-64 cursor-pointer transform hover:scale-105"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 to-blue-500/0 group-hover:from-cyan-500/10 group-hover:to-blue-500/10 transition-all duration-300"></div>
                      <div className="relative z-10 text-center">
                        <div className="text-6xl mb-4">{type.icon}</div>
                        <h4 className="text-xl font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                          {type.name}
                        </h4>
                        <p className="text-sm text-slate-400 group-hover:text-slate-300 transition-colors">
                          {type.desc}
                        </p>
                        <div className="mt-6 inline-flex items-center px-4 py-2 rounded-lg bg-cyan-500/20 text-cyan-400 font-semibold text-sm group-hover:bg-cyan-500/40 transition-all">
                          Start Quote →
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4 opacity-50">🔍</div>
                  <h4 className="text-xl font-semibold text-slate-300 mb-2">Start Building Your Quote</h4>
                  <p className="text-slate-500">Search for "cctv", "camera", or "cctv camera" to see available options</p>
                </div>
              )}
            </div>
          ) : selectedCCTVType === 'Wired CCTV' ? (
            // Multi-Step Form for WIRED CCTV ONLY
            <div className="max-w-4xl mx-auto">
              {/* Progress Bar */}
              <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">Step {currentStep + 1} of {steps.length}: {steps[currentStep].title}</h3>
                  <button
                    onClick={handleReset}
                    className="text-sm px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
                  >
                    ← Back to Search
                  </button>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                  ></div>
                </div>
                <p className="text-slate-400 text-sm mt-2">{steps[currentStep].description}</p>
              </div>

              {/* Step Content */}
              <div className="bg-gradient-to-b from-slate-800/40 to-slate-900/40 border border-slate-700 rounded-2xl p-8 mb-8">
                {currentStep === 0 && (
                  <div>
                    <h4 className="text-lg font-bold mb-6">Select Camera Type</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {['IP Camera', 'AhD (HD) Camera'].map((type) => (
                        <button
                          key={type}
                          onClick={() => setWiredFormData({...wiredFormData, cameraType: type})}
                          className={`p-6 rounded-xl border-2 transition-all font-semibold text-lg ${
                            wiredFormData.cameraType === type
                              ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300'
                              : 'border-slate-600 bg-slate-900/50 text-slate-300 hover:border-cyan-500/50'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {currentStep === 1 && (
                  <div>
                    <h4 className="text-lg font-bold mb-6">Resolution & Brand</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-cyan-400 mb-3">Resolution</label>
                        <select
                          value={wiredFormData.resolution}
                          onChange={(e) => setWiredFormData({...wiredFormData, resolution: e.target.value})}
                          className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-cyan-500 focus:outline-none"
                        >
                          <option value="">Select Resolution</option>
                          {['2MP', '3MP', '4MP', '5MP', '6MP'].map(res => (
                            <option key={res} value={res}>{res}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-cyan-400 mb-3">Brand</label>
                        <select
                          value={wiredFormData.cameraBrand}
                          onChange={(e) => setWiredFormData({...wiredFormData, cameraBrand: e.target.value})}
                          className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-cyan-500 focus:outline-none"
                        >
                          <option value="">Select Brand</option>
                          {['CP Plus', 'Hikvision', 'Prama', 'Secureye', 'OEM'].map(brand => (
                            <option key={brand} value={brand}>{brand}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 2 && (
                  <div>
                    <h4 className="text-lg font-bold mb-6">Camera Quantity</h4>
                    <div className="max-w-md">
                      <label className="block text-sm font-semibold text-cyan-400 mb-3">Number of Cameras (1-64)</label>
                      <input
                        type="number"
                        min="1"
                        max="64"
                        value={wiredFormData.cameraQuantity}
                        onChange={(e) => setWiredFormData({...wiredFormData, cameraQuantity: e.target.value})}
                        placeholder="Enter quantity..."
                        className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-cyan-500 focus:outline-none text-lg font-semibold"
                      />
                    </div>
                  </div>
                )}

                {currentStep === 3 && (
                  <div>
                    <h4 className="text-lg font-bold mb-6">NVR Channels & Brand</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-cyan-400 mb-3">NVR Channels</label>
                        <select
                          value={wiredFormData.nvrChannels}
                          onChange={(e) => setWiredFormData({...wiredFormData, nvrChannels: e.target.value})}
                          className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-cyan-500 focus:outline-none"
                        >
                          <option value="">Select Channels</option>
                          {['4CH', '8CH', '16CH', '32CH', '64CH'].map(ch => (
                            <option key={ch} value={ch}>{ch}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-cyan-400 mb-3">Brand</label>
                        <select
                          value={wiredFormData.nvrBrand}
                          onChange={(e) => setWiredFormData({...wiredFormData, nvrBrand: e.target.value})}
                          className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-cyan-500 focus:outline-none"
                        >
                          <option value="">Select Brand</option>
                          {['CP Plus', 'Hikvision', 'Prama', 'Secureye', 'OEM'].map(brand => (
                            <option key={brand} value={brand}>{brand}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 4 && (
                  <div>
                    <h4 className="text-lg font-bold mb-6">Storage & Recording Days Calculator</h4>
                    <div className="space-y-6">
                      {/* Storage Selection */}
                      <div>
                        <label className="block text-sm font-semibold text-cyan-400 mb-3">Select Storage</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {['500GB', '1TB', '2TB', '3TB', '4TB', '6TB', '8TB', '10TB'].map(size => (
                            <button
                              key={size}
                              onClick={() => setWiredFormData({...wiredFormData, storage: size})}
                              className={`p-3 rounded-lg border-2 transition-all font-semibold ${
                                wiredFormData.storage === size
                                  ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300'
                                  : 'border-slate-600 bg-slate-900/50 text-slate-300 hover:border-cyan-500/50'
                              }`}
                            >
                              {size} {backupDays > 0 && wiredFormData.storage === size && (
                                <div className="text-xs text-cyan-400 mt-1">({backupDays} Days)</div>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Backup Days Display */}
                      {wiredFormData.cameraQuantity && wiredFormData.resolution && wiredFormData.storage && (
                        <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
                          <div className="text-sm text-cyan-400 font-semibold">📊 Backup Duration Estimate</div>
                          <div className="text-2xl font-bold text-cyan-300 mt-2">
                            {backupDays} Days
                          </div>
                          <div className="text-xs text-slate-400 mt-1">
                            {wiredFormData.cameraQuantity} x {wiredFormData.resolution} cameras on {wiredFormData.storage}
                          </div>
                        </div>
                      )}

                      {/* Days Input & HDD Suggestion */}
                      <div>
                        <label className="block text-sm font-semibold text-cyan-400 mb-3">Or Enter Required Recording Days</label>
                        <input
                          type="number"
                          min="1"
                          value={requiredDays}
                          onChange={(e) => setRequiredDays(e.target.value)}
                          placeholder="e.g., 15 days..."
                          className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-cyan-500 focus:outline-none mb-3"
                        />
                        {suggestedHDD && requiredDays && (
                          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30">
                            <div className="text-sm text-blue-400 font-semibold">💡 Recommended Storage</div>
                            <div className="text-2xl font-bold text-blue-300 mt-2">{suggestedHDD}</div>
                            <div className="text-xs text-slate-400 mt-1">
                              For {requiredDays} days of {wiredFormData.cameraQuantity && wiredFormData.resolution ? `${wiredFormData.cameraQuantity}x${wiredFormData.resolution}` : 'your'} recording
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 5 && (
                  <div>
                    <h4 className="text-lg font-bold mb-6">POE Switch Configuration</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-cyan-400 mb-3">POE Ports</label>
                        <select
                          value={wiredFormData.poeSwitch}
                          onChange={(e) => setWiredFormData({...wiredFormData, poeSwitch: e.target.value})}
                          className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-cyan-500 focus:outline-none"
                        >
                          <option value="">Select Ports</option>
                          {['4P', '8P', '16P'].map(port => (
                            <option key={port} value={port}>{port}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-cyan-400 mb-3">POE Type</label>
                        <select
                          value={wiredFormData.poeType}
                          onChange={(e) => setWiredFormData({...wiredFormData, poeType: e.target.value})}
                          className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-cyan-500 focus:outline-none"
                        >
                          <option value="">Select Type</option>
                          {['Giga', 'Normal'].map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 6 && (
                  <div>
                    <h4 className="text-lg font-bold mb-6">Cable Configuration</h4>
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-semibold text-cyan-400 mb-3">Cable Type</label>
                        <select
                          value={wiredFormData.cableType}
                          onChange={(e) => setWiredFormData({...wiredFormData, cableType: e.target.value})}
                          className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-cyan-500 focus:outline-none"
                        >
                          <option value="">Select Cable Type</option>
                          {['Cat6 Copper', 'Cat6 CCA', 'Cat5 Copper', 'Cat5 CCA'].map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-cyan-400 mb-3">Cable Length (meters 1-305)</label>
                        <input
                          type="number"
                          min="1"
                          max="305"
                          value={wiredFormData.cableLength}
                          onChange={(e) => setWiredFormData({...wiredFormData, cableLength: e.target.value})}
                          placeholder="Enter length..."
                          className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-cyan-500 focus:outline-none text-lg font-semibold"
                        />
                      </div>
                      {laborCost > 0 && (
                        <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30">
                          <div className="text-sm text-green-400 font-semibold">🔧 Cable Laying Labor Cost</div>
                          <div className="text-2xl font-bold text-green-300 mt-2">₹{laborCost}</div>
                          <div className="text-xs text-slate-400 mt-1">
                            {wiredFormData.cableLength}m @ ₹{(laborCost / wiredFormData.cableLength).toFixed(0)}/meter
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {currentStep === 7 && (
                  <div>
                    <h4 className="text-lg font-bold mb-6">Racks & Installation</h4>
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-semibold text-cyan-400 mb-3">NVR Rack Size</label>
                          <select
                            value={wiredFormData.nvrRack}
                            onChange={(e) => setWiredFormData({...wiredFormData, nvrRack: e.target.value})}
                            className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-cyan-500 focus:outline-none"
                          >
                            <option value="">Select Rack</option>
                            {['2U', '3U', '4U', '6U'].map(rack => (
                              <option key={rack} value={rack}>{rack}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-cyan-400 mb-3">POE Switch Rack</label>
                          <select
                            value={wiredFormData.poeRack}
                            onChange={(e) => setWiredFormData({...wiredFormData, poeRack: e.target.value})}
                            className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-cyan-500 focus:outline-none"
                          >
                            <option value="">Select Rack</option>
                            {['2U', '3U', '4U', '6U'].map(rack => (
                              <option key={rack} value={rack}>{rack}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-cyan-400 mb-3">Installation Service</label>
                        <div className="grid grid-cols-2 gap-4">
                          {['Yes', 'No'].map((option) => (
                            <button
                              key={option}
                              onClick={() => setWiredFormData({...wiredFormData, installation: option})}
                              className={`p-4 rounded-lg border-2 transition-all font-semibold ${
                                wiredFormData.installation === option
                                  ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300'
                                  : 'border-slate-600 bg-slate-900/50 text-slate-300 hover:border-cyan-500/50'
                              }`}
                            >
                              {option}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Navigation Buttons */}
              <div className="flex justify-between items-center gap-4">
                <button
                  onClick={handlePrevStep}
                  disabled={currentStep === 0}
                  className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                    currentStep === 0
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-slate-800 hover:bg-slate-700 text-white'
                  }`}
                >
                  ← Previous
                </button>

                {currentStep === steps.length - 1 ? (
                  <button
                    onClick={() => alert(`Quote Summary:\n\n${Object.entries(wiredFormData).map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nLabor Cost: ₹${laborCost}`)}
                    className="px-8 py-3 rounded-lg font-semibold bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white shadow-lg shadow-green-500/30 transition-all transform hover:scale-105"
                  >
                    📋 Generate Quote
                  </button>
                ) : (
                  <button
                    onClick={handleNextStep}
                    className="px-8 py-3 rounded-lg font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/30 transition-all transform hover:scale-105"
                  >
                    Next Step →
                  </button>
                )}
              </div>
            </div>
          ) : (
            // Simple Form for Wireless, 4G, and Solar CCTV
            <div className="max-w-2xl mx-auto">
              <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-bold">📋 {selectedCCTVType} - Quick Configuration</h3>
                  <button
                    onClick={handleReset}
                    className="text-sm px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
                  >
                    ← Back to Search
                  </button>
                </div>
              </div>

              <div className="bg-gradient-to-b from-slate-800/40 to-slate-900/40 border border-slate-700 rounded-2xl p-8 space-y-6">
                {/* Camera Brand/Model */}
                <div>
                  <label className="block text-sm font-semibold text-cyan-400 mb-3">Camera Brand / Model</label>
                  <select
                    value={simpleFormData.brand}
                    onChange={(e) => setSimpleFormData({...simpleFormData, brand: e.target.value})}
                    className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-cyan-500 focus:outline-none"
                  >
                    <option value="">Select Brand</option>
                    {['CP Plus', 'Hikvision', 'Prama', 'Secureye', 'OEM', 'Ezviz', 'Imou'].map(brand => (
                      <option key={brand} value={brand}>{brand}</option>
                    ))}
                  </select>
                </div>

                {/* Camera Quantity */}
                <div>
                  <label className="block text-sm font-semibold text-cyan-400 mb-3">Number of Cameras (1-16)</label>
                  <input
                    type="number"
                    min="1"
                    max="16"
                    value={simpleFormData.quantity}
                    onChange={(e) => setSimpleFormData({...simpleFormData, quantity: e.target.value})}
                    placeholder="Enter quantity..."
                    className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 text-white focus:border-cyan-500 focus:outline-none text-lg font-semibold"
                  />
                </div>

                {/* SD Card Storage */}
                <div>
                  <label className="block text-sm font-semibold text-cyan-400 mb-3">SD Card Storage per Camera</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['64GB', '128GB', '256GB'].map(size => (
                      <button
                        key={size}
                        onClick={() => setSimpleFormData({...simpleFormData, sdStorage: size})}
                        className={`p-3 rounded-lg border-2 transition-all font-semibold ${
                          simpleFormData.sdStorage === size
                            ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300'
                            : 'border-slate-600 bg-slate-900/50 text-slate-300 hover:border-cyan-500/50'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Installation */}
                <div>
                  <label className="block text-sm font-semibold text-cyan-400 mb-3">Installation Service</label>
                  <div className="grid grid-cols-2 gap-4">
                    {['Yes', 'No'].map((option) => (
                      <button
                        key={option}
                        onClick={() => setSimpleFormData({...simpleFormData, installation: option})}
                        className={`p-4 rounded-lg border-2 transition-all font-semibold ${
                          simpleFormData.installation === option
                            ? 'border-cyan-500 bg-cyan-500/10 text-cyan-300'
                            : 'border-slate-600 bg-slate-900/50 text-slate-300 hover:border-cyan-500/50'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Summary Card */}
                {simpleFormData.brand && simpleFormData.quantity && simpleFormData.sdStorage && (
                  <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30">
                    <div className="text-sm text-cyan-400 font-semibold">✓ Configuration Summary</div>
                    <div className="mt-3 space-y-1 text-sm text-slate-300">
                      <p>📷 {simpleFormData.quantity} × {simpleFormData.brand}</p>
                      <p>💾 {simpleFormData.sdStorage} SD Card per camera</p>
                      <p>🔧 Installation: {simpleFormData.installation}</p>
                      <p>📡 Type: {selectedCCTVType}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center gap-4 mt-8">
                <button
                  onClick={handleReset}
                  className="px-6 py-3 rounded-lg font-semibold bg-slate-800 hover:bg-slate-700 text-white transition-all"
                >
                  ← Back
                </button>
                <button
                  onClick={() => alert(`Quote Summary for ${selectedCCTVType}:\n\n${Object.entries(simpleFormData).map(([k, v]) => `${k}: ${v}`).join('\n')}`)}
                  className="px-8 py-3 rounded-lg font-semibold bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white shadow-lg shadow-green-500/30 transition-all transform hover:scale-105"
                >
                  📋 Generate Quote
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 text-center py-6 text-sm text-slate-500">
        © {new Date().getFullYear()} AB Computer. All rights reserved.
      </footer>
    </div>
  );
}