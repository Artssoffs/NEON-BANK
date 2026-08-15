import React, { useState } from 'react';
import { 
  FileText, ShieldCheck, CheckCircle2, AlertTriangle, Cpu, RefreshCw, 
  Download, Eye, EyeOff, Lock, Copy, Check, Sparkles, Building2, 
  QrCode, Search, Server, FileCode, Award, Share2, Layers, Key
} from 'lucide-react';
import { showHtml2PdfReceipt } from '../lib/driveService';

interface QesReceiptsModuleProps {
  showToast: (msg: string) => void;
}

export interface QesReceipt {
  id: string;
  docNumber: string;
  title: string;
  provider: string;
  edrpou: string;
  iban: string;
  amount: number;
  date: string;
  status: 'valid' | 'testing' | 'revoked';
  qesType: 'CAdES' | 'XAdES' | 'PAdES' | 'DiiaSignature';
  knedpProvider: 'КНЕДП «Дія»' | 'АЦСК ІДД ДПС' | 'КНЕДП НБУ' | 'ПриватБанк КНЕДП';
  signatoryName: string;
  signatoryPosition: string;
  signatoryOrg: string;
  tspTimestamp: string;
  ocspStatus: 'Good' | 'Revoked' | 'Unknown';
  isoStandard: 'ISO 20022 (pain.001.001.09)' | 'ISO 20022 (camt.053.001.08)';
  meterReadings?: string;
  accountNo: string;
  address: string;
}

const INITIAL_MOCK_RECEIPTS: QesReceipt[] = [
  {
    id: 'QES-2026-9901',
    docNumber: 'SEP-UA-88392019',
    title: 'Оплата за водопостачання та водовідведення',
    provider: 'ПрАТ «АК «Київводоканал»',
    edrpou: '03361780',
    iban: 'UA893000010000026003574503010',
    amount: 284.50,
    date: '12.08.2026 14:22:05',
    status: 'valid',
    qesType: 'PAdES',
    knedpProvider: 'КНЕДП «Дія»',
    signatoryName: 'Ковальчук Олена Василівна',
    signatoryPosition: 'Головний бухгалтер',
    signatoryOrg: 'ПрАТ «АК «Київводоканал»',
    tspTimestamp: '12.08.2026 14:22:06 UTC+2 (Часова позначка RFC 3161)',
    ocspStatus: 'Good',
    isoStandard: 'ISO 20022 (pain.001.001.09)',
    meterReadings: 'Холодна вода: 142 м³ (різниця +6 м³)',
    accountNo: '99887712',
    address: 'м. Київ, вул. Хрещатик 12, кв. 45'
  },
  {
    id: 'QES-2026-9902',
    docNumber: 'SEP-UA-77120044',
    title: 'Електроенергія (YASNO)',
    provider: 'ТОВ «Київські енергетичні послуги»',
    edrpou: '42206328',
    iban: 'UA443000010000026001122334455',
    amount: 612.00,
    date: '10.08.2026 09:15:30',
    status: 'valid',
    qesType: 'CAdES',
    knedpProvider: 'АЦСК ІДД ДПС',
    signatoryName: 'Мельник Дмитро Олександрович',
    signatoryPosition: 'Начальник фінансового відділу',
    signatoryOrg: 'ТОВ «Київські енергетичні послуги»',
    tspTimestamp: '10.08.2026 09:15:31 UTC+2',
    ocspStatus: 'Good',
    isoStandard: 'ISO 20022 (camt.053.001.08)',
    meterReadings: 'День: 2150 кВт·год / Ніч: 1140 кВт·год',
    accountNo: '77210045',
    address: 'м. Київ, вул. Хрещатик 12, кв. 45'
  },
  {
    id: 'QES-2026-9903',
    docNumber: 'SEP-UA-55443322',
    title: 'Штраф ПДР (Камера автофіксації)',
    provider: 'Департамент патрульної поліції НПУ',
    edrpou: '40108646',
    iban: 'UA123000010000031118888000111',
    amount: 340.00,
    date: '05.08.2026 18:40:12',
    status: 'valid',
    qesType: 'DiiaSignature',
    knedpProvider: 'КНЕДП «Дія»',
    signatoryName: 'Капітан поліції Шевченко А. М.',
    signatoryPosition: 'Інспектор ДПП',
    signatoryOrg: 'Національна поліція України',
    tspTimestamp: '05.08.2026 18:40:14 UTC+2',
    ocspStatus: 'Good',
    isoStandard: 'ISO 20022 (pain.001.001.09)',
    accountNo: '3-АБ-990123',
    address: 'м. Київ, Столичне шосе 45'
  }
];

