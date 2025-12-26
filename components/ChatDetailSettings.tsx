import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Contact } from '../types';

interface ChatDetailSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  contact: Contact;
  onSave: (id: string, name: string, instruction: string) => void;
}

export const ChatDetailSettings: React.FC<ChatDetailSettingsProps> = ({ isOpen, onClose, contact, onSave }) => {
  const [name, setName] = useState(contact.name);
  const [instruction, setInstruction] = useState(contact.systemInstruction || '');

  useEffect(() => {
    setName(contact.name);
    setInstruction(contact.systemInstruction || '');
  }, [contact]);

  const handleSave = () => {
    onSave(contact.id, name, instruction);
    onClose();
  };

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/20 z-40 transition-opacity" onClick={onClose} />}
      <div 
        className={`fixed inset-y-0 right-0 z-50 w-full sm:w-80 bg-[#EDEDED] shadow-xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="h-[52px] bg-[#EDEDED] border-b border-gray-300 flex items-center justify-between px-4 flex-shrink-0">
                <h2 className="font-medium text-[17px]">聊天详情</h2>
                <button onClick={onClose} className="p-2 -mr-2 text-black active:bg-gray-200 rounded-full">
                    <X size={24} />
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
                <div className="bg-white rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-4 mb-6">
                         <img src={contact.avatar} className="w-16 h-16 rounded-[6px] bg-gray-200 object-cover" />
                         <div className="flex-1 overflow-hidden">
                             <h3 className="font-bold text-lg truncate">{contact.name}</h3>
                         </div>
                    </div>

                    <div className="border-t border-gray-100 py-4">
                        <label className="block text-sm font-medium text-gray-500 mb-1">备注名</label>
                        <input 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full text-lg border-b border-green-500 outline-none py-1 bg-transparent"
                            placeholder="设置备注"
                        />
                    </div>

                     {!contact.isHuchuan && (
                        <div className="border-t border-gray-100 py-4">
                            <label className="block text-sm font-medium text-gray-500 mb-2">AI 人设 / 提示词</label>
                            <textarea 
                                value={instruction}
                                onChange={(e) => setInstruction(e.target.value)}
                                className="w-full h-48 p-3 bg-gray-50 rounded-lg text-sm leading-relaxed border border-transparent focus:border-green-500 outline-none resize-none"
                                placeholder="输入系统提示词..."
                            />
                            <p className="text-xs text-gray-400 mt-2">
                                修改提示词会立即影响 AI 的后续回复风格。
                            </p>
                        </div>
                     )}
                </div>

                <button 
                    onClick={handleSave}
                    className="w-full bg-[#07C160] text-white font-bold py-3 rounded-lg active:bg-[#06ad56] transition-colors"
                >
                    保存
                </button>
            </div>
        </div>
      </div>
    </>
  );
};