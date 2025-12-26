import React, { useState } from 'react';
import { X, Settings } from 'lucide-react';
import { RoleTemplate } from '../types';

interface AddContactModalProps {
  onClose: () => void;
  onAdd: (name: string, systemInstruction: string) => void;
  onOpenRoleManager: () => void;
  roleTemplates: RoleTemplate[];
}

export const AddContactModal: React.FC<AddContactModalProps> = ({ onClose, onAdd, onOpenRoleManager, roleTemplates }) => {
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('custom');
  const [customPrompt, setCustomPrompt] = useState('');

  const handleConfirm = () => {
    if (!name.trim()) return;
    
    let instruction = customPrompt;
    if (selectedRole !== 'custom') {
        const role = roleTemplates.find(r => r.id === selectedRole);
        if (role) instruction = role.systemInstruction;
    }

    onAdd(name, instruction);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white w-full max-w-sm rounded-lg overflow-hidden shadow-xl animate-in fade-in zoom-in duration-200">
        <div className="bg-[#EDEDED] px-4 py-3 flex justify-between items-center border-b border-gray-200">
          <h3 className="font-medium text-black">添加联系人</h3>
          <div className="flex items-center gap-3">
              <button 
                onClick={onOpenRoleManager} 
                className="text-gray-600 hover:text-black hover:bg-gray-200 p-1 rounded transition-colors"
                title="管理角色模版"
              >
                  <Settings size={20} />
              </button>
              <button onClick={onClose}><X size={24} className="text-black"/></button>
          </div>
        </div>
        
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">备注名</label>
            <input 
              type="text" 
              className="w-full border-b border-green-500 outline-none py-1 bg-transparent"
              placeholder="输入名字"
              value={name}
              onChange={e => setName(e.target.value)}
              autoFocus
            />
          </div>

          <div>
             <label className="block text-sm font-medium text-gray-700 mb-2">选择身份 (人设)</label>
             <div className="flex flex-wrap gap-2">
                {roleTemplates.map(role => (
                    <button
                        key={role.id}
                        onClick={() => {
                            setSelectedRole(role.id);
                            setCustomPrompt(role.systemInstruction); // Pre-fill for editing if they switch back to custom
                        }}
                        className={`px-3 py-1 rounded-full text-xs border ${selectedRole === role.id ? 'bg-[#07C160] text-white border-[#07C160]' : 'bg-gray-100 text-gray-600 border-transparent'}`}
                    >
                        {role.name}
                    </button>
                ))}
                <button
                    onClick={() => setSelectedRole('custom')}
                    className={`px-3 py-1 rounded-full text-xs border ${selectedRole === 'custom' ? 'bg-[#07C160] text-white border-[#07C160]' : 'bg-gray-100 text-gray-600 border-transparent'}`}
                >
                    自定义
                </button>
             </div>
          </div>

          <div>
             <label className="block text-sm font-medium text-gray-700 mb-1">
                {selectedRole === 'custom' ? '自定义提示词' : '已选提示词预览'}
             </label>
             <textarea 
                className={`w-full h-24 p-2 border rounded text-sm bg-gray-50 ${selectedRole !== 'custom' ? 'text-gray-500' : ''}`}
                placeholder="你是一个..."
                value={selectedRole === 'custom' ? customPrompt : (roleTemplates.find(r => r.id === selectedRole)?.systemInstruction || '')}
                onChange={e => setCustomPrompt(e.target.value)}
                readOnly={selectedRole !== 'custom'}
             />
          </div>

          <button 
            onClick={handleConfirm}
            disabled={!name.trim()}
            className="w-full bg-[#07C160] text-white py-2 rounded font-medium disabled:opacity-50 active:bg-[#06ad56]"
          >
            添加到通讯录
          </button>
        </div>
      </div>
    </div>
  );
};