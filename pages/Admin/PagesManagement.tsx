
import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Page } from '../../types';
import { Edit2, Eye, EyeOff, Plus, Search, Trash2, Calendar, FileText } from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { Notification, NotificationType } from '../../components/ui/Notification';

const PagesManagement = () => {
  const { pages, updatePage, addPage, deletePage } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<Partial<Page>>({});
  const [notify, setNotify] = useState<{ show: boolean; type: NotificationType; msg: string }>({ show: false, type: 'success', msg: '' });

  const filteredPages = pages.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPage.id) {
      updatePage(editingPage.id, editingPage);
      showNotification('success', 'Page updated successfully');
    } else {
      const newPage: Page = {
        ...editingPage as Page,
        id: Date.now().toString(),
        lastModified: new Date().toLocaleDateString(),
        isVisible: true
      };
      addPage(newPage);
      showNotification('success', 'New page added successfully');
    }
    setIsModalOpen(false);
  };

  const showNotification = (type: NotificationType, msg: string) => {
    setNotify({ show: true, type, msg });
  };

  const openEdit = (page: Page) => {
    setEditingPage({ ...page });
    setIsModalOpen(true);
  };

  const openAdd = () => {
    setEditingPage({ title: '', slug: '/', description: '' });
    setIsModalOpen(true);
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
           <h1 className="text-2xl font-bold text-gray-800">Pages Management</h1>
           <p className="text-gray-500 text-sm mt-1">Manage content for your website pages.</p>
        </div>
        <button onClick={openAdd} className="flex items-center px-4 py-2 bg-brand-red text-white rounded-lg hover:bg-brand-darkRed transition-all shadow-sm hover:shadow-md">
          <Plus size={18} className="mr-2" /> Add New Page
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search pages..." 
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-gray-600 text-xs font-semibold uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">URL Slug</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Last Modified</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPages.map(page => (
                <tr key={page.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-6 py-4">
                     <div className="flex items-center">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded mr-3">
                           <FileText size={18} />
                        </div>
                        <span className="font-medium text-gray-800">{page.title}</span>
                     </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500 font-mono text-xs bg-gray-50/50 rounded px-2 py-1 w-fit">{page.slug}</td>
                  <td className="px-6 py-4">
                    <button 
                       onClick={() => updatePage(page.id, { isVisible: !page.isVisible })}
                       className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${page.isVisible ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
                    >
                      {page.isVisible ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-sm">
                     <div className="flex items-center gap-2">
                        <Calendar size={14} className="text-gray-400" />
                        {page.lastModified}
                     </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                        onClick={() => openEdit(page)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors tooltip"
                        title="Edit Page"
                        >
                        <Edit2 size={18} />
                        </button>
                        <button 
                        onClick={() => { if(window.confirm('Delete this page? This action cannot be undone.')) { deletePage(page.id); showNotification('success', 'Page deleted'); } }}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Page"
                        >
                        <Trash2 size={18} />
                        </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredPages.length === 0 && (
                 <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                       No pages found matching your search.
                    </td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingPage.id ? "Edit Page" : "Add New Page"}>
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Page Title <span className="text-red-500">*</span></label>
                <input 
                type="text" 
                required
                value={editingPage.title || ''}
                onChange={(e) => setEditingPage({...editingPage, title: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none transition-all"
                placeholder="e.g. Home"
                />
            </div>
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">URL Slug <span className="text-red-500">*</span></label>
                <input 
                type="text" 
                required
                value={editingPage.slug || ''}
                onChange={(e) => setEditingPage({...editingPage, slug: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none transition-all font-mono text-sm"
                placeholder="e.g. /about"
                />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">Meta Description (SEO)</label>
            <p className="text-xs text-gray-500 mb-2">A short summary of the page content for search engines.</p>
            <textarea 
              rows={3}
              value={editingPage.description || ''}
              onChange={(e) => setEditingPage({...editingPage, description: e.target.value})}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none transition-all"
            />
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition-colors">Cancel</button>
            <button type="submit" className="px-6 py-2 bg-brand-red text-white rounded-lg hover:bg-brand-darkRed font-medium shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5">
               {editingPage.id ? 'Save Changes' : 'Create Page'}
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

export default PagesManagement;
