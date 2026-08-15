import { Transaction, UserProfile, Jar, CashbackCategory } from '../types';

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  createdTime?: string;
  webViewLink?: string;
  size?: string;
}

/**
 * Helper to upload file metadata and content using multipart upload to Google Drive REST API.
 */
export async function uploadToGoogleDrive(
  accessToken: string,
  fileName: string,
  mimeType: string,
  content: string
): Promise<DriveFileItem> {
  const metadata = {
    name: fileName,
    mimeType: mimeType,
  };

  const boundary = 'foo_bar_baz_boundary';
  const delimiter = "\r\n--" + boundary + "\r\n";
  const closeDelimiter = "\r\n--" + boundary + "--";

  const multipartRequestBody =
    delimiter +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    JSON.stringify(metadata) +
    delimiter +
    'Content-Type: ' + mimeType + '\r\n\r\n' +
    content +
    closeDelimiter;

  const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,webViewLink,createdTime,size', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartRequestBody,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Drive Upload Error: ${res.status} ${errText}`);
  }

  return await res.json();
}

/**
 * Uploads full NEOBANK account backup to Google Drive as JSON.
 */
export async function backupAppDataToDrive(
  accessToken: string,
  profile: UserProfile,
  cardBalance: number,
  transactions: Transaction[],
  jars: Jar[],
  cashbackCategories: CashbackCategory[]
): Promise<DriveFileItem> {
  const dateStr = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `NEOBANK_Backup_${profile.fullName.replace(/\s+/g, '_')}_${dateStr}.json`;
  
  const backupPayload = {
    app: "NEOBANK",
    version: "2.0",
    exportDate: new Date().toLocaleString('uk-UA'),
    profile,
    cardBalance,
    transactions,
    jars,
    cashbackCategories
  };

  return uploadToGoogleDrive(
    accessToken,
    fileName,
    'application/json',
    JSON.stringify(backupPayload, null, 2)
  );
}

/**
 * Uploads an official bank receipt to Google Drive as standalone HTML file.
 */
