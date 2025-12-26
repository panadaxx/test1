
import React from 'react';
import { X, ChevronRight, Users } from 'lucide-react';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRoleManager: () => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({ 
  isOpen, 
  onClose, 
  onOpenRoleManager
}) => {
  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/20 z-40" onClick={onClose} />}
      <div 
        className={`fixed inset-y-0 right-0 z-[45] w-full sm:w-80 bg-[#EDEDED] shadow-xl transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="h-[52px] bg-[#EDEDED] border-b border-gray-300 flex items-center justify-between px-4 flex-shrink-0">
                <h2 className="font-medium text-[17px]">设置</h2>
                <button onClick={onClose} className="p-2 -mr-2 text-black active:bg-gray-200 rounded-full">
                    <X size={24} />
                </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
                
                {/* Section 1: Features */}
                <div className="mt-4 bg-white border-y border-gray-200">
                    <button 
                        onClick={onOpenRoleManager}
                        className="w-full flex items-center justify-between p-4 active:bg-gray-100 transition-colors"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-blue-500 p-1.5 rounded-[4px] text-white">
                                <Users size={20} />
                            </div>
                            <span className="text-[16px] text-black">角色模版管理</span>
                        </div>
                        <ChevronRight size={20} className="text-gray-400" />
                    </button>
                </div>

                 <div className="mt-4 px-4">
                    <p className="text-xs text-center text-gray-400">
                        本应用所有 AI 功能（聊天、图片识别、语音转文字）均依赖预配置的 Gemini API。
                    </p>
                 </div>

            </div>
        </div>
      </div>
    </>
  );
};
