import React, { useState } from 'react';
import { X, Download, ShieldCheck, FileText, ArrowUpRight, ArrowDownLeft, Share2, CloudUpload, Loader2, ExternalLink, FolderUp } from 'lucide-react';
import { Transaction, UserProfile } from '../types';
import { getAccessToken, googleSignIn } from '../lib/firebase';
import { uploadReceiptToDrive } from '../lib/driveService';
import { openGooglePicker, PickedGoogleDriveFile } from '../lib/pickerService';

import html2pdf from 'html2pdf.js';

interface TransactionModalProps {
  tx: Transaction | null;
  profile: UserProfile;
  onClose: () => void;
  openInstallmentModal?: (tx: Transaction) => void;
  showToast: (msg: string) => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  tx,
  profile,
  onClose,
  openInstallmentModal,
  showToast
}) => {
  if (!tx) return null;

  const [isUploadingToDrive, setIsUploadingToDrive] = useState(false);
  const [driveWebLink, setDriveWebLink] = useState<string | null>(null);
  const [attachedDriveFile, setAttachedDriveFile] = useState<PickedGoogleDriveFile | null>(null);

  const handleAttachPickerDocument = async () => {
    try {
      showToast("Відкриття Google Picker...");
      const file = await openGooglePicker({
        title: `Оберіть підтверджуючий документ для транзакції № ${tx.id}`
      });
      if (file) {
        setAttachedDriveFile(file);
        showToast(`Документ «${file.name}» прикріплено до платежу!`);
      }
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Помилка роботи Google Picker");
    }
  };

  const handleUploadReceiptToDrive = async () => {
    let token = getAccessToken();
    if (!token) {
      try {
        const res = await googleSignIn();
        if (res) {
          token = res.accessToken;
        }
      } catch (err: any) {
        showToast("Помилка підключення Google Drive: " + err.message);
        return;
      }
    }

    if (!token) return;

    setIsUploadingToDrive(true);
    try {
      const file = await uploadReceiptToDrive(token, tx, profile);
      showToast(`Чек № ${tx.id} збережено у вашому Google Drive!`);
      if (file.webViewLink) {
        setDriveWebLink(file.webViewLink);
      }
    } catch (err: any) {
      showToast("Помилка завантаження на Google Drive: " + err.message);
    } finally {
      setIsUploadingToDrive(false);
    }
  };

  const downloadOfficialPDFReceipt = () => {
    const isIbanTx = tx.category.toLowerCase().includes('iban') || !!tx.recipientIban || tx.title.toLowerCase().includes('iban');

    const htmlContent = `
      <div id="receipt-container" style="font-family: 'Helvetica Neue', Arial, sans-serif; padding: 40px; color: #111; line-height: 1.5; background: #fff; max-width: 800px; margin: 0 auto; box-sizing: border-box;">
        <div style="border-bottom: 2px solid #2563EB; padding-bottom: 15px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-start;">
          <div>
            <div style="font-size: 26px; font-weight: 900; letter-spacing: -1px; color: #4F46E5;">NE•OBANK</div>
            <div style="font-size: 11px; color: #555; margin-top: 4px;">
              <b>АТ «НЕО БАНК АПП»</b> | МФО: 300001 | ЄДРПОУ: 44091238<br>
              Ліцензія НБУ №302 від 10.10.2018 р. | Учасник Фонду гарантування вкладів (ФГВФО)
            </div>
          </div>
          <div style="border: 2px dashed #4F46E5; color: #4F46E5; padding: 10px 15px; border-radius: 8px; font-size: 11px; text-align: center; font-weight: bold; background: #EEF2FF;">
            ОФІЦІЙНА КВИТАНЦІЯ<br>СПЛАЧЕНО УСПІШНО<br>ПРОВЕДЕНО СЕП НБУ
          </div>
        </div>

        <div style="margin-bottom: 20px; border-bottom: 1px solid #E5E7EB; padding-bottom: 10px;">
          <div style="font-size: 20px; font-weight: 800; text-transform: uppercase; color: #111827;">Квитанція № ${tx.id}</div>
          <div style="font-size: 12px; color: #6B7280; margin-top: 4px;">Дата та час операції: ${tx.date} | Код авторизації: AUTH-${Math.floor(100000 + Math.random() * 900000)}</div>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <tr><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; color: #4B5563; width: 42%; font-weight: 500;">Платник (ПІБ):</td><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; font-weight: 600; text-align: right; color: #111827; word-break: break-all;">${profile.fullName}</td></tr>
          <tr><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; color: #4B5563; width: 42%; font-weight: 500;">РНОКПП / ІПН Платника:</td><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; font-weight: 600; text-align: right; color: #111827; word-break: break-all;">${profile.taxId}</td></tr>
          <tr><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; color: #4B5563; width: 42%; font-weight: 500;">Номер картки / IBAN платника:</td><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; font-weight: 600; text-align: right; color: #111827; word-break: break-all;">${profile.iban}</td></tr>
          <tr><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; color: #4B5563; width: 42%; font-weight: 500;">Отримувач / Назва:</td><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; font-weight: 600; text-align: right; color: #111827; word-break: break-all;">${tx.title}</td></tr>
          ${tx.recipientIban ? `<tr><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; color: #4B5563; width: 42%; font-weight: 500;">IBAN Отримувача:</td><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; font-weight: 600; text-align: right; color: #111827; word-break: break-all;">${tx.recipientIban}</td></tr>` : ''}
          ${tx.recipientTaxId ? `<tr><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; color: #4B5563; width: 42%; font-weight: 500;">ЄДРПОУ / ІПН Отримувача:</td><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; font-weight: 600; text-align: right; color: #111827; word-break: break-all;">${tx.recipientTaxId}</td></tr>` : ''}
          <tr><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; color: #4B5563; width: 42%; font-weight: 500;">Призначення платежу:</td><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; font-weight: 600; text-align: right; color: #111827; word-break: break-all;">${tx.details || tx.title}</td></tr>
          <tr><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; color: #4B5563; width: 42%; font-weight: 500;">Категорія транзакції:</td><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; font-weight: 600; text-align: right; color: #111827; word-break: break-all;">${tx.category}</td></tr>
          <tr><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; color: #4B5563; width: 42%; font-weight: 500;">Статус розрахунку:</td><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; font-weight: 600; text-align: right; color: #059669; word-break: break-all;">Проведено (Виконано 100%)</td></tr>
          <tr><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; color: #4B5563; width: 42%; font-weight: 500;">Комісія банку:</td><td style="padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; font-weight: 600; text-align: right; color: #111827; word-break: break-all;">0.00 UAH</td></tr>
          <tr style="background: #F9FAFB; border-top: 2px solid #111827; border-bottom: 2px solid #111827;">
            <td style="padding: 10px 8px; font-size: 17px; font-weight: 800; color: #4B5563; width: 42%;">Сума платежу:</td>
            <td style="padding: 10px 8px; font-size: 17px; font-weight: 800; text-align: right; color: #111827;">${Math.abs(tx.amount).toFixed(2)} UAH</td>
          </tr>
        </table>

        ${isIbanTx ? `
        <div style="background: #FFFBEB; border: 1px solid #FCD34D; border-radius: 8px; padding: 12px; font-size: 11.5px; color: #92400E; margin-bottom: 20px; line-height: 1.4;">
          <b>Примітка щодо міжбанківського переказу:</b><br>
          * Зарахування коштів на рахунок/картку одержувача залежить від банку отримувача — від моментального зарахування до 3-х робочих днів (до 72 годин) відповідно до регламенту СЕП НБУ.
        </div>
        ` : ''}

        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 15px; font-size: 11px; font-family: monospace; color: #334155; position: relative;">
          <b>Кваліфікований електронний підпис та печатка банку (КЕП):</b><br>
          Підписувач: АТ «НЕО БАНК АПП» (Система електронних платежів НБУ)<br>
          Сертифікат КЕП: № 4F82A0938529964839833978<br>
          Хеш SHA-256: ${Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2)}<br>
          Перевірити справжність: https://neobank.app/verify/${tx.id}
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 25px; padding-top: 15px; border-top: 1px solid #E2E8F0; font-size: 12px;">
          <div>
            <div><b>Головний бухгалтер:</b> Ткаченко О. М.</div>
            <div style="font-size: 10px; color: #666; margin-top: 2px;">Електронно підписано кваліфікованим ключем</div>
          </div>
          <div style="width: 90px; height: 90px; border: 3px double #4F46E5; border-radius: 50%; color: #4F46E5; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 8px; text-align: center; font-weight: bold; transform: rotate(-8deg);">
            <span>АТ «НЕО БАНК»</span>
            <span style="font-size: 6px; margin: 2px 0;">ДЛЯ КВИТАНЦІЙ</span>
            <span>№ 44091238</span>
          </div>
        </div>

        <div style="margin-top: 30px; font-size: 10.5px; color: #9CA3AF; text-align: center; border-top: 1px dashed #E5E7EB; padding-top: 12px;">
          Квитанція є офіційним розрахунковим документом згідно з Законом України «Про платіжні послуги».<br>
          Цілодобова підтримка: 0 800 300 800 | support@neobank.app
        </div>
      </div>
    `;

    const wrapper = document.createElement('div');
    wrapper.innerHTML = htmlContent;
    
    showToast("Формування PDF-квитанції...");

    html2pdf().set({
      margin: [10, 10, 10, 10],
      filename: `Квитанція_${tx.id}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    }).from(wrapper).save().then(() => {
      showToast("Квитанцію успішно завантажено на пристрій!");
    }).catch((err: any) => {
      showToast("Помилка генерації PDF: " + err.message);
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
      <div className="w-full max-w-[440px] bg-[#18181E] rounded-t-3xl sm:rounded-3xl border border-white/10 p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-white/10 pb-3">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck size={16} className="text-purple-400" /> Деталі операції
          </div>
          <button onClick={onClose} className="p-1 bg-white/5 rounded-full text-gray-400 hover:text-white transition">
            <X size={18} />
          </button>
        </div>

        {/* Amount & Title */}
        <div className="text-center py-2 space-y-1">
          <div className={`p-3 rounded-full inline-block ${tx.amount > 0 ? 'bg-green-500/10 text-green-400' : 'bg-purple-500/10 text-purple-400'}`}>
            {tx.amount > 0 ? <ArrowDownLeft size={24} /> : <ArrowUpRight size={24} />}
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {tx.amount > 0 ? '+' : ''}{tx.amount.toFixed(2)} ₴
          </div>
          <div className="text-xs font-bold text-white">{tx.title}</div>
          <div className="text-[11px] text-gray-400">{tx.category}</div>
        </div>

        {/* Technical Details Grid */}
        <div className="bg-black/40 p-3.5 rounded-2xl border border-white/5 space-y-2 text-xs font-mono">
          <div className="flex justify-between">
            <span className="text-gray-500">Номер квитанції:</span>
            <span className="text-purple-300 font-bold">{tx.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Статус:</span>
            <span className="text-green-400 font-bold">УСПІШНО (SUCCESS)</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Дата та час:</span>
            <span className="text-gray-200">{tx.date}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Місце:</span>
            <span className="text-gray-200">{tx.location}</span>
          </div>
          <div className="flex justify-between border-t border-white/5 pt-2">
            <span className="text-gray-500">Деталі:</span>
            <span className="text-right text-gray-300">{tx.details}</span>
          </div>
        </div>

        {/* Installments Option if eligible */}
        {tx.isInstallmentEligible && openInstallmentModal && (
          <button 
            onClick={() => openInstallmentModal(tx)}
            className="w-full py-2.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
          >
            Перевести в Покупку частинами (під 0%)
          </button>
        )}

        {/* Download & Drive Buttons */}
        <div className="space-y-2">
          <button 
            onClick={downloadOfficialPDFReceipt}
            className="w-full py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-purple-600/30 uppercase tracking-wider"
          >
            <Download size={16} /> Завантажити Офіційний Чек з Печаткою
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button 
              onClick={handleUploadReceiptToDrive}
              disabled={isUploadingToDrive}
              className="w-full py-3 bg-[#1E293B] hover:bg-[#334155] border border-blue-500/30 text-blue-300 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {isUploadingToDrive ? (
                <Loader2 size={16} className="animate-spin text-blue-400" />
              ) : (
                <CloudUpload size={16} className="text-blue-400" />
              )}
              <span>{isUploadingToDrive ? 'Збереження...' : 'Зберегти в Drive'}</span>
            </button>

            <button 
              onClick={handleAttachPickerDocument}
              className="w-full py-3 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition"
              title="Прикріпити документ або чек з Google Drive через Google Picker"
            >
              <FolderUp size={16} className="text-purple-400" />
              <span>Обрати з Drive</span>
            </button>
          </div>

          {attachedDriveFile && (
            <div className="p-3 bg-purple-950/40 border border-purple-500/30 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 truncate">
                <FolderUp size={16} className="text-purple-400 shrink-0" />
                <div className="truncate">
                  <div className="font-bold text-white truncate">{attachedDriveFile.name}</div>
                  <div className="text-[10px] text-purple-300 font-mono">Прикріплений документ (Picker)</div>
                </div>
              </div>
              <a 
                href={attachedDriveFile.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 bg-purple-600 text-white rounded-lg hover:bg-purple-500 transition shrink-0"
              >
                <ExternalLink size={12} />
              </a>
            </div>
          )}

          {driveWebLink && (
            <a 
              href={driveWebLink} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full py-2 bg-blue-600/20 text-blue-300 border border-blue-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-blue-600/30 transition"
            >
              <ExternalLink size={14} /> Переглянути на Google Drive
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
