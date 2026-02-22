import React, { useState, useEffect } from 'react';
import {
  QrCode,
  Download,
  Link as LinkIcon,
  Palette,
  Settings2,
  AlertCircle,
  Type,
  Wifi
} from 'lucide-react';

export default function App() {
  // Tabs
  const [activeTab, setActiveTab] = useState('link');

  // Content States
  const [urlContent, setUrlContent] = useState('https://google.com');
  const [textContent, setTextContent] = useState('');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiEncryption, setWifiEncryption] = useState('WPA');
  const [wifiHidden, setWifiHidden] = useState(false);

  // Derived QR Text
  const [text, setText] = useState('');

  // Customization States
  const [darkColor, setDarkColor] = useState('#0f172a');
  const [lightColor, setLightColor] = useState('#ffffff');
  const [errorCorrectionLevel, setErrorCorrectionLevel] = useState('M');
  const [margin, setMargin] = useState(4);

  // Output States
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // Update the target text whenever inputs change
  useEffect(() => {
    if (activeTab === 'link') {
      setText(urlContent.trim());
    } else if (activeTab === 'text') {
      setText(textContent.trim());
    } else if (activeTab === 'wifi') {
      if (!wifiSsid) {
        setText(''); // Don't generate if SSID is empty to prevent invalid QR
        return;
      }
      const hiddenStr = wifiHidden ? 'true' : 'false';
      const encStr = wifiEncryption === 'nopass' ? '' : wifiEncryption;
      setText(`WIFI:S:${wifiSsid};T:${encStr};P:${wifiPassword};H:${hiddenStr};;`);
    }
  }, [activeTab, urlContent, textContent, wifiSsid, wifiPassword, wifiEncryption, wifiHidden]);

  // Generate QR Code via API
  useEffect(() => {
    if (!text) {
      setQrDataUrl('');
      return;
    }

    let isMounted = true;
    setIsGenerating(true);

    const timer = setTimeout(() => {
      // Construct the QuickChart API URL
      const apiUrl = `https://quickchart.io/qr?text=${encodeURIComponent(text)}&size=1024&dark=${darkColor.replace('#', '')}&light=${lightColor.replace('#', '')}&ecLevel=${errorCorrectionLevel}&margin=${margin}`;

      // Preload image to prevent flickering
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.onload = () => {
        if (isMounted) {
          setQrDataUrl(apiUrl);
          setIsGenerating(false);
        }
      };
      img.onerror = () => {
        console.error('Failed to load QR image from API');
        if (isMounted) setIsGenerating(false);
      };
      img.src = apiUrl;
    }, 300); // Debounce to prevent lag while typing

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [text, darkColor, lightColor, errorCorrectionLevel, margin]);

  const handleDownload = async () => {
    if (!qrDataUrl) return;

    // Smart filename generation
    let filename = 'qrcode';
    if (activeTab === 'link' && urlContent) {
      try {
        const domain = new URL(urlContent).hostname.replace('www.', '');
        filename = `qr-${domain}`;
      } catch (e) { /* ignore if invalid URL format */ }
    } else if (activeTab === 'wifi' && wifiSsid) {
      filename = `qr-wifi-${wifiSsid.replace(/[^a-z0-9]/gi, '_').toLowerCase()}`;
    } else if (activeTab === 'text') {
      filename = 'qr-message';
    }

    try {
      // Fetch the image as a blob to bypass cross-origin download restrictions
      const response = await fetch(qrDataUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${filename}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download failed, opening in new tab instead', error);
      window.open(qrDataUrl, '_blank');
    }
  };

  const tabs = [
    { id: 'link', label: 'Link', icon: LinkIcon },
    { id: 'text', label: 'Text', icon: Type },
    { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
  ];

  const SectionTitle = ({ icon: Icon, title }) => (
    <div className="flex items-center gap-2 mb-4">
      <Icon className="w-5 h-5 text-indigo-500" />
      <h3 className="font-semibold text-lg text-slate-800">{title}</h3>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-5xl w-full bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 overflow-hidden flex flex-col lg:flex-row border border-slate-100">

        {/* Left Panel - Form & Settings */}
        <div className="w-full lg:w-[55%] p-6 md:p-10 space-y-10 flex-shrink-0 border-b lg:border-b-0 lg:border-r border-slate-100">

          {/* Header */}
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <QrCode className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">QR Generator</h1>
          </div>

          {/* Content Section */}
          <div>
            <div className="flex bg-slate-100 p-1.5 rounded-xl mb-6">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center gap-2 flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${activeTab === tab.id
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              {activeTab === 'link' && (
                <input
                  type="url"
                  value={urlContent}
                  onChange={e => setUrlContent(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                />
              )}

              {activeTab === 'text' && (
                <textarea
                  value={textContent}
                  onChange={e => setTextContent(e.target.value)}
                  placeholder="Enter your message, contact details, or notes..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all h-32 resize-none"
                />
              )}

              {activeTab === 'wifi' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 mb-1.5">Network Name (SSID)</label>
                    <input
                      type="text"
                      value={wifiSsid}
                      onChange={e => setWifiSsid(e.target.value)}
                      placeholder="MyHomeNetwork"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1.5">Password</label>
                      <input
                        type="password"
                        value={wifiPassword}
                        onChange={e => setWifiPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-600 mb-1.5">Encryption</label>
                      <select
                        value={wifiEncryption}
                        onChange={e => setWifiEncryption(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all cursor-pointer"
                      >
                        <option value="WPA">WPA / WPA2</option>
                        <option value="WEP">WEP</option>
                        <option value="nopass">None</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="hiddenNetwork"
                      checked={wifiHidden}
                      onChange={e => setWifiHidden(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                    />
                    <label htmlFor="hiddenNetwork" className="text-sm font-medium text-slate-600 cursor-pointer select-none">
                      Hidden Network
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Customization Section */}
          <div className="space-y-8">
            {/* Colors */}
            <div>
              <SectionTitle icon={Palette} title="Colors" />
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">Foreground</label>
                  <div className="flex items-center gap-3">
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-slate-200 shadow-sm flex-shrink-0 cursor-pointer">
                      <input
                        type="color"
                        value={darkColor}
                        onChange={e => setDarkColor(e.target.value)}
                        className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer"
                      />
                    </div>
                    <input
                      type="text"
                      value={darkColor.toUpperCase()}
                      onChange={e => setDarkColor(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono uppercase focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">Background</label>
                  <div className="flex items-center gap-3">
                    <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-slate-200 shadow-sm flex-shrink-0 cursor-pointer">
                      <input
                        type="color"
                        value={lightColor}
                        onChange={e => setLightColor(e.target.value)}
                        className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer"
                      />
                    </div>
                    <input
                      type="text"
                      value={lightColor.toUpperCase()}
                      onChange={e => setLightColor(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono uppercase focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Settings */}
            <div>
              <SectionTitle icon={Settings2} title="Advanced Settings" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <div className="flex justify-between mb-2">
                    <label className="block text-sm font-medium text-slate-600">Quiet Zone (Margin)</label>
                    <span className="text-sm font-medium text-indigo-600">{margin}px</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={margin}
                    onChange={e => setMargin(e.target.value)}
                    className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-2">Error Correction</label>
                  <select
                    value={errorCorrectionLevel}
                    onChange={e => setErrorCorrectionLevel(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition-all cursor-pointer"
                  >
                    <option value="L">Low (7% recovery)</option>
                    <option value="M">Medium (15% recovery)</option>
                    <option value="Q">Quartile (25% recovery)</option>
                    <option value="H">High (30% recovery)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Preview & Download */}
        <div className="w-full lg:w-[45%] bg-slate-50/50 p-6 md:p-10 flex flex-col items-center justify-center relative">

          <div className="w-full max-w-[340px] aspect-square bg-white rounded-3xl shadow-lg shadow-slate-200/50 border border-slate-100 flex items-center justify-center p-6 relative overflow-hidden transition-all duration-300">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="Generated QR Code"
                className={`w-full h-full object-contain transition-all duration-200 ${isGenerating ? 'opacity-40 scale-[0.98]' : 'opacity-100 scale-100'}`}
              />
            ) : (
              <div className="flex flex-col items-center text-slate-400">
                <QrCode className={`w-16 h-16 mb-4 ${isGenerating ? 'animate-pulse opacity-50' : 'opacity-20'}`} />
                <p className="text-sm font-medium">
                  {isGenerating ? 'Generating Code...' : 'Enter content to generate'}
                </p>
              </div>
            )}
          </div>

          <button
            onClick={handleDownload}
            disabled={!text || isGenerating || !qrDataUrl}
            className="mt-10 w-full max-w-[340px] bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] shadow-md shadow-indigo-200 hover:shadow-lg hover:shadow-indigo-300 disabled:shadow-none"
          >
            <Download className="w-5 h-5" />
            Download High-Res PNG
          </button>

          <p className="mt-6 text-sm text-slate-500 font-medium">
            Ready to scan from any device.
          </p>
        </div>

      </div>
    </div>
  );
}