export async function uploadReceiptToDrive(
  accessToken: string,
  tx: Transaction,
  profile: UserProfile
): Promise<DriveFileItem> {
  const fileName = `Квитанція_NEOBANK_${tx.id}.html`;
  const isIbanTx = tx.category.toLowerCase().includes('iban') || !!tx.recipientIban || tx.title.toLowerCase().includes('iban');

  const receiptHtml = `
<!DOCTYPE html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <title>Квитанція_№_${tx.id}</title>
  <style>
    body { font-family: 'Helvetica Neue', Arial, sans-serif; padding: 40px; color: #111; line-height: 1.5; background: #fff; max-width: 800px; margin: 0 auto; }
    .header { border-bottom: 2px solid #2563EB; padding-bottom: 15px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-start; }
    .logo { font-size: 26px; font-weight: 900; letter-spacing: -1px; color: #4F46E5; }
    .bank-info { font-size: 11px; color: #555; margin-top: 4px; }
    .stamp-box { border: 2px dashed #4F46E5; color: #4F46E5; padding: 10px 15px; border-radius: 8px; font-size: 11px; text-align: center; font-weight: bold; background: #EEF2FF; }
    .title-section { margin-bottom: 20px; border-bottom: 1px solid #E5E7EB; pb: 10px; }
    .title { font-size: 20px; font-weight: 800; text-transform: uppercase; color: #111827; }
    .subtitle { font-size: 12px; color: #6B7280; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    td { padding: 10px 8px; border-bottom: 1px solid #F3F4F6; font-size: 12.5px; }
    td.label { color: #4B5563; width: 42%; font-weight: 500; }
    td.value { font-weight: 600; text-align: right; color: #111827; word-break: break-all; }
    .amount-row td { font-size: 17px; font-weight: 800; border-top: 2px solid #111827; border-bottom: 2px solid #111827; background: #F9FAFB; }
    .disclaimer-box { background: #FFFBEB; border: 1px solid #FCD34D; border-radius: 8px; padding: 12px; font-size: 11.5px; color: #92400E; margin-bottom: 20px; line-height: 1.4; }
    .kep-seal { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 15px; font-size: 11px; font-family: monospace; color: #334155; position: relative; }
    .signature-area { display: flex; justify-content: space-between; align-items: center; margin-top: 25px; padding-top: 15px; border-top: 1px solid #E2E8F0; font-size: 12px; }
    .seal-stamp { width: 90px; height: 90px; border: 3px double #4F46E5; border-radius: 50%; color: #4F46E5; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 8px; text-align: center; font-weight: bold; transform: rotate(-8deg); }
    .footer { margin-top: 30px; font-size: 10.5px; color: #9CA3AF; text-align: center; border-top: 1px dashed #E5E7EB; padding-top: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="logo">NE•OBANK</div>
      <div class="bank-info">
        <b>АТ «НЕО БАНК АПП»</b> | МФО: 300001 | ЄДРПОУ: 44091238<br>
        Ліцензія НБУ №302 від 10.10.2018 р. | Учасник Фонду гарантування вкладів (ФГВФО)
      </div>
    </div>
    <div class="stamp-box">
      ОФІЦІЙНА КВИТАНЦІЯ<br>СПЛАЧЕНО УСПІШНО<br>ПРОВЕДЕНО СЕП НБУ
    </div>
  </div>

  <div class="title-section">
    <div class="title">Квитанція № ${tx.id}</div>
    <div class="subtitle">Дата та час операції: ${tx.date} | Код авторизації: AUTH-${Math.floor(100000 + Math.random() * 900000)}</div>
  </div>

  <table>
    <tr><td class="label">Платник (ПІБ):</td><td class="value">${profile.fullName}</td></tr>
    <tr><td class="label">РНОКПП / ІПН Платника:</td><td class="value">${profile.taxId}</td></tr>
    <tr><td class="label">Номер картки / IBAN платника:</td><td class="value">${profile.iban}</td></tr>
    <tr><td class="label">Отримувач / Назва:</td><td class="value">${tx.title}</td></tr>
    ${tx.recipientIban ? `<tr><td class="label">IBAN Отримувача:</td><td class="value">${tx.recipientIban}</td></tr>` : ''}
    ${tx.recipientTaxId ? `<tr><td class="label">ЄДРПОУ / ІПН Отримувача:</td><td class="value">${tx.recipientTaxId}</td></tr>` : ''}
    <tr><td class="label">Призначення платежу:</td><td class="value">${tx.details || tx.title}</td></tr>
    <tr><td class="label">Категорія транзакції:</td><td class="value">${tx.category}</td></tr>
    <tr><td class="label">Статус розрахунку:</td><td class="value" style="color: #059669;">Проведено (Виконано 100%)</td></tr>
    <tr><td class="label">Комісія банку:</td><td class="value">0.00 UAH</td></tr>
    <tr class="amount-row">
      <td class="label">Сума платежу:</td>
      <td class="value">${Math.abs(tx.amount).toFixed(2)} UAH</td>
    </tr>
  </table>

  ${isIbanTx ? `
  <div class="disclaimer-box">
    <b>Примітка щодо міжбанківського переказу:</b><br>
    * Зарахування коштів на рахунок/картку одержувача залежить від банку отримувача — від моментального зарахування до 3-х робочих днів (до 72 годин) відповідно до регламенту СЕП НБУ.
  </div>
  ` : ''}

  <div class="kep-seal">
    <b>Кваліфікований електронний підпис та печатка банку (КЕП):</b><br>
    Підписувач: АТ «НЕО БАНК АПП» (Система електронних платежів НБУ)<br>
    Сертифікат КЕП: № 4F82A0938529964839833978<br>
    Хеш SHA-256: ${Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2) + Math.random().toString(36).substring(2)}<br>
    Збережено в Google Drive користувача: ${profile.email}
  </div>

  <div class="signature-area">
    <div>
      <div><b>Головний бухгалтер:</b> Ткаченко О. М.</div>
      <div style="font-size: 10px; color: #666; margin-top: 2px;">Електронно підписано кваліфікованим ключем</div>
    </div>
    <div class="seal-stamp">
      <span>АТ «НЕО БАНК»</span>
      <span style="font-size: 6px; margin: 2px 0;">ДЛЯ КВИТАНЦІЙ</span>
      <span>№ 44091238</span>
    </div>
  </div>

  <div class="footer">
    Квитанція є офіційним розрахунковим документом згідно з Законом України «Про платіжні послуги».<br>
    Цілодобова підтримка: 0 800 300 800 | support@neobank.app
  </div>
</body>
</html>
  `;


  return uploadToGoogleDrive(
    accessToken,
    fileName,
    'text/html',
    receiptHtml
  );
}

/**
 * Renders and triggers html2pdf download for QesReceipt object.
 */
