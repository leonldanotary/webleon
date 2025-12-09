
import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { ServiceItem } from '../../types';
import { Edit2, Eye, EyeOff, Plus, Search, Trash2, Image as ImageIcon, Check, X } from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { Notification, NotificationType } from '../../components/ui/Notification';

const ServicesManagement = () => {
  const { services, updateService, addService, deleteService } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Partial<ServiceItem>>({});
  const [notify, setNotify] = useState<{ show: boolean; type: NotificationType; msg: string }>({ show: false, type: 'success', msg: '' });
  const [tempFeature, setTempFeature] = useState('');

  const filteredServices = services.filter(s => 
    s.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingService.id) {
      updateService(editingService.id, editingService);
      showNotification('success', 'Service updated successfully');
    } else {
      const newId = editingService.title?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || Date.now().toString();
      addService({ 
        ...editingService, 
        id: newId,
        features: editingService.features || [],
        isVisible: true,
        path: `/services/${newId}`
      } as ServiceItem);
      showNotification('success', 'New service added successfully');
    }
    setIsModalOpen(false);
  };

  const showNotification = (type: NotificationType, msg: string) => {
    setNotify({ show: true, type, msg });
  };

  const openEdit = (service: ServiceItem) => {
    setEditingService({ ...service });
    setIsModalOpen(true);
  };

  const openAdd = () => {
    setEditingService({ title: '', shortDescription: '', fullDescription: '', pricing: '', iconUrl: '', features: [] });
    setIsModalOpen(true);
  };

  const addFeature = () => {
    if (tempFeature.trim()) {
      setEditingService(prev => ({
        ...prev,
        features: [...(prev.features || []), tempFeature.trim()]
      }));
      setTempFeature('');
    }
  };

  const removeFeature = (index: number) => {
    setEditingService(prev => ({
      ...prev,
      features: prev.features?.filter((_, i) => i !== index)
    }));
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
           <h1 className="text-2xl font-bold text-gray-800">Services Management</h1>
           <p className="text-gray-500 text-sm mt-1">Manage your service offerings.</p>
        </div>
        <button onClick={openAdd} className="flex items-center px-4 py-2 bg-brand-red text-white rounded-lg hover:bg-brand-darkRed transition-all shadow-sm hover:shadow-md">
          <Plus size={18} className="mr-2" /> Add New Service
        </button>
      </div>

      <div className="mb-6 relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
        <input 
            type="text" 
            placeholder="Search services..." 
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none transition-all shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredServices.map(service => (
          <div key={service.id} className={`bg-white rounded-xl shadow-sm border group transition-all duration-300 hover:shadow-md ${service.isVisible !== false ? 'border-gray-200' : 'border-red-200 bg-red-50/50'}`}>
            <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                <div className="w-14 h-14 bg-gray-50 rounded-xl p-3 border border-gray-100 flex items-center justify-center">
                    <img src={service.iconUrl || 'https://via.placeholder.com/50'} alt="" className="w-full h-full object-contain" />
                </div>
                <div className="flex space-x-1">
                    <button 
                    onClick={() => updateService(service.id, { isVisible: service.isVisible === false ? true : false })}
                    className={`p-2 rounded-lg transition-colors ${service.isVisible !== false ? 'text-gray-400 hover:text-gray-600 hover:bg-gray-100' : 'text-red-500 hover:text-red-700 hover:bg-red-100'}`}
                    title={service.isVisible !== false ? "Hide Service" : "Show Service"}
                    >
                    {service.isVisible !== false ? <Eye size={18} /> : <EyeOff size={18} />}
                    </button>
                    <button onClick={() => openEdit(service)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                    <Edit2 size={18} />
                    </button>
                    <button 
                    onClick={() => { if(window.confirm('Delete this service?')) { deleteService(service.id); showNotification('success', 'Service deleted'); } }}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                    >
                    <Trash2 size={18} />
                    </button>
                </div>
                </div>
                
                <h3 className="text-lg font-bold text-gray-800 mb-2">{service.title}</h3>
                <p className="text-sm text-gray-500 line-clamp-2 mb-4 h-10">{service.shortDescription}</p>
                
                <div className="flex items-center justify-between pt-4 border-t border-gray-100 mt-4">
                    <span className="text-sm font-bold text-brand-red bg-red-50 px-3 py-1 rounded-full">{service.pricing || 'Custom Pricing'}</span>
                    <span className="text-xs text-gray-400 font-medium">{service.features?.length || 0} Features</span>
                </div>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingService.id ? "Edit Service" : "Add New Service"}>
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-1">Service Title <span className="text-red-500">*</span></label>
              <input 
                type="text" required
                value={editingService.title || ''}
                onChange={(e) => setEditingService({...editingService, title: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none"
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Price</label>
              <input 
                type="text"
                value={editingService.pricing || ''}
                onChange={(e) => setEditingService({...editingService, pricing: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none"
                placeholder="e.g. Starting at $299"
              />
            </div>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Icon URL</label>
              <div className="flex gap-2">
                <input 
                  type="text"
                  value={editingService.iconUrl || ''}
                  onChange={(e) => setEditingService({...editingService, iconUrl: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none"
                />
                {editingService.iconUrl && (
                    <div className="w-10 h-10 border rounded bg-gray-50 flex items-center justify-center flex-shrink-0">
                        <img src={editingService.iconUrl} className="w-8 h-8 object-contain" alt="" />
                    </div>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Short Description <span className="text-red-500">*</span></label>
            <input 
              type="text" required
              value={editingService.shortDescription || ''}
              onChange={(e) => setEditingService({...editingService, shortDescription: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none"
              placeholder="Brief summary for list view"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Full Description</label>
            <textarea 
              rows={4}
              value={editingService.fullDescription || ''}
              onChange={(e) => setEditingService({...editingService, fullDescription: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none"
              placeholder="Detailed explanation for service page"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Features</label>
            <div className="flex gap-2 mb-3">
               <input 
                 type="text"
                 value={tempFeature}
                 onChange={(e) => setTempFeature(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                 className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none"
                 placeholder="Add a feature..."
               />
               <button type="button" onClick={addFeature} className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 rounded-lg font-medium transition-colors">Add</button>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100 space-y-2 max-h-40 overflow-y-auto">
               {editingService.features?.length === 0 && <p className="text-sm text-gray-400 text-center italic">No features added yet.</p>}
               {editingService.features?.map((feat, idx) => (
                   <div key={idx} className="flex justify-between items-center bg-white p-2 rounded border border-gray-200 text-sm">
                      <span className="flex items-center"><Check size={14} className="text-green-500 mr-2"/> {feat}</span>
                      <button type="button" onClick={() => removeFeature(idx)} className="text-gray-400 hover:text-red-500"><X size={14} /></button>
                   </div>
               ))}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition-colors">Cancel</button>
            <button type="submit" className="px-6 py-2 bg-brand-red text-white rounded-lg hover:bg-brand-darkRed font-medium shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5">
               {editingService.id ? 'Save Changes' : 'Create Service'}
            </button>
          </div>
        </form>
      </Modal>

      <Notification 
        type={notify.type} 
        message={notify.msg} 
        isVisible={notify.show} 
        onClose={() => setNotify({ ...notify, show: false })} 
      />
    </div>
  );
};

export default ServicesManagement;
