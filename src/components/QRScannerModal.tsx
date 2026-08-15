import React from 'react';
import { X, Camera, QrCode, Sparkles, Check } from 'lucide-react';

interface QRScannerModalProps {
  onClose: () => void;
  onScanResult: (data: { iban: string; name: string; taxId: string; amount: string }) => void;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({ onClose, onScanResult }) => {
  const handleSimulateScan = (testType: 'utility' | 'p2p' | 'army') => {
    if (testType === 'utility') {
      onScanResult({
        iban: 'UA89300001000002600123456789',
        name: 'ТОВ «Київські Енергетичні Послуги» (YASNO)',
        taxId: '12345678',
        amount: '612.00'
      });
    } else if (testType === 'p2p') {
      onScanResult({
        iban: 'UA9385299648398339787614562',
        name: 'Олександр М.',
        taxId: '3344556677',
        amount: '350.00'
      });
    } else {
      onScanResult({
        iban: 'UA09305299648398339787614562',
        name: 'Фонд «Повернись живим» (ЗСУ)',
        taxId: '38438438',
        amount: '500.00'
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-between p-6 animate-fadeIn">
      {/* Top Bar */}
      <div className="w-full max-w-[440px] flex justify-between items-center text-white pt-2">
        <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
          <QrCode size={18} className="text-purple-400" /> Сканер QR / Штрихкоду НБУ
        </span>
        <button onClick={onClose} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition">
          <X size={20} />
        </button>
      </div>

      {/* Camera Viewfinder Box */}
      <div className="w-72 h-72 border-2 border-purple-500 rounded-3xl relative flex flex-col items-center justify-center overflow-hidden bg-purple-950/20 shadow-2xl shadow-purple-500/20">
        <div className="absolute inset-x-0 top-0 h-1 bg-purple-400 shadow-lg shadow-purple-500 animate-pulse" />
        <Camera size={48} className="text-purple-400/50 mb-2" />
        <span className="text-xs text-purple-300 font-mono">Наведіть камеру на QR-код</span>
      </div>

      {/* Preset Test Scans */}
      <div className="w-full max-w-[440px] space-y-2">
        <div className="text-[11px] text-gray-400 text-center font-medium">Симуляція сканування квитанції:</div>
        
        <div className="grid grid-cols-3 gap-2">
          <button 
            onClick={() => handleSimulateScan('utility')}
            className="py-2.5 px-2 bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/40 text-purple-200 rounded-xl text-[11px] font-bold transition flex flex-col items-center gap-1"
          >
            <span>QR Квитанції</span>
            <span className="text-[9px] opacity-75 font-mono">YASNO 612₴</span>
          </button>

          <button 
            onClick={() => handleSimulateScan('p2p')}
            className="py-2.5 px-2 bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-200 rounded-xl text-[11px] font-bold transition flex flex-col items-center gap-1"
          >
            <span>P2P IBAN</span>
            <span className="text-[9px] opacity-75 font-mono">350₴</span>
          </button>

          <button 
            onClick={() => handleSimulateScan('army')}
            className="py-2.5 px-2 bg-amber-600/30 hover:bg-amber-600/50 border border-amber-500/40 text-amber-200 rounded-xl text-[11px] font-bold transition flex flex-col items-center gap-1"
          >
            <span>Донат ЗСУ</span>
            <span className="text-[9px] opacity-75 font-mono">500₴</span>
          </button>
        </div>
      </div>
    </div>
  );
};