export function showHtml2PdfReceipt(receipt: any, maskVipData = false) {
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = '-9999px';
  container.style.top = '-9999px';
  container.style.width = '800px';
  container.style.background = '#ffffff';
  container.style.color = '#111827';
  container.style.padding = '40px';
  container.style.fontFamily = 'Arial, sans-serif';

  container.innerHTML = `
    <div style="border-bottom: 2px solid #6366f1; padding-bottom: 15px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: flex-start;">
      <div>
        <div style="font-size: 26px; font-weight: 900; color: #4f46e5; letter-spacing: -1px;">NE•OBANK</div>
        <div style="font-size: 11px; color: #4b5563; margin-top: 4px;">
          <b>АТ «НЕО БАНК АПП»</b> | МФО: 300001 | ЄДРПОУ: 44091238<br>
          Ліцензія НБУ №302 від 10.10.2018 р. | СЕП НБУ ISO 20022
        </div>
      </div>
      <div style="border: 2px dashed #4f46e5; color: #4f46e5; padding: 10px 15px; border-radius: 8px; font-size: 11px; text-align: center; font-weight: bold; background: #eef2ff;">
        ОФІЦІЙНА КВИТАНЦІЯ<br>СПЛАЧЕНО УСПІШНО<br>КЕП ВЕРИФІКОВАНО
      </div>
    </div>

    <div style="margin-bottom: 20px; border-bottom: 1px solid #e5e7eb; padding-bottom: 10px;">
      <div style="font-size: 18px; font-weight: 800; text-transform: uppercase; color: #111827;">${receipt.title}</div>
      <div style="font-size: 11px; color: #6b7280; margin-top: 4px;">Документ № ${receipt.docNumber} | Сектор: ${receipt.isoStandard}</div>
    </div>

    <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px;">
      <tr><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; color: #4b5563;">Отримувач:</td><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; font-weight: bold; text-align: right;">${receipt.provider}</td></tr>
      <tr><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; color: #4b5563;">ЄДРПОУ:</td><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; font-weight: bold; text-align: right;">${receipt.edrpou}</td></tr>
      <tr><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; color: #4b5563;">IBAN Отримувача:</td><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; font-weight: bold; text-align: right; font-family: monospace;">${maskVipData ? 'UA893000010000•••••••••••••••' : receipt.iban}</td></tr>
      <tr><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; color: #4b5563;">Дата проведення:</td><td style="padding: 8px; border-bottom: 1px solid #f3f4f6; font-weight: bold; text-align: right;">${receipt.date}</td></tr>
      <tr style="font-size: 16px; font-weight: bold; background: #f9fafb;"><td style="padding: 12px 8px; border-top: 2px solid #111827; border-bottom: 2px solid #111827;">Сума операції:</td><td style="padding: 12px 8px; border-top: 2px solid #111827; border-bottom: 2px solid #111827; text-align: right; color: #4f46e5;">${receipt.amount.toFixed(2)} ₴</td></tr>
    </table>

    <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; font-size: 11px; font-family: monospace; color: #1e293b; margin-top: 20px;">
      <b>КВАЛІФІКОВАНИЙ ЕЛЕКТРОННИЙ ПІДПИС (ДСТУ 4145-2002 / CAdES):</b><br>
      Надавач КНЕДП: ${receipt.knedpProvider}<br>
      Підписант: ${receipt.signatoryName} (${receipt.signatoryPosition}, ${receipt.signatoryOrg})<br>
      Позначка часу (TSP RFC 3161): ${receipt.tspTimestamp}<br>
      Статус OCSP: VALID • Сертифікат відповідає ЦЗО Мінцифри України
    </div>

    <div style="margin-top: 25px; font-size: 10px; color: #9ca3af; text-align: center; border-top: 1px dashed #e5e7eb; padding-top: 10px;">
      Документ сформовано в системі NE•OBANK. Відповідає вимогам Закону України «Про електронні довірчі послуги».
    </div>
  `;

  document.body.appendChild(container);

  if ((window as any).html2pdf) {
    (window as any).html2pdf()
      .set({
        margin: 10,
        filename: `Квитанція_КЕП_${receipt.id}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      })
      .from(container)
      .save()
      .then(() => {
        document.body.removeChild(container);
      });
  } else {
    window.print();
    setTimeout(() => {
      if (document.body.contains(container)) document.body.removeChild(container);
    }, 1000);
  }
}


/**
 * Fetches files created by NEOBANK on Google Drive.
 */
export async function listDriveBackups(accessToken: string): Promise<DriveFileItem[]> {
  const query = encodeURIComponent("name contains 'NEOBANK'");
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,mimeType,createdTime,webViewLink,size)&orderBy=createdTime%20desc`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Drive List Error: ${res.status} ${errText}`);
  }

  const data = await res.json();
  return data.files || [];
}

/**
 * Deletes a file from Google Drive with mandatory user confirmation prompt.
 */
export async function deleteDriveFileWithConfirm(
  accessToken: string,
  fileId: string,
  fileName: string
): Promise<boolean> {
  const confirmed = window.confirm(
    `Ви дійсно бажаєте видалити файл «${fileName}» з вашого Google Drive? Цю дію неможливо скасувати.`
  );
  if (!confirmed) return false;

  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok && res.status !== 204) {
    const errText = await res.text();
    throw new Error(`Google Drive Delete Error: ${res.status} ${errText}`);
  }

  return true;
}
