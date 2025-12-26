
import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, MoreHorizontal, Image as ImageIcon, Camera, Folder, Moon, Sun, ArrowLeftRight, Smile, Copy, CheckSquare, Forward } from 'lucide-react';
import { Contact, Message, MessageType } from '../types';
import { EmojiPanel } from './EmojiPanel';
import { ChatDetailSettings } from './ChatDetailSettings';

interface ChatInterfaceProps {
  contact: Contact;
  messages: Message[];
  onBack: () => void;
  onSendMessage: (text: string, type: MessageType, duration?: number, fileName?: string, fileSize?: string) => void;
  onOpenCamera: () => void;
  onUpdateContact: (id: string, name: string, instruction: string) => void;
  highlightMessageId?: string;
  isMobileMode?: boolean; 
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  huchuanMode?: 'impersonate' | 'normal';
  onToggleHuchuanMode?: () => void;
}

const Icons = {
  Voice: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v8" /><path d="M8 10v4" /><path d="M16 10v4" />
    </svg>
  ),
  Keyboard: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M7 10h.01" /><path d="M11 10h.01" /><path d="M15 10h.01" /><path d="M7 14h.01" /><path d="M11 14h.01" /><path d="M15 14h.01" />
    </svg>
  ),
  Plus: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v8" /><path d="M8 12h8" />
    </svg>
  ),
  Smile: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 14s1.5 2 4 2 4-2 4-2" /><path d="M9 9h.01" /><path d="M15 9h.01" />
    </svg>
  )
};

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  contact, messages, onBack, onSendMessage, onOpenCamera, onUpdateContact, highlightMessageId, isMobileMode, theme, onToggleTheme, huchuanMode, onToggleHuchuanMode
}) => {
  const [inputText, setInputText] = useState('');
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [showEmojiPanel, setShowEmojiPanel] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, text: string, element: HTMLElement | null } | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    const timer = setTimeout(scrollToBottom, 50);
    return () => clearTimeout(timer);
  }, [messages, showPlusMenu, showEmojiPanel]);

  useEffect(() => {
    if (textareaRef.current) {
        // 先设为 auto 以获取真实的 scrollHeight
        textareaRef.current.style.height = '24px'; 
        const scrollHeight = textareaRef.current.scrollHeight;
        // 限制最高高度，并且不让它因为 padding 额外增加高度
        textareaRef.current.style.height = `${Math.min(scrollHeight, 120)}px`;
    }
  }, [inputText]);

  const handleSend = () => { if (!inputText.trim()) return; onSendMessage(inputText, MessageType.TEXT); setInputText(''); };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
    }
  };

  const handleContextMenu = (e: React.MouseEvent | React.TouchEvent, text: string) => {
    e.preventDefault();
    let x = 0, y = 0;
    if ('clientX' in e) { x = e.clientX; y = e.clientY; } 
    else if ('touches' in e && e.touches[0]) { x = e.touches[0].clientX; y = e.touches[0].clientY; }
    const target = e.currentTarget as HTMLElement;
    setContextMenu({ x, y: y - 80, text, element: target });
  };

  const handleCopy = () => {
    if (!contextMenu) return;
    const selection = window.getSelection();
    const selectedText = selection?.toString();
    const textToCopy = (selectedText && selectedText.length > 0) ? selectedText : contextMenu.text;
    navigator.clipboard.writeText(textToCopy);
    setContextMenu(null);
  };

  const handleSelectAll = () => {
    if (!contextMenu?.element) return;
    const range = document.createRange();
    range.selectNodeContents(contextMenu.element);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    setContextMenu(null);
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#EDEDED] dark:bg-[#111111] relative text-black dark:text-[#dfdfdf] transition-colors duration-200" onClick={() => setContextMenu(null)}>
      <ChatDetailSettings isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} contact={contact} onSave={onUpdateContact} />

      <div className="h-[52px] bg-[#EDEDED] dark:bg-[#191919] flex items-center justify-between px-3 flex-shrink-0 z-20 border-b border-gray-200/80 dark:border-gray-800 transition-colors">
        <div className="w-16 flex items-center">
            <button onClick={onBack} className={`p-2 -ml-2 text-black dark:text-[#dfdfdf] active:bg-gray-200 dark:active:bg-[#2c2c2c] rounded-full md:hidden ${isMobileMode && contact.isHuchuan ? 'hidden' : ''}`}><ArrowLeft size={22} /></button>
        </div>
        <div className="flex-1 flex justify-center px-2">
            <h1 className="font-medium text-[17px] truncate text-center">{contact.name}</h1>
        </div>
        <div className="w-16 flex justify-end items-center gap-1">
            <button onClick={() => setIsSettingsOpen(true)} className="p-2 active:bg-gray-200 dark:active:bg-[#2c2c2c] rounded-full"><MoreHorizontal size={22} /></button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4" onClick={() => { setShowPlusMenu(false); setShowEmojiPanel(false); setContextMenu(null); }}>
        {messages.map((msg, index) => {
          const isMe = msg.senderId === 'me';
          const isHuchuanSystem = contact.isHuchuan && index === 0;
          const showAsMe = isMe && !isHuchuanSystem;
          return (
            <div key={msg.id} className={`flex w-full ${showAsMe ? 'justify-end' : 'justify-start'}`}>
              {!showAsMe && <img src={contact.avatar} className="w-[40px] h-[40px] rounded-[4px] mr-2.5 flex-shrink-0 bg-gray-300" />}
              <div className="max-w-[75%] relative group">
                <div 
                    onContextMenu={(e) => msg.type === MessageType.TEXT && handleContextMenu(e, msg.content)}
                    className={`px-3 py-2.5 text-[16px] leading-[1.5] rounded-[6px] break-words select-text whitespace-pre-wrap ${showAsMe ? 'bg-[#95EC69] dark:bg-[#10A05A] text-black dark:text-black' : 'bg-white dark:bg-[#2C2C2C] text-black dark:text-[#dfdfdf]'}`}>
                    {msg.content}
                    <div className={`absolute top-[14px] w-0 h-0 border-[6px] border-transparent ${showAsMe ? '-right-[11px] border-l-[#95EC69] dark:border-l-[#10A05A]' : '-left-[11px] border-r-white dark:border-r-[#2C2C2C]'}`} style={{ marginTop: '-6px' }}></div>
                </div>
              </div>
              {showAsMe && <img src="https://picsum.photos/200/200?random=me" className="w-[40px] h-[40px] rounded-[4px] ml-2.5 flex-shrink-0 bg-gray-300" />}
            </div>
          );
        })}
        <div ref={messagesEndRef} className="h-4 w-full" />
      </div>

      {contextMenu && (
        <div className="fixed z-[100] bg-[#3B3B3B] dark:bg-[#2C2C2C] text-white rounded-[12px] flex items-center shadow-xl animate-in fade-in zoom-in-95 duration-150 overflow-hidden" style={{ left: Math.min(window.innerWidth - 220, Math.max(20, contextMenu.x - 110)), top: contextMenu.y }}>
          <button onClick={handleCopy} className="flex flex-col items-center justify-center py-2.5 px-5 active:bg-white/10 transition-colors border-r border-white/10"><Copy size={20} className="mb-1" /><span className="text-[11px]">复制</span></button>
          <button onClick={handleSelectAll} className="flex flex-col items-center justify-center py-2.5 px-5 active:bg-white/10 transition-colors border-r border-white/10"><CheckSquare size={20} className="mb-1" /><span className="text-[11px]">全选</span></button>
          <button className="flex flex-col items-center justify-center py-2.5 px-5 active:bg-white/10 transition-colors"><Forward size={20} className="mb-1" /><span className="text-[11px]">转发</span></button>
        </div>
      )}

      <div className="bg-[#F7F7F7] dark:bg-[#191919] border-t border-[#ECECEC] dark:border-gray-800 pb-[env(safe-area-inset-bottom)] transition-colors flex flex-col flex-shrink-0">
        <div className="flex items-end px-2 py-2 gap-0 min-h-[56px]">
          <button className="mb-[13px] mx-2 text-[#181818] dark:text-[#dfdfdf]" onClick={() => { setIsVoiceMode(!isVoiceMode); setShowEmojiPanel(false); setShowPlusMenu(false); }}>{isVoiceMode ? <Icons.Keyboard /> : <Icons.Voice />}</button>
          <div className="flex-1 flex items-center self-center h-full mb-[8px]">
            {isVoiceMode ? (
                <button className="w-full h-[40px] rounded-[6px] text-[16px] font-bold dark:text-[#dfdfdf] bg-white dark:bg-[#2C2C2C]">按住 说话</button>
            ) : (
                <div className="w-full bg-white dark:bg-[#2C2C2C] rounded-[6px] px-3 py-2 transition-colors overflow-hidden border border-transparent focus-within:border-gray-100 dark:focus-within:border-gray-700">
                    <textarea 
                        ref={textareaRef} 
                        value={inputText} 
                        onChange={(e) => setInputText(e.target.value)} 
                        onKeyDown={handleKeyDown}
                        className="w-full bg-transparent outline-none text-black dark:text-[#dfdfdf] resize-none text-[17px] p-0 leading-[24px] overflow-hidden" 
                        style={{ minHeight: '24px' }}
                        rows={1} 
                        onClick={() => { setShowPlusMenu(false); setShowEmojiPanel(false); }} 
                    />
                </div>
            )}
          </div>
          <div className="flex items-end gap-0 mb-[13px] ml-1">
            <button className={`px-2 ${showEmojiPanel ? 'text-[#07C160]' : 'text-[#181818] dark:text-[#dfdfdf]'}`} onClick={() => { setShowEmojiPanel(!showEmojiPanel); setShowPlusMenu(false); setIsVoiceMode(false); }}><Icons.Smile /></button>
            
            {inputText.trim().length > 0 && !isVoiceMode ? (
                <button onClick={handleSend} className="bg-[#07C160] text-white px-4 rounded-[6px] text-[14px] font-bold h-[34px] ml-1 mb-[0px]">发送</button>
            ) : (
                <button onClick={() => { setShowPlusMenu(!showPlusMenu); setShowEmojiPanel(false); setIsVoiceMode(false); }} className={`text-[#181818] dark:text-[#dfdfdf] px-2 transition-transform duration-200 ${showPlusMenu ? 'rotate-45' : ''}`}><Icons.Plus /></button>
            )}
          </div>
        </div>

        {showEmojiPanel && <EmojiPanel theme={theme} onSelect={(e) => setInputText(p => p + e)} />}
        {showPlusMenu && (
            <div className="h-[230px] border-t border-[#ECECEC] dark:border-gray-800 px-6 py-4 grid grid-cols-4 gap-x-4 gap-y-1 bg-[#F7F7F7] dark:bg-[#191919] animate-in slide-in-from-bottom-5 duration-200">
                <div className="flex flex-col items-center gap-1"><button className="bg-white dark:bg-[#2C2C2C] p-4 rounded-2xl border border-gray-100 dark:border-gray-700 active:bg-gray-100 dark:active:bg-gray-800 transition-colors"><ImageIcon size={26} className="text-gray-500 dark:text-[#dfdfdf]" /></button><span className="text-[11px] text-gray-500">相册</span></div>
                <div className="flex flex-col items-center gap-1"><button onClick={onOpenCamera} className="bg-white dark:bg-[#2C2C2C] p-4 rounded-2xl border border-gray-100 dark:border-gray-700 active:bg-gray-100 dark:active:bg-gray-800 transition-colors"><Camera size={26} className="text-gray-500 dark:text-[#dfdfdf]" /></button><span className="text-[11px] text-gray-500">拍摄</span></div>
                <div className="flex flex-col items-center gap-1"><button className="bg-white dark:bg-[#2C2C2C] p-4 rounded-2xl border border-gray-100 dark:border-gray-700 active:bg-gray-100 dark:active:bg-gray-800 transition-colors"><Folder size={26} className="text-gray-500 dark:text-[#dfdfdf]" /></button><span className="text-[11px] text-gray-500">文件</span></div>
                <div className="flex flex-col items-center gap-1">
                    <button onClick={onToggleTheme} className="bg-white dark:bg-[#2C2C2C] p-4 rounded-2xl border border-gray-100 dark:border-gray-700 active:bg-gray-100 dark:active:bg-gray-800 transition-colors">
                        {theme === 'light' ? <Moon size={26} className="text-gray-500" /> : <Sun size={26} className="text-gray-500" />}
                    </button>
                    <span className="text-[11px] text-gray-500">{theme === 'light' ? '深色' : '浅色'}</span>
                </div>
                {contact.isHuchuan && onToggleHuchuanMode && (
                    <div className="flex flex-col items-center gap-1">
                        <button onClick={onToggleHuchuanMode} className={`p-4 rounded-2xl border border-gray-100 dark:border-gray-700 transition-colors active:opacity-80 ${huchuanMode === 'impersonate' ? 'bg-[#07C160]' : 'bg-white dark:bg-[#2C2C2C]'}`}>
                            <ArrowLeftRight size={26} className={huchuanMode === 'impersonate' ? 'text-white' : 'text-gray-500 dark:text-[#dfdfdf]'} />
                        </button>
                        <span className="text-[11px] text-gray-500">{huchuanMode === 'impersonate' ? '模拟接收' : '普通模式'}</span>
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
};
