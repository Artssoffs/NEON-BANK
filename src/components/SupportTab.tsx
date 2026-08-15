import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, Paperclip, MessageSquare, Bot, Headset, CheckCheck, Star, Sparkles, Image, X, PhoneCall, ShieldCheck, FolderUp, FileText, ExternalLink
} from 'lucide-react';
import { UserProfile } from '../types';
import { openGooglePicker, PickedGoogleDriveFile } from '../lib/pickerService';

interface Message {
  id: string;
  sender: 'user' | 'bot' | 'agent';
  text: string;
  time: string;
  attachment?: string;
  driveFile?: PickedGoogleDriveFile;
}

interface SupportTabProps {
  profile: UserProfile;
  showToast: (msg: string) => void;
}

export const SupportTab: React.FC<SupportTabProps> = ({ profile, showToast }) => {
  const [mode, setMode] = useState<'bot' | 'agent'>('bot');
  const [isTyping, setIsTyping] = useState(false);
  const [inputText, setInputText] = useState('');
  const [attachment, setAttachment] = useState<string | null>(null);
  const [driveFile, setDriveFile] = useState<PickedGoogleDriveFile | null>(null);
  const [rating, setRating] = useState<number | null>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-1',
      sender: 'bot',
      text: `Вітаємо, ${profile.fullName.split(' ')[1] || 'Артеме'}! Я AI-Асистент NE•OBANK 24/7. Чим можу допомогти вам сьогодні?`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() && !attachment && !driveFile) return;

    const userMsg: Message = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachment: attachment || undefined,
      driveFile: driveFile || undefined
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setAttachment(null);
    setDriveFile(null);
    setIsTyping(true);

    // Simulate response delay
    setTimeout(() => {
      setIsTyping(false);
      let replyText = '';

      if (mode === 'bot') {
        const lower = text.toLowerCase();
        if (lower.includes('квитанці') || lower.includes('чек') || lower.includes('pdf')) {
          replyText = 'Всі квитанції ви можете завантажити в PDF або зберегти у ваш Google Drive безпосередньо з історії транзакцій! Клацніть на потрібний платіж.';
        } else if (lower.includes('картк') || lower.includes('ліміт')) {
          replyText = 'Змінювати ліміти Інтернет-шопінгу та зняття готівки можна миттєво слайдерами на каруселі карток на Головному екрані.';
        } else if (lower.includes('банк') || lower.includes('збір') || lower.includes('депозит')) {
          replyText = 'У розділі «Накопичення» ви можете створювати нові Банки, поповнювати їх або закривати в будь-який момент із виведенням усіх коштів.';
        } else {
          replyText = 'Дякую за звернення! Якщо питання потребує додаткової перевірки банківських систем, перемикаю вас на нашого живого оператора Олену.';
          setMode('agent');
        }
      } else {
        replyText = `Добрий день, ${profile.fullName.split(' ')[1]}! Оператор Олена на зв'язку. Я перевірила ваші реквізити IBAN (${profile.iban.slice(0, 10)}...). Чим саме я можу допомогти вам зараз?`;
      }

      const replyMsg: Message = {
        id: 'msg-reply-' + Date.now(),
        sender: mode === 'bot' ? 'bot' : 'agent',
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, replyMsg]);
    }, 1800);
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAttachment(url);
      showToast("Скріншот прикріплено до повідомлення!");
    }
  };

  const handlePickFromGoogleDrive = async () => {
    try {
      showToast("Відкриття Google Picker...");
      const picked = await openGooglePicker({
        title: 'Оберіть файл підтримки з вашого Google Drive'
      });
      if (picked) {
        setDriveFile(picked);
        showToast(`Файл «${picked.name}» успішно обрано з Google Drive!`);
      }
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Помилка відкриття Google Picker");
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-[#111115] rounded-3xl border border-white/10 overflow-hidden shadow-2xl animate-fadeIn">
      {/* CHAT HEADER */}
      <div className="bg-[#18181E] p-4 border-b border-white/10 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className={`p-2.5 rounded-2xl ${mode === 'bot' ? 'bg-purple-600/20 text-purple-400 border border-purple-500/30' : 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'}`}>
              {mode === 'bot' ? <Bot size={22} /> : <Headset size={22} />}
            </div>
            <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 border-2 border-[#18181E] rounded-full animate-pulse" />
          </div>

          <div>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              {mode === 'bot' ? 'AI-Асистент NE•OBANK' : 'Оператор Олена (Підтримка)'}
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-mono">
                ONLINE
              </span>
            </div>
            <div className="text-[11px] text-gray-400">
              {isTyping ? 'Печатає відповідь...' : mode === 'bot' ? 'Цілодобова автоматична консультація' : 'Персональний спеціаліст банкінгу'}
            </div>
          </div>
        </div>

        {/* MODE TOGGLE BUTTON */}
        <button
          onClick={() => {
            const nextMode = mode === 'bot' ? 'agent' : 'bot';
            setMode(nextMode);
            showToast(nextMode === 'agent' ? 'З\'єднано з живим оператором!' : 'Переключено на AI-Асистента');
          }}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border flex items-center gap-1.5 ${
            mode === 'bot' 
              ? 'bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border-purple-500/30' 
              : 'bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border-emerald-500/30'
          }`}
        >
          {mode === 'bot' ? <Headset size={14} /> : <Bot size={14} />}
          {mode === 'bot' ? 'Викликати оператора' : 'Чат з AI'}
        </button>
      </div>

      {/* QUICK FAQ SUGGESTIONS CHIPS */}
      <div className="bg-black/30 px-3 py-2 border-b border-white/5 flex gap-2 overflow-x-auto no-scrollbar shrink-0 text-[11px]">
        {[
          'Де моя квитанція?',
          'Як змінити ліміт картки?',
          'Як закрити банку накопичень?',
          'З’єднати з оператором'
        ].map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            className="px-2.5 py-1 bg-white/5 hover:bg-white/10 rounded-full text-gray-300 border border-white/5 whitespace-nowrap transition"
          >
            {q}
          </button>
        ))}
      </div>

      {/* MESSAGES LIST AREA */}
      <div className="flex-1 p-4 space-y-3.5 overflow-y-auto no-scrollbar">
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          return (
            <div
              key={m.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} animate-fadeIn`}
            >
              <div className="flex items-center gap-1.5 mb-1 text-[10px] text-gray-400 font-mono">
                {!isUser && (
                  <span className="font-bold text-purple-400">
                    {m.sender === 'bot' ? 'AI NE•O' : 'Олена'}
                  </span>
                )}
                <span>{m.time}</span>
              </div>

              <div
                className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed space-y-2 shadow-md ${
                  isUser
                    ? 'bg-purple-600 text-white rounded-tr-none'
                    : 'bg-[#1C1C24] border border-white/10 text-gray-100 rounded-tl-none'
                }`}
              >
                {m.text && <div>{m.text}</div>}
                
                {m.attachment && (
                  <div className="mt-1 border border-white/20 rounded-xl overflow-hidden max-h-40">
                    <img src={m.attachment} alt="Прикріплений файл" className="w-full h-full object-cover" />
                  </div>
                )}

                {m.driveFile && (
                  <a
                    href={m.driveFile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 p-2.5 bg-black/40 hover:bg-black/60 border border-purple-500/30 rounded-xl flex items-center justify-between gap-2 text-purple-200 transition group"
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <FolderUp size={16} className="text-purple-400 shrink-0" />
                      <div className="truncate">
                        <div className="font-bold text-[11px] truncate">{m.driveFile.name}</div>
                        <div className="text-[9px] text-gray-400">Google Drive Document</div>
                      </div>
                    </div>
                    <ExternalLink size={12} className="text-gray-400 group-hover:text-white shrink-0" />
                  </a>
                )}
              </div>
            </div>
          );
        })}

        {/* TYPING INDICATOR */}
        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-purple-300 bg-[#1C1C24] p-3 rounded-2xl border border-white/10 w-max animate-pulse">
            <Sparkles size={14} className="animate-spin text-purple-400" />
            <span>{mode === 'bot' ? 'AI генерує відповідь...' : 'Олена набирає повідомлення...'}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* ATTACHMENT PREVIEW IF ANY */}
      {(attachment || driveFile) && (
        <div className="px-4 py-2 bg-black/40 border-t border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-purple-300">
            {attachment && (
              <>
                <Image size={16} /> Скріншот підготовлено до відправки
              </>
            )}
            {driveFile && (
              <>
                <FolderUp size={16} className="text-purple-400" />
                <span className="truncate max-w-[200px]">Drive: {driveFile.name}</span>
              </>
            )}
          </div>
          <button onClick={() => { setAttachment(null); setDriveFile(null); }} className="text-gray-400 hover:text-white p-1">
            <X size={16} />
          </button>
        </div>
      )}

      {/* INPUT FORM */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 bg-[#18181E] border-t border-white/10 flex items-center gap-2 shrink-0"
      >
        <label htmlFor="chat-file-input" className="p-2.5 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl cursor-pointer transition" title="Прикріпити зображення">
          <Paperclip size={18} />
        </label>
        <input 
          id="chat-file-input"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileAttach}
        />

        <button
          type="button"
          onClick={handlePickFromGoogleDrive}
          className="p-2.5 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 rounded-xl transition flex items-center gap-1 text-xs font-bold"
          title="Обрати документ з Google Drive (Google Picker)"
        >
          <FolderUp size={18} />
          <span className="hidden sm:inline">Picker</span>
        </button>

        <input 
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Напишіть ваші запитання..."
          className="flex-1 bg-black/50 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
        />

        <button
          type="submit"
          disabled={!inputText.trim() && !attachment && !driveFile}
          className={`p-2.5 rounded-xl text-white transition ${
            inputText.trim() || attachment || driveFile
              ? 'bg-purple-600 hover:bg-purple-500 shadow-lg shadow-purple-600/30'
              : 'bg-white/5 text-gray-500 cursor-not-allowed'
          }`}
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
};
