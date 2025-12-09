import React, { useState } from 'react';
import { COMPANY_INFO } from '../../constants';
import { Save, Lock, Bell, Globe } from 'lucide-react';
import { Notification, NotificationType } from '../../components/ui/Notification';

const SettingsPage = () => {
  const [notify, setNotify] = useState<{ show: boolean; type: NotificationType; msg: string }>({ show: false, type: 'success', msg: '' });
  const [activeTab, setActiveTab] = useState('general');

  // Mock state for settings
  const [companyName, setCompanyName] = useState(COMPANY_INFO.name);
  const [email, setEmail] = useState(COMPANY_INFO.email);
  const [phone, setPhone] = useState(COMPANY_INFO.phone);
  const [address, setAddress] = useState(COMPANY_INFO.address);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would update a backend or the DataContext
    setNotify({ show: true, type: 'success', msg: 'Settings saved successfully' });
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Manage global application settings.</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="flex border-b border-gray-200">
          {[
            { id: 'general', label: 'General Info', icon: Globe },
            { id: 'security', label: 'Security', icon: Lock },
            { id: 'notifications', label: 'Notifications', icon: Bell },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center px-6 py-4 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-red-50 text-brand-red border-b-2 border-brand-red'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <tab.icon size={18} className="mr-2" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-8">
          {activeTab === 'general' && (
            <form onSubmit={handleSave} className="space-y-6 max-w-2xl">
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Company Name</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none"
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-red focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="flex items-center px-6 py-2 bg-brand-red text-white rounded-lg hover:bg-brand-darkRed font-medium shadow-md transition-all transform hover:-translate-y-0.5"
                >
                  <Save size={18} className="mr-2" /> Save Changes
                </button>
              </div>
            </form>
          )}

          {activeTab === 'security' && (
            <div className="max-w-2xl space-y-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="text-yellow-800 font-bold flex items-center mb-2">
                  <Lock size={18} className="mr-2" /> Admin Credentials
                </h3>
                <p className="text-sm text-yellow-700 mb-4">
                  Default admin credentials are currently set to <strong>admin / 1234</strong>. 
                  For a production environment, you should implement a real backend authentication system.
                </p>
                <button className="px-4 py-2 bg-white border border-yellow-300 text-yellow-800 rounded text-sm font-medium hover:bg-yellow-100 transition-colors">
                  Change Password
                </button>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="max-w-2xl">
              <div className="space-y-4">
                <label className="flex items-center justify-between p-4 border border-gray-200 rounded-lg bg-gray-50 cursor-not-allowed opacity-75">
                  <div>
                    <h3 className="font-bold text-gray-800">Email Notifications</h3>
                    <p className="text-sm text-gray-500">Receive emails for new intake submissions</p>
                  </div>
                  <div className="relative inline-block w-12 h-6 transition duration-200 ease-in-out bg-green-500 rounded-full">
                     <span className="absolute left-0 inline-block w-6 h-6 bg-white border border-gray-300 rounded-full shadow transform translate-x-6"></span>
                  </div>
                </label>
              </div>
            </div>
          )}
        </div>
      </div>

      <Notification 
        type={notify.type} 
        message={notify.msg} 
        isVisible={notify.show} 
        onClose={() => setNotify({ ...notify, show: false })} 
      />
    </div>
  );
};

export default SettingsPage;