import React, { useState } from 'react';
import { X, Plus, Trash2, Edit2, Settings } from 'lucide-react';
import { RoleTemplate } from '../types';

interface RoleManagerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  roles: RoleTemplate[];
  onUpdateRoles: (roles: RoleTemplate[]) => void;
}

export const RoleManagerDrawer: React.FC<RoleManagerDrawerProps> = ({ isOpen, onClose, roles, onUpdateRoles }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<RoleTemplate>>({});

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这个角色模版吗？')) {
      onUpdateRoles(roles.filter(r => r.id !== id));
    }
  };

  const handleEditStart = (role: RoleTemplate) => {
    setEditingId(role.id);
    setEditForm(role);
  };

  const handleSave = () => {
    if (!editForm.name || !editForm.systemInstruction) return;
    
    if (editingId === 'new') {
      const newRole: RoleTemplate = {
        id: Date.now().toString(),
        name: editForm.name,
        description: editForm.description || '',
        systemInstruction: editForm.systemInstruction
      };
      onUpdateRoles([...roles, newRole]);
    } else {
      onUpdateRoles(roles.map(r => r.id === editingId ? { ...r, ...editForm } as RoleTemplate : r));
    }
    setEditingId(null);
    setEditForm({});
  };

  const startNew = () => {
    setEditingId('new');
    setEditForm({ name: '', description: '', systemInstruction: '' });
  };

  // Improved Animation: duration-500 and cubic-bezier for smooth slide
  return (
    <>
        {/* Backdrop for better focus */}
        {isOpen && (
            <div className="fixed inset-0 bg-black/20 z-[90]" onClick={onClose}></div>
        )}
        <div 
            className={`fixed inset-y-0 right-0 z-[100] w-full sm:w-80 bg-[#EDEDED] shadow-2xl transform transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
            style={{ left: 'auto' }}
        >
        <div className="h-full flex flex-col">
            <div className="h-14 bg-[#EDEDED] border-b border-gray-300 flex items-center justify-between px-4">
                <h2 className="font-medium text-lg flex items-center gap-2"><Settings size={20}/> 角色模版管理</h2>
                <button onClick={onClose} className="p-2 text-black active:bg-gray-200 rounded-full">
                    <X size={24} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="bg-yellow-50 p-3 rounded text-sm text-yellow-800 mb-4">
                在此处设置AI的人设提示词，添加联系人时可直接调用。
            </div>

            {editingId === 'new' && (
                <div className="bg-white p-4 rounded-lg shadow-sm border-2 border-green-500">
                    <input 
                    className="w-full mb-2 p-2 border rounded" 
                    placeholder="角色名称 (如: 翻译官)"
                    value={editForm.name || ''}
                    onChange={e => setEditForm({...editForm, name: e.target.value})}
                    />
                    <input 
                    className="w-full mb-2 p-2 border rounded" 
                    placeholder="简短描述"
                    value={editForm.description || ''}
                    onChange={e => setEditForm({...editForm, description: e.target.value})}
                    />
                    <textarea 
                    className="w-full h-24 p-2 border rounded text-sm" 
                    placeholder="提示词 (System Prompt)..."
                    value={editForm.systemInstruction || ''}
                    onChange={e => setEditForm({...editForm, systemInstruction: e.target.value})}
                    />
                    <div className="flex justify-end gap-2 mt-2">
                        <button onClick={() => setEditingId(null)} className="px-3 py-1 text-gray-500">取消</button>
                        <button onClick={handleSave} className="px-3 py-1 bg-[#07C160] text-white rounded">保存</button>
                    </div>
                </div>
            )}

            {roles.map(role => (
                <div key={role.id} className="bg-white p-4 rounded-lg shadow-sm">
                {editingId === role.id ? (
                    <div className="space-y-2">
                        <input 
                        className="w-full p-2 border rounded" 
                        value={editForm.name}
                        onChange={e => setEditForm({...editForm, name: e.target.value})}
                        />
                        <input 
                        className="w-full p-2 border rounded" 
                        value={editForm.description}
                        onChange={e => setEditForm({...editForm, description: e.target.value})}
                        />
                        <textarea 
                        className="w-full h-32 p-2 border rounded text-sm" 
                        value={editForm.systemInstruction}
                        onChange={e => setEditForm({...editForm, systemInstruction: e.target.value})}
                        />
                        <div className="flex justify-end gap-2 mt-2">
                            <button onClick={() => setEditingId(null)} className="px-3 py-1 text-gray-500">取消</button>
                            <button onClick={handleSave} className="px-3 py-1 bg-[#07C160] text-white rounded">保存</button>
                        </div>
                    </div>
                ) : (
                    <>
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <h3 className="font-bold text-gray-800">{role.name}</h3>
                            <p className="text-xs text-gray-500">{role.description}</p>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => handleEditStart(role)} className="p-1 text-blue-500 hover:bg-blue-50 rounded"><Edit2 size={18}/></button>
                            <button onClick={() => handleDelete(role.id)} className="p-1 text-red-500 hover:bg-red-50 rounded"><Trash2 size={18}/></button>
                        </div>
                    </div>
                    <div className="bg-gray-50 p-2 rounded text-xs text-gray-600 line-clamp-3">
                        {role.systemInstruction}
                    </div>
                    </>
                )}
                </div>
            ))}

            {editingId !== 'new' && (
                <button onClick={startNew} className="w-full py-3 bg-white border border-dashed border-gray-300 text-gray-500 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50">
                    <Plus size={20} /> 新建角色模版
                </button>
            )}
            </div>
        </div>
        </div>
    </>
  );
};