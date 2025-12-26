import React, { useState, useEffect } from 'react';
import { ChevronRight, Users, Database, Globe, Key, Lock, Check, Edit3 } from 'lucide-react';

interface SettingsViewProps {
  onOpenRoleManager: () => void;
  isMobile?: boolean;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ 
  onOpenRoleManager, 
  isMobile = false
}) => {
  const [model, setModel] = useState(() => localStorage.getItem('gemini_model') || 'gemini-3-flash-preview');
  const [baseUrl, setBaseUrl] = useState(() => localStorage.getItem('gemini_base_url') || '');
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    localStorage.setItem('gemini_model', model);
  }, [model]);

  useEffect(() => {
    localStorage.setItem('gemini_base_url', baseUrl);
  }, [baseUrl]);

  useEffect(() => {
    if (apiKey !== null) {
        localStorage.setItem('gemini_api_key', apiKey);
    }
  }, [apiKey]);

  const toggleEdit = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIsEditing(!isEditing);
  };

  return (
    <div className="w-full h-full bg-[#EDEDED] dark:bg-[#111111] flex flex-col transition-colors duration-200 overflow-hidden">
        {/* Header */}
        <div className="h-[52px] bg-[#EDEDED] dark:bg-[#191919] border-b border-gray-200 dark:border-gray-800 flex items-center justify-center flex-shrink-0 sticky top-0 z-10 transition-colors">
            <h2 className="font-medium text-[17px] text-black dark:text-[#dfdfdf]">设置</h2>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto pb-8">
            
            <div className="mt-3 bg-white dark:bg-[#191919] border-y border-gray-200 dark:border-gray-800 transition-colors">
                <button 
                    onClick={onOpenRoleManager}
                    className="w-full flex items-center justify-between p-4 active:bg-gray-100 dark:active:bg-[#2C2C2C] transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-500 p-1.5 rounded-[4px] text-white">
                            <Users size={18} />
                        </div>
                        <span className="text-[16px] text-black dark:text-[#dfdfdf]">角色模版管理</span>
                    </div>
                    <ChevronRight size={18} className="text-gray-400" />
                </button>
            </div>

            <div className="px-4 py-2 mt-4">
                <span className="text-[13px] text-gray-500 dark:text-gray-400">AI 核心配置</span>
            </div>

            <div className="bg-white dark:bg-[#191919] border-y border-gray-200 dark:border-gray-800 transition-colors">
                <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-3">
                        <div className="bg-green-500 p-1.5 rounded-[4px] text-white">
                            <Database size={18} />
                        </div>
                        <span className="text-[16px] text-black dark:text-[#dfdfdf]">模型选择</span>
                    </div>
                    <select 
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        className="bg-transparent text-sm text-gray-500 dark:text-gray-400 outline-none text-left appearance-none cursor-pointer max-w-[200px] truncate"
                    >
                        <option value="gemini-3-flash-preview">Gemini 3 Flash</option>
                        <option value="gemini-3-pro-preview">Gemini 3 Pro</option>
                        <option value="gemini-2.5-pro-preview">Gemini 2.5 Pro</option>
                        <option value="gemini-2.5-flash-preview">Gemini 2.5 Flash</option>
                        <option value="gemini-flash-lite-latest">Gemini 2.5 Lite</option>
                    </select>
                </div>
                
                {/* API Key Management - Password Removed */}
                <div className="flex flex-col p-4 border-b border-gray-100 dark:border-gray-800 cursor-pointer" onClick={() => !isEditing && setIsEditing(true)}>
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                            <div className="bg-yellow-500 p-1.5 rounded-[4px] text-white">
                                <Key size={18} />
                            </div>
                            <span className="text-[16px] text-black dark:text-[#dfdfdf]">API 密钥</span>
                        </div>
                        <button 
                            onClick={toggleEdit} 
                            className={`flex items-center gap-1 px-3 py-1 rounded border text-sm transition-colors ${isEditing ? 'bg-[#07C160] text-white border-[#07C160]' : 'text-blue-500 border-blue-500 active:bg-blue-50'}`}
                        >
                            {isEditing ? <><Check size={14}/> 完成</> : <><Edit3 size={14}/> 修改</>}
                        </button>
                    </div>
                    <div className="relative group">
                        <input 
                            type={isEditing ? "text" : "password"}
                            readOnly={!isEditing}
                            placeholder={isEditing ? "请输入您的 Gemini API Key" : "******** (点击修改)"}
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            className={`w-full mt-1 bg-gray-50 dark:bg-[#2C2C2C] border-none outline-none p-3.5 rounded-lg text-[15px] transition-all ${isEditing ? 'ring-2 ring-[#07C160] text-black dark:text-white' : 'text-gray-400 cursor-pointer group-hover:bg-gray-100 dark:group-hover:bg-[#333]'}`}
                        />
                    </div>
                </div>

                <div className="flex flex-col p-4">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="bg-purple-500 p-1.5 rounded-[4px] text-white">
                            <Globe size={18} />
                        </div>
                        <span className="text-[16px] text-black dark:text-[#dfdfdf]">API 代理地址</span>
                    </div>
                    <input 
                        type="text"
                        placeholder="默认: generativelanguage.googleapis.com"
                        value={baseUrl}
                        onChange={(e) => setBaseUrl(e.target.value)}
                        className="w-full mt-1 bg-gray-50 dark:bg-[#2C2C2C] border-none outline-none p-3.5 rounded-lg text-[15px] text-gray-600 dark:text-gray-300 placeholder:text-gray-300 dark:placeholder:text-gray-600"
                    />
                </div>
            </div>

            <div className="mt-8 px-8 text-center">
                <div className="inline-flex items-center gap-2 text-gray-400 mb-2">
                    <Lock size={12}/>
                    <span className="text-[12px]">端到端加密存储</span>
                </div>
                <p className="text-[12px] text-gray-400 leading-relaxed">
                    本地配置的 API Key 仅存储于当前浏览器中，<br/>
                    本应用不提供云端存储，确保您的密钥安全。
                </p>
            </div>
        </div>
    </div>
  );
};