export const QesReceiptsModule: React.FC<QesReceiptsModuleProps> = ({ showToast }) => {
  const [activeSubTab, setActiveSubTab] = useState<'receipts' | 'ocr' | 'sandbox' | 'diia'>('receipts');
  const [receipts, setReceipts] = useState<QesReceipt[]>(INITIAL_MOCK_RECEIPTS);
  const [selectedReceipt, setSelectedReceipt] = useState<QesReceipt | null>(INITIAL_MOCK_RECEIPTS[0]);
  const [maskVipData, setMaskVipData] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // OCR Simulator state
  const [ocrText, setOcrText] = useState('');
  const [ocrParsedData, setOcrParsedData] = useState<any | null>(null);
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);

  // Sandbox Generator state
  const [sandboxAmount, setSandboxAmount] = useState('450.00');
  const [sandboxProvider, setSandboxProvider] = useState('ТОВ «Львівводоканал»');
  const [sandboxIban, setSandboxIban] = useState('UA333000010000026009988776655');
  const [sandboxEdrpou, setSandboxEdrpou] = useState('03348941');
  const [sandboxStatusEmulation, setSandboxStatusEmulation] = useState<'200_SUCCESS' | '402_INVALID_ACC' | '503_TIMEOUT'>('200_SUCCESS');
  const [generatedIsoXml, setGeneratedIsoXml] = useState<string | null>(null);

  // Diia.Signature Simulation
  const [diiaLimitAmount, setDiiaLimitAmount] = useState('150000');
  const [isDiiaSigning, setIsDiiaSigning] = useState(false);
  const [diiaSignSuccess, setDiiaSignSuccess] = useState(false);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    showToast(`${label} скопійовано!`);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // OCR Processing Simulation for Paper Receipts
  const handleSimulateOcr = () => {
    setIsOcrProcessing(true);
    setOcrParsedData(null);
    setTimeout(() => {
      setIsOcrProcessing(false);
      setOcrParsedData({
        provider: 'ОСББ «Сонячний-Київ 2026»',
        edrpou: '38910245',
        iban: 'UA613000010000026001234567890',
        accountNo: 'ОСББ-45/12',
        amountDue: 1850.00,
        meterGas: '412 м³',
        meterWater: '198 м³',
        mfo: '300001 (СЕП НБУ)',
        qesHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
      });
      showToast("OCR Парсер успішно розпізнав IBAN та КЕП метадані!");
    }, 1200);
  };

  // Generate ISO 20022 Test Receipt
  const handleGenerateSandboxReceipt = () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pain.001.001.09">
  <CstmrCdtTrfInitn>
    <GrpHdr>
      <MsgId>NEOBANK-SEP-${Date.now()}</MsgId>
      <CreDtTm>${new Date().toISOString()}</CreDtTm>
      <NbOfTxs>1</NbOfTxs>
      <InitgPty><Nm>NE•OBANK SANDBOX ENGINE</Nm></InitgPty>
    </GrpHdr>
    <PmtInf>
      <PmtInfId>TEST-EPD-2026</PmtInfId>
      <PmtMtd>TRF</PmtMtd>
      <Dbtr><Nm>Соколов Артем Сергійович</Nm></Dbtr>
      <Cdtr><Nm>${sandboxProvider}</Nm></Cdtr>
      <CdtrAgt><FinInstnId><CLRHMMId>300001</CLRHMMId></FinInstnId></CdtrAgt>
      <CdtrAcct><Id><IBAN>${sandboxIban}</IBAN></Id></CdtrAcct>
      <Amt><InstdAmt Ccy="UAH">${sandboxAmount}</InstdAmt></Amt>
      <RmtInf><Ustrd>Оплата за послуги ЕДРПОУ ${sandboxEdrpou} (КЕП ДСТУ 4145-2002)</Ustrd></RmtInf>
    </PmtInf>
  </CstmrCdtTrfInitn>
  <QES_Signature>
    <CryptoStandard>ДСТУ 4145-2002 / GOST 34.311</CryptoStandard>
    <CertificateIssuer>КНЕДП ЦЗО Мінцифри (ТЕСТОВИЙ КЛЮЧ)</CertificateIssuer>
    <TSP_TimeStamp>${new Date().toLocaleString('uk-UA')} RFC 3161</TSP_TimeStamp>
  </QES_Signature>
