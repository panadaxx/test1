import React, { useState, useEffect, useRef } from 'react';
import { Contact, Message, MessageType, RoleTemplate } from './types';
import { generateReply, transcribeAudio } from './services/geminiService';
import { ChatInterface } from './components/ChatInterface';
import { CameraModal } from './components/CameraModal';
import { RoleManagerDrawer } from './components/RoleManagerDrawer';
import { AddContactModal } from './components/AddContactModal';
import { SettingsView } from './components/SettingsView';
import { Search, UserPlus, MessageSquare, Menu, ArrowRightLeft, Compass, Settings, PlusCircle, ArrowLeft, X } from 'lucide-react';

const HUCHUAN_ID = 'file-transfer';

const HUCHUAN_AVATAR_SVG = `data:image/svg+xml;base64,${btoa(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <rect width="200" height="200" fill="#07C160"/>
  <path d="M40 55 C40 46.7 46.7 40 55 40 L90 40 L105 55 L155 55 C163.3 55 170 61.7 170 70 L170 150 C170 158.3 163.3 165 155 165 L55 165 C46.7 165 40 158.3 40 150 L40 55 Z" fill="white"/>
  <path d="M85 100 L115 100 L115 85 L145 110 L115 135 L115 120 L85 120 Z" fill="#07C160"/>
</svg>
`)}`;

const INITIAL_ROLES: RoleTemplate[] = [
    { id: 'r1', name: 'AI 助手', description: '通用型高效助手', systemInstruction: '你是一个乐于助人、礼貌且高效的个人助理。回答请简明扼要。' },
    { id: 'r2', name: '故事大王', description: '擅长讲奇幻故事', systemInstruction: '你是一个富有创造力的讲故事的人。' }
];

const INITIAL_CONTACTS: Contact[] = [
  { id: HUCHUAN_ID, name: '互传助手', avatar: HUCHUAN_AVATAR_SVG, lastMessage: '消息将以对方身份显示', lastTime: '', isHuchuan: true },
  { id: '1', name: 'Gemini 助手', avatar: 'https://picsum.photos/200/200?random=1', lastMessage: '你好！', lastTime: '10:45', systemInstruction: INITIAL_ROLES[0].systemInstruction }
];

const App: React.FC = () => {
  const [activeContactId, setActiveContactId] = useState<string | null>(null);
  const [renderedContactId, setRenderedContactId] = useState<string | null>(null);
  const [contacts, setContacts] = useState<Contact[]>(INITIAL_CONTACTS);
  const [chatHistories, setChatHistories] = useState<Record<string, Message[]>>({});
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  
  const [activeTab, setActiveTab] = useState<'huchuan' | 'wechat'>('wechat');
  const [bottomTab, setBottomTab] = useState<'wechat' | 'discover' | 'settings'>('wechat');

  const [roles, setRoles] = useState<RoleTemplate[]>(INITIAL_ROLES);
  const [isRoleDrawerOpen, setIsRoleDrawerOpen] = useState(false);
  
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('theme') as any) || 'light');
  const [huchuanMode, setHuchuanMode] = useState<'impersonate' | 'normal'>('impersonate');

  const [isAddContactModalOpen, setIsAddContactModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const touchStartRef = useRef<number | null>(null);

  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const handleUpdateContact = (id: string, name: string, instruction: string) => {
    setContacts(prev => prev.map(c => c.id === id ? { ...c, name, systemInstruction: instruction } : c));
  };

  useEffect(() => {
    if (activeContactId) {
        setRenderedContactId(activeContactId);
    } else {
        const timer = setTimeout(() => {
            setRenderedContactId(null);
        }, 300);
        return () => clearTimeout(timer);
    }
  }, [activeContactId]);

  useEffect(() => {
    const initialHistories: Record<string, Message[]> = {};
    contacts.forEach(c => {
      if (!initialHistories[c.id]) {
        initialHistories[c.id] = [{
            id: `init-${c.id}`,
            senderId: c.id,
            type: MessageType.TEXT,
            content: c.isHuchuan ? '欢迎使用互传助手。在这里发送文字或文件进行保存。' : '你好！',
            timestamp: Date.now()
        }];
      }
    });
    setChatHistories(prev => ({...initialHistories, ...prev}));
  }, []);

  const handleSendMessage = async (text: string, type: MessageType, duration?: number, fileName?: string, fileSize?: string) => {
    const isMobile = window.innerWidth < 768;
    let targetId = activeContactId;
    if (isMobile && activeTab === 'huchuan' && !activeContactId) {
        targetId = HUCHUAN_ID;
    }

    if (!targetId) return;
    
    const contact = contacts.find(c => c.id === targetId);
    if (!contact) return;

    const tempId = Date.now().toString();
    const isFile = type === MessageType.FILE;
    const now = Date.now();

    let senderId = 'me';
    if (targetId === HUCHUAN_ID && huchuanMode === 'impersonate') {
        senderId = HUCHUAN_ID;
    }

    const userMsg: Message = {
      id: tempId,
      senderId: senderId,
      type: type,
      content: text,
      timestamp: now,
      duration: duration,
      fileName: fileName,
      fileSize: fileSize,
      status: isFile ? 'sending' : 'sent',
      uploadProgress: isFile ? 0 : 100,
      transcription: type === MessageType.AUDIO ? '转文字中...' : undefined
    };

    setChatHistories(prev => ({
      ...prev,
      [targetId!]: [...(prev[targetId!] || []), userMsg]
    }));

    let previewText = text;
    if (type === MessageType.IMAGE) previewText = '[图片]';
    else if (type === MessageType.AUDIO) previewText = '[语音]';
    else if (type === MessageType.FILE) previewText = '[文件]';

    setContacts(prev => prev.map(c => c.id === targetId ? { ...c, lastMessage: previewText, lastTime: '刚刚' } : c));

    if (type === MessageType.AUDIO) {
        transcribeAudio(text).then(transcribedText => {
            setChatHistories(prev => {
                const history = prev[targetId!] || [];
                return { ...prev, [targetId!]: history.map(msg => msg.id === tempId ? { ...msg, transcription: transcribedText } : msg) };
            });
            if (targetId !== HUCHUAN_ID) {
                const msgWithText = { ...userMsg, transcription: transcribedText };
                generateReply([...(chatHistories[targetId!] || []), msgWithText], contact.systemInstruction || '', msgWithText).then(replyText => {
                    const botMsg: Message = { id: (Date.now() + 1).toString(), senderId: targetId!, type: MessageType.TEXT, content: replyText, timestamp: Date.now() };
                    setChatHistories(prev => ({ ...prev, [targetId!]: [...(prev[targetId!] || []), botMsg] }));
                });
            }
        });
    }

    if (targetId !== HUCHUAN_ID && type !== MessageType.AUDIO && type !== MessageType.FILE) {
        const currentHistory = [...(chatHistories[targetId] || []), userMsg];
        const replyText = await generateReply(currentHistory, contact.systemInstruction || '你是一个有用的AI助手。', userMsg);
        const botMsg: Message = { id: (Date.now() + 1).toString(), senderId: targetId, type: MessageType.TEXT, content: replyText, timestamp: Date.now() };
        setChatHistories(prev => ({ ...prev, [targetId!]: [...(prev[targetId!] || []), botMsg] }));
        setContacts(prev => prev.map(c => c.id === targetId ? { ...c, lastMessage: replyText, lastTime: '刚刚' } : c));
    }
  };

  const onDragStart = (clientX: number) => {
      touchStartRef.current = clientX;
  };

  const onDragEnd = (clientX: number) => {
      if (touchStartRef.current === null) return;
      const diff = clientX - touchStartRef.current;
      const THRESHOLD = 50;

      if (activeContactId) {
          // Chat Detail View: Swipe Right (positive diff) to go back
          if (diff > THRESHOLD) {
              setActiveContactId(null);
          }
      } else {
          // Main View
          // Layout: [WeChat] [Huchuan]
          // WeChat is at index 0. Huchuan is at index 1 (logically).
          // Container translation: WeChat=0, Huchuan=-50%.
          
          if (activeTab === 'wechat') {
              // Swipe Left (negative diff) -> Go to Huchuan
              if (diff < -THRESHOLD) {
                  setActiveTab('huchuan');
              }
          } else if (activeTab === 'huchuan') {
              // Swipe Right (positive diff) -> Go back to WeChat
              if (diff > THRESHOLD) {
                  setActiveTab('wechat');
              }
          }
      }
      touchStartRef.current = null;
  };

  const filteredContacts = contacts.filter(c => c.id !== HUCHUAN_ID).filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="flex h-full w-full bg-white dark:bg-[#111111] overflow-hidden relative select-none"
         onTouchStart={(e) => onDragStart(e.touches[0].clientX)}
         onTouchEnd={(e) => onDragEnd(e.changedTouches[0].clientX)}
         onMouseDown={(e) => onDragStart(e.clientX)}
         onMouseUp={(e) => onDragEnd(e.clientX)}>
      
      <RoleManagerDrawer isOpen={isRoleDrawerOpen} onClose={() => setIsRoleDrawerOpen(false)} roles={roles} onUpdateRoles={setRoles} />
      {isAddContactModalOpen && <AddContactModal onClose={() => setIsAddContactModalOpen(false)} onAdd={(n, s) => {
          const id = Date.now().toString();
          setContacts(prev => [{ id, name: n, avatar: `https://picsum.photos/200/200?random=${id}`, lastMessage: '你好', lastTime: '刚刚', systemInstruction: s }, ...prev]);
          setIsAddContactModalOpen(false);
          setActiveContactId(id);
      }} onOpenRoleManager={() => setIsRoleDrawerOpen(true)} roleTemplates={roles} />}

      {/* PC Layout (Hidden on Mobile) */}
      <div className="hidden md:flex h-full w-full">
           <div className="w-[64px] bg-[#2E2E2E] flex flex-col items-center py-6 gap-6 flex-shrink-0">
              <img src="https://picsum.photos/200/200?random=me" className="w-9 h-9 rounded-[4px]" />
              <button onClick={() => setBottomTab('wechat')} className={`p-2 ${bottomTab === 'wechat' ? 'text-[#07C160]' : 'text-gray-400'}`}><MessageSquare size={24} /></button>
              <button onClick={() => setBottomTab('settings')} className={`p-2 mt-auto ${bottomTab === 'settings' ? 'text-[#07C160]' : 'text-gray-400'}`}><Settings size={24} /></button>
          </div>
          <div className="w-[280px] bg-[#EEEEEE] dark:bg-[#111111] flex flex-col border-r border-gray-200 dark:border-gray-800">
             {bottomTab === 'wechat' ? (
                 <div className="flex-1 overflow-y-auto">
                     {filteredContacts.map(c => (
                        <div key={c.id} onClick={() => setActiveContactId(c.id)} className={`flex items-center p-3 cursor-pointer ${activeContactId === c.id ? 'bg-[#C6C6C6] dark:bg-[#2C2C2C]' : 'hover:bg-gray-200 dark:hover:bg-[#1a1a1a]'}`}>
                            <img src={c.avatar} className="w-10 h-10 rounded-[4px]" />
                            <div className="ml-3"><div className="text-[14px] dark:text-[#dfdfdf]">{c.name}</div><div className="text-[12px] text-gray-500 truncate w-32">{c.lastMessage}</div></div>
                        </div>
                     ))}
                 </div>
             ) : <SettingsView onOpenRoleManager={() => setIsRoleDrawerOpen(true)} />}
          </div>
          <div className="flex-1 bg-[#F5F5F5] dark:bg-[#191919]">
              {activeContactId ? <ChatInterface contact={contacts.find(c=>c.id===activeContactId)!} messages={chatHistories[activeContactId] || []} onBack={() => setActiveContactId(null)} onSendMessage={handleSendMessage} onOpenCamera={() => setIsCameraOpen(true)} onUpdateContact={handleUpdateContact} theme={theme} onToggleTheme={() => setTheme(t => t === 'light' ? 'dark' : 'light')} huchuanMode={huchuanMode} onToggleHuchuanMode={() => setHuchuanMode(m => m === 'normal' ? 'impersonate' : 'normal')} /> : <div className="h-full flex items-center justify-center text-gray-300"><MessageSquare size={64}/></div>}
          </div>
      </div>

      {/* Mobile Layout */}
      <div className="md:hidden flex flex-col w-full h-full">
          <div className="flex-1 relative overflow-hidden bg-[#EDEDED] dark:bg-[#111111]">
              {/* Layout Order: [WeChat List] [Huchuan] */}
              {/* Default is WeChat: transform 0 */}
              {/* Swipe Left: transform -50% to show Huchuan */}
              <div 
                className="absolute inset-0 flex w-[200%] transition-transform duration-300 ease-out h-full" 
                style={{ transform: activeTab === 'wechat' ? 'translateX(0)' : 'translateX(-50%)' }}
              >
                  {/* First Screen: Message List / Settings (Fig 2) */}
                  <div className="w-[50%] h-full flex flex-col bg-white dark:bg-[#111111] relative border-r border-gray-200 dark:border-gray-800">
                      {bottomTab === 'settings' ? <SettingsView onOpenRoleManager={() => setIsRoleDrawerOpen(true)} isMobile /> : 
                       bottomTab === 'discover' ? <div className="flex items-center justify-center h-full text-gray-400"><p>朋友圈功能开发中...</p></div> : (
                          <>
                            <div className="bg-[#EDEDED]/90 dark:bg-[#191919]/90 backdrop-blur-md sticky top-0 z-10 border-b border-gray-200/50 dark:border-gray-800 h-[52px] flex items-center justify-between px-2">
                                <div className="w-8"></div>
                                <div className="flex-1 bg-white dark:bg-[#2C2C2C] rounded-[6px] h-[36px] flex items-center px-3 mx-2">
                                    <Search size={16} className="text-gray-400" />
                                    <input placeholder="搜索" className="flex-1 bg-transparent outline-none text-[15px] ml-2 dark:text-[#dfdfdf]" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                                </div>
                                <button onClick={() => setIsAddContactModalOpen(true)} className="w-10 h-10 flex items-center justify-center text-black dark:text-[#dfdfdf]"><PlusCircle size={24} /></button>
                            </div>
                            <div className="flex-1 overflow-y-auto">
                                {filteredContacts.map(c => (
                                    <div key={c.id} onClick={() => setActiveContactId(c.id)} className="flex items-center p-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-[#1a1a1a] border-b border-gray-50 dark:border-gray-800">
                                        <img src={c.avatar} className="w-12 h-12 rounded-[6px] object-cover bg-gray-200" />
                                        <div className="ml-3 flex-1 min-w-0">
                                            <div className="flex justify-between items-baseline"><h3 className="text-[16px] font-normal truncate dark:text-[#dfdfdf]">{c.name}</h3><span className="text-[10px] text-gray-300">{c.lastTime}</span></div>
                                            <p className="text-[13px] text-gray-400 truncate mt-0.5">{c.lastMessage}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                          </>
                      )}
                  </div>
                  
                  {/* Second Screen: Huchuan (Fig 1) */}
                  <div className="w-[50%] h-full flex flex-col">
                      <ChatInterface 
                        contact={contacts.find(c => c.id === HUCHUAN_ID)!} 
                        messages={chatHistories[HUCHUAN_ID] || []} 
                        onBack={() => {}} 
                        onSendMessage={handleSendMessage} 
                        onOpenCamera={() => setIsCameraOpen(true)} 
                        onUpdateContact={handleUpdateContact} 
                        isMobileMode 
                        huchuanMode={huchuanMode} 
                        onToggleHuchuanMode={() => setHuchuanMode(m => m === 'normal' ? 'impersonate' : 'normal')} 
                        theme={theme} 
                        onToggleTheme={() => setTheme(t => t === 'light' ? 'dark' : 'light')} 
                      />
                  </div>
              </div>
          </div>

          <div className={`fixed bottom-0 left-0 right-0 h-[56px] border-t border-gray-200 dark:border-gray-800 bg-[#F7F7F7]/95 dark:bg-[#191919]/95 backdrop-blur-sm flex items-center justify-between px-2 pb-safe z-30 transition-transform duration-300 ${activeTab === 'huchuan' ? 'translate-y-full' : 'translate-y-0'}`}>
              <button onClick={() => { setActiveTab('wechat'); setBottomTab('wechat'); }} className={`flex-1 flex flex-col items-center justify-center ${activeTab === 'wechat' && bottomTab === 'wechat' ? 'text-[#07C160]' : 'text-black dark:text-[#dfdfdf]'}`}><MessageSquare size={22} /><span className="text-[10px]">消息</span></button>
              <button onClick={() => { setActiveTab('wechat'); setBottomTab('discover'); }} className={`flex-1 flex flex-col items-center justify-center ${bottomTab === 'discover' ? 'text-[#07C160]' : 'text-black dark:text-[#dfdfdf]'}`}><Compass size={22} /><span className="text-[10px]">发现</span></button>
              <button onClick={() => { setActiveTab('wechat'); setBottomTab('settings'); }} className={`flex-1 flex flex-col items-center justify-center ${bottomTab === 'settings' ? 'text-[#07C160]' : 'text-black dark:text-[#dfdfdf]'}`}><Settings size={22} /><span className="text-[10px]">设置</span></button>
              <button onClick={() => setActiveTab('huchuan')} className={`flex-1 flex flex-col items-center justify-center ${activeTab === 'huchuan' ? 'text-[#07C160]' : 'text-gray-400'}`}><ArrowRightLeft size={22} /><span className="text-[10px]">互传</span></button>
          </div>

          <div className={`fixed inset-0 z-50 bg-[#EDEDED] dark:bg-[#111111] transition-transform duration-300 ease-out ${activeContactId ? 'translate-x-0' : 'translate-x-full'}`}>
                {renderedContactId && <ChatInterface contact={contacts.find(c=>c.id===renderedContactId)!} messages={chatHistories[activeContactId!] || []} onBack={() => setActiveContactId(null)} onSendMessage={handleSendMessage} onOpenCamera={() => setIsCameraOpen(true)} onUpdateContact={handleUpdateContact} theme={theme} onToggleTheme={() => setTheme(t => t === 'light' ? 'dark' : 'light')} huchuanMode={huchuanMode} onToggleHuchuanMode={() => setHuchuanMode(m => m === 'normal' ? 'impersonate' : 'normal')} />}
          </div>
      </div>
      {isCameraOpen && <CameraModal onClose={() => setIsCameraOpen(false)} onCapture={img => {handleSendMessage(img, MessageType.IMAGE); setIsCameraOpen(false);}} />}
    </div>
  );
};

export default App;