</Document>`;

    setGeneratedIsoXml(xml);

    // Create & prepend new mock receipt
    const newReceipt: QesReceipt = {
      id: `QES-MOCK-${Math.floor(1000 + Math.random() * 9000)}`,
      docNumber: `MOCK-ISO-${Math.floor(10000 + Math.random() * 90000)}`,
      title: `Тестова квитанція: ${sandboxProvider}`,
      provider: sandboxProvider,
      edrpou: sandboxEdrpou,
      iban: sandboxIban,
      amount: parseFloat(sandboxAmount) || 100,
      date: new Date().toLocaleString('uk-UA'),
      status: 'testing',
      qesType: 'XAdES',
      knedpProvider: 'КНЕДП «Дія»',
      signatoryName: 'Тестовий КЕП Розробника',
      signatoryPosition: 'Sandbox Test Signer',
      signatoryOrg: sandboxProvider,
      tspTimestamp: `${new Date().toLocaleString('uk-UA')} (Sandbox TSP)`,
      ocspStatus: 'Good',
      isoStandard: 'ISO 20022 (pain.001.001.09)',
      accountNo: 'SANDBOX-8890',
      address: 'м. Київ, Тестовий масив 1'
    };

    setReceipts([newReceipt, ...receipts]);
    setSelectedReceipt(newReceipt);
    showToast("Згенеровано 100% сумісну ISO 20022 тестову квитанцію з КЕП!");
  };

  // Diia.Signature Simulation Flow
  const handleDiiaSign = () => {
    setIsDiiaSigning(true);
    setDiiaSignSuccess(false);
    setTimeout(() => {
      setIsDiiaSigning(false);
      setDiiaSignSuccess(true);
      showToast("Дія.Підпис успішно верифіковано через КНЕДП Мінцифри!");
    }, 1500);
  };

  return (
    <div className="bg-[#12121A] border border-white/10 rounded-3xl p-5 md:p-6 space-y-6 shadow-2xl">
      {/* MODULE HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl text-white shadow-lg shadow-purple-600/30">
              <ShieldCheck size={22} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-white tracking-wide font-sans flex items-center gap-2">
                Умні Локальні Квитанції & КЕП Верифікатор
                <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-full font-mono">
                  ДСТУ 4145-2002 • ISO 20022
                </span>
              </h2>
              <p className="text-xs text-gray-400">
                Автоматична перевірка електронних цифрових підписів (КНЕДП «Дія», ДПС, НБУ) та інтеграція з білінгами України
              </p>
            </div>
          </div>
        </div>

        {/* SUB-TABS NAVIGATION */}
        <div className="flex items-center gap-1.5 bg-black/40 p-1.5 rounded-2xl border border-white/10 overflow-x-auto">
          {[
            { id: 'receipts', label: 'Квитанції КЕП', icon: FileText },
            { id: 'ocr', label: 'OCR Парсер', icon: QrCode },
            { id: 'sandbox', label: 'Sandbox (ISO 20022)', icon: Cpu },
            { id: 'diia', label: 'Дія.Підпис', icon: Award }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 ${
                  isActive 
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30 font-bold' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={14} /> {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: RECEIPTS & QES VERIFIER */}
      {activeSubTab === 'receipts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* RECEIPTS LIST (4 Cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex justify-between items-center text-xs text-gray-400 font-semibold px-1">
              <span>Реєстр квитанцій СЕП НБУ ({receipts.length})</span>
              <span className="text-[10px] text-green-400 flex items-center gap-1">
                <CheckCircle2 size={12} /> OCSP Онлайн
              </span>
            </div>

            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {receipts.map((rc) => {
                const isSelected = selectedReceipt?.id === rc.id;
                return (
                  <div
                    key={rc.id}
                    onClick={() => setSelectedReceipt(rc)}
                    className={`p-3.5 rounded-2xl border transition cursor-pointer ${
                      isSelected 
                        ? 'bg-purple-950/40 border-purple-500/50 shadow-lg shadow-purple-900/20' 
                        : 'bg-black/30 border-white/5 hover:bg-black/50 hover:border-white/20'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1.5">
                      <span className="text-xs font-bold text-white line-clamp-1">{rc.title}</span>
                      <span className="text-xs font-bold font-mono text-purple-300">
                        {rc.amount.toFixed(2)} ₴
                      </span>
                    </div>

                    <div className="text-[11px] text-gray-400 line-clamp-1 mb-2">{rc.provider}</div>

                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-gray-500">{rc.date}</span>
                      <span className={`px-2 py-0.5 rounded-full border ${
                        rc.status === 'valid' 
                          ? 'bg-green-500/10 text-green-400 border-green-500/30' 
                          : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                      }`}>
                        {rc.status === 'valid' ? '✓ КЕП Дійсний' : '⚡ Sandbox Тест'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RECEIPT DETAIL VIEWER (7 Cols) */}
          {selectedReceipt ? (
            <div className="lg:col-span-7 bg-black/40 border border-white/10 rounded-3xl p-5 space-y-5">
              {/* DETAIL HEADER & VIP MASKING */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <span className="text-[10px] text-purple-400 font-mono font-bold uppercase tracking-wider block">
                    {selectedReceipt.docNumber} • {selectedReceipt.isoStandard}
                  </span>
                  <h3 className="text-base font-bold text-white font-sans">{selectedReceipt.title}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setMaskVipData(!maskVipData)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 ${
                      maskVipData 
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' 
                        : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {maskVipData ? <EyeOff size={14} /> : <Eye size={14} />}
                    {maskVipData ? 'VIP Маскування увімкнено' : 'Маскувати дані'}
                  </button>

                  <button
                    onClick={() => showHtml2PdfReceipt(selectedReceipt, maskVipData)}
                    className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-xs transition flex items-center gap-1 shadow shadow-purple-600/30"
                  >
                    <Download size={14} /> PDF Чек
                  </button>
                </div>
              </div>

              {/* QES CRYPTO STAMP BADGE */}
              <div className="bg-gradient-to-r from-emerald-950/60 via-teal-950/40 to-slate-900 border border-emerald-500/40 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                    <ShieldCheck size={18} />
                    <span>ЮРИДИЧНА СИЛА ПІДТВЕРДЖЕНА (Закон України «Про ЕДУ»)</span>
                  </div>
                  <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
                    {selectedReceipt.qesType}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] text-gray-300 font-mono pt-1">
                  <div>
                    <span className="text-gray-500 block">КНЕДП Надавач:</span>
                    <span className="font-bold text-white">{selectedReceipt.knedpProvider}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Підписант КЕП:</span>
                    <span className="font-bold text-emerald-300">{selectedReceipt.signatoryName}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Посада & Організація:</span>
                    <span className="text-gray-200">{selectedReceipt.signatoryPosition}, {selectedReceipt.signatoryOrg}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Штамп часу TSP (RFC 3161):</span>
                    <span className="text-gray-200">{selectedReceipt.tspTimestamp}</span>
                  </div>
                </div>
              </div>

              {/* PAYMENT DETAILS GRID */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-black/50 p-3 rounded-2xl border border-white/5 space-y-1">
                  <span className="text-gray-500 text-[10px] block">Отримувач / Провайдер:</span>
                  <div className="font-bold text-white">{selectedReceipt.provider}</div>
                  <div className="text-[11px] font-mono text-gray-400">ЄДРПОУ: {selectedReceipt.edrpou}</div>
                </div>

                <div className="bg-black/50 p-3 rounded-2xl border border-white/5 space-y-1">
                  <span className="text-gray-500 text-[10px] block">Сума платежу:</span>
                  <div className="text-base font-extrabold text-purple-300 font-mono">
                    {selectedReceipt.amount.toFixed(2)} ₴
                  </div>
                  <div className="text-[10px] text-green-400 font-mono">Комісія: 0.00 ₴ (СЕП 24/7)</div>
                </div>

                <div className="bg-black/50 p-3 rounded-2xl border border-white/5 space-y-1 col-span-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500 text-[10px]">IBAN Отримувача (UA27):</span>
                    <button 
                      onClick={() => handleCopy(selectedReceipt.iban, 'IBAN')}
                      className="text-purple-400 hover:text-purple-300 text-[11px] flex items-center gap-1 font-sans"
                    >
                      {copiedText === 'IBAN' ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
                      {copiedText === 'IBAN' ? 'Скопійовано' : 'Копіювати'}
                    </button>
                  </div>
                  <div className="font-mono text-white text-xs font-bold break-all">
                    {maskVipData ? 'UA893000010000•••••••••••••••' : selectedReceipt.iban}
                  </div>
                </div>

                {selectedReceipt.meterReadings && (
                  <div className="bg-purple-950/30 p-3 rounded-2xl border border-purple-500/30 col-span-2 space-y-1">
                    <span className="text-purple-300 text-[10px] font-bold block">Показники лічильників:</span>
                    <div className="text-white text-xs font-mono font-bold">{selectedReceipt.meterReadings}</div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="lg:col-span-7 flex flex-col items-center justify-center p-12 text-gray-500 text-xs">
              Оберіть квитанцію зі списку для перегляду КЕП та деталізації.
            </div>
          )}
        </div>
      )}

      {/* TAB 2: OCR BILL PARSER */}
      {activeSubTab === 'ocr' && (
        <div className="space-y-5">
          <div className="bg-black/40 border border-white/10 rounded-3xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <QrCode size={18} className="text-purple-400" />
              ШІ-OCR Двигун розпізнавання локальних паперових квитанцій
            </h3>
            <p className="text-xs text-gray-400">
              Завантажте фото або скан-копію паперової квитанції ОСББ, ЖЕК або місцевого водоканалу/газу. 
              Система витягне IBAN, ЄДРПОУ, МФО, лицевий рахунок та показники лічильника.
            </p>

            <div className="flex flex-col md:flex-row gap-3">
              <button
                onClick={handleSimulateOcr}
                disabled={isOcrProcessing}
                className="px-5 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-2xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30"
              >
                {isOcrProcessing ? <RefreshCw size={16} className="animate-spin" /> : <Search size={16} />}
                {isOcrProcessing ? 'Сканування та розпізнавання...' : 'Запустити OCR Сканування Тестової Квитанції'}
              </button>
            </div>

            {/* OCR PARSED RESULT DISPLAY */}
            {ocrParsedData && (
              <div className="mt-4 p-4 bg-purple-950/30 border border-purple-500/40 rounded-2xl space-y-3 animate-fadeIn">
                <div className="flex items-center gap-2 text-purple-300 font-bold text-xs">
                  <CheckCircle2 size={16} className="text-green-400" />
                  Результат OCR розпізнавання (Валідація IBAN UA27 пройшла успішно)
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                  <div className="bg-black/50 p-2.5 rounded-xl border border-white/5">
                    <span className="text-gray-400 block text-[10px]">Організація:</span>
                    <span className="font-bold text-white">{ocrParsedData.provider}</span>
                  </div>
                  <div className="bg-black/50 p-2.5 rounded-xl border border-white/5">
                    <span className="text-gray-400 block text-[10px]">ЄДРПОУ / МФО:</span>
                    <span className="font-bold text-white">{ocrParsedData.edrpou} / {ocrParsedData.mfo}</span>
                  </div>
                  <div className="bg-black/50 p-2.5 rounded-xl border border-white/5 col-span-2">
                    <span className="text-gray-400 block text-[10px]">Розпізнаний IBAN:</span>
                    <span className="font-bold text-purple-300 break-all">{ocrParsedData.iban}</span>
                  </div>
                  <div className="bg-black/50 p-2.5 rounded-xl border border-white/5">
                    <span className="text-gray-400 block text-[10px]">Показник Газу:</span>
                    <span className="font-bold text-emerald-300">{ocrParsedData.meterGas}</span>
                  </div>
                  <div className="bg-black/50 p-2.5 rounded-xl border border-white/5">
                    <span className="text-gray-400 block text-[10px]">Показник Води:</span>
                    <span className="font-bold text-emerald-300">{ocrParsedData.meterWater}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SANDBOX ISO 20022 GENERATOR */}
      {activeSubTab === 'sandbox' && (
        <div className="space-y-5">
          <div className="bg-black/40 border border-white/10 rounded-3xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Cpu size={18} className="text-purple-400" />
              Sandbox Модуль: Генератор Тестових Квитанцій СЕП НБУ (ISO 20022)
            </h3>
            <p className="text-xs text-gray-400">
              Створюйте 100% валідні за структурою XML/JSON та PDF квитанції для Unit та Load тестування білінгів
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-gray-300 font-semibold block mb-1">Постачальник послуги</label>
                <input 
                  type="text"
                  value={sandboxProvider}
                  onChange={(e) => setSandboxProvider(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl p-2.5 text-white"
                />
              </div>
              <div>
                <label className="text-gray-300 font-semibold block mb-1">ЄДРПОУ Постачальника</label>
                <input 
                  type="text"
                  value={sandboxEdrpou}
                  onChange={(e) => setSandboxEdrpou(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl p-2.5 text-white"
                />
              </div>
              <div>
                <label className="text-gray-300 font-semibold block mb-1">Сума (₴)</label>
                <input 
                  type="text"
                  value={sandboxAmount}
                  onChange={(e) => setSandboxAmount(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded-xl p-2.5 text-white"
                />
              </div>
            </div>

            <button
              onClick={handleGenerateSandboxReceipt}
              className="px-5 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 text-white font-bold rounded-2xl text-xs transition flex items-center gap-2 shadow-lg shadow-purple-600/30"
            >
              <Sparkles size={16} /> Згенерувати Тестовий ISO 20022 XML + КЕП
            </button>

            {generatedIsoXml && (
              <div className="mt-4 p-3 bg-black/80 border border-white/10 rounded-2xl space-y-2">
                <div className="flex justify-between items-center text-xs font-mono text-purple-300">
                  <span>ISO 20022 pain.001.001.09 Payload (Sandbox Valid)</span>
                  <button 
                    onClick={() => handleCopy(generatedIsoXml, 'XML Payload')}
                    className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
                  >
                    <Copy size={12} /> Копіювати XML
                  </button>
                </div>
                <pre className="text-[10px] font-mono text-emerald-400 overflow-x-auto p-2 bg-black/50 rounded-xl max-h-48">
                  {generatedIsoXml}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: DIIA.SIGNATURE VALIDATOR */}
      {activeSubTab === 'diia' && (
        <div className="bg-black/40 border border-white/10 rounded-3xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <Award size={20} className="text-purple-400" />
            Валідація Дія.Підпис та Погодження Лімітів
          </div>
          <p className="text-xs text-gray-400">
            Сценарій криптографічного підтвердження банківських лімітів та переказів через Дія.Підпис (Біометрія обличчя)
          </p>

          <div className="p-4 bg-purple-950/30 border border-purple-500/30 rounded-2xl space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-300 font-semibold">Запит підтвердження ліміту переказів:</span>
              <span className="font-mono font-bold text-purple-300">{diiaLimitAmount} ₴</span>
            </div>

            <button
              onClick={handleDiiaSign}
              disabled={isDiiaSigning}
              className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 text-white font-bold rounded-2xl text-xs uppercase tracking-wider transition shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2"
            >
              {isDiiaSigning ? <RefreshCw size={16} className="animate-spin" /> : <Key size={16} />}
              {isDiiaSigning ? 'Запит до КНЕДП «Дія»...' : 'Підтвердити за допомогою Дія.Підпис'}
            </button>

            {diiaSignSuccess && (
              <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-xl text-xs text-green-300 flex items-center gap-2 animate-fadeIn">
                <CheckCircle2 size={18} />
                КЕП Дія.Підпис успішно накладено! Часова позначка TSP збережена в аудит-журналі.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
