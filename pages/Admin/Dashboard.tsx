import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  FileText, 
  Briefcase, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  User, 
  ExternalLink,
  ChevronRight,
  CheckCircle2
} from 'lucide-react';
import { useData } from '../../context/DataContext';

const SidebarItem = ({ icon: Icon, label, path, active, onClick }: { icon: any, label: string, path: string, active: boolean, onClick?: () => void }) => (
  <Link
    to={path}
    onClick={onClick}
    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
      active 
        ? 'bg-brand-red text-white shadow-md' 
        : 'text-gray-600 hover:bg-red-50 hover:text-brand-red'
    }`}
  >
    <Icon size={20} className={`transition-transform duration-200 ${active ? 'scale-110' : 'group-hover:scale-110'}`} />
    <span className="font-medium">{label}</span>
    {active && <ChevronRight size={16} className="ml-auto opacity-50" />}
  </Link>
);

export const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Redirect to specific login route if not authenticated
  if (!user || !user.isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Overview', path: '/admin/dashboard' },
    { icon: FileText, label: 'Pages Management', path: '/admin/pages' },
    { icon: Briefcase, label: 'Services Management', path: '/admin/services' },
    { icon: Settings, label: 'Settings', path: '/admin/settings' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">
      {/* Sidebar Overlay for Mobile */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} shadow-2xl lg:shadow-none`}>
        <div className="h-full flex flex-col">
          <div className="h-20 flex items-center px-8 border-b border-gray-100 bg-gray-50">
             <div className="flex items-center gap-3">
               <div className="w-8 h-8 bg-brand-red rounded text-white flex items-center justify-center font-bold text-lg">L</div>
               <span className="text-xl font-bold text-gray-800">Admin<span className="text-brand-red">Portal</span></span>
             </div>
          </div>
          
          <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
            <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Main Menu</p>
            {navItems.map((item) => (
              <SidebarItem 
                key={item.path} 
                {...item} 
                active={location.pathname === item.path}
                onClick={() => setIsMobileMenuOpen(false)}
              />
            ))}
          </div>

          <div className="p-4 border-t border-gray-100 bg-gray-50">
            <Link 
              to="/"
              target="_blank"
              className="flex items-center space-x-3 px-4 py-3 mb-2 rounded-lg text-gray-600 hover:text-brand-red hover:bg-white transition-colors"
            >
              <ExternalLink size={18} />
              <span className="font-medium text-sm">Open Website</span>
            </Link>
            <button 
              onClick={handleLogout}
              className="flex items-center space-x-3 px-4 py-3 w-full rounded-lg text-red-600 hover:bg-red-50 transition-colors border border-transparent hover:border-red-100"
            >
              <LogOut size={18} />
              <span className="font-medium text-sm">Log Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:ml-72 min-h-screen w-full transition-all duration-300">
        {/* Top Header */}
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30 shadow-sm/50">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h2 className="text-xl font-bold text-gray-800 hidden sm:block">
              {navItems.find(i => i.path === location.pathname)?.label || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center ml-auto space-x-6">
            <div className="flex items-center space-x-3 pl-6 border-l border-gray-100">
              <div className="text-right hidden md:block">
                <p className="text-sm font-bold text-gray-800">{user?.username}</p>
                <p className="text-xs text-green-500 font-medium">● Online</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-brand-red border-2 border-white shadow-sm">
                <User size={20} />
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-x-hidden">
           <Outlet />
        </main>
      </div>
    </div>
  );
};

export const DashboardOverview = () => {
  const { services, pages } = useData();
  
  const stats = [
    { label: 'Total Pages', value: pages.length, icon: FileText, color: 'blue' },
    { label: 'Services Offered', value: services.length, icon: Briefcase, color: 'green' },
    { label: 'Active Services', value: services.filter(s => s.isVisible !== false).length, icon: CheckCircle2, color: 'purple' },
    { label: 'System Status', value: 'Active', icon: Settings, color: 'gray' },
  ];

  return (
    <div className="max-w-6xl">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center hover:shadow-md transition-shadow">
            <div className={`p-4 rounded-lg bg-${stat.color}-50 text-${stat.color}-600 mr-4`}>
              <stat.icon size={28} color={stat.color === 'gray' ? '#4b5563' : undefined} className={stat.color === 'blue' ? 'text-blue-600' : stat.color === 'green' ? 'text-green-600' : stat.color === 'purple' ? 'text-purple-600' : 'text-gray-600'} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
           <div className="flex justify-between items-center mb-6">
             <h3 className="text-lg font-bold text-gray-800">Recent Pages</h3>
             <Link to="/admin/pages" className="text-sm text-brand-red hover:underline font-medium">View All</Link>
           </div>
           <div className="space-y-4">
             {pages.slice(0, 5).map(page => (
               <div key={page.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                 <div className="flex items-center gap-3">
                   <FileText size={18} className="text-gray-400" />
                   <div>
                     <p className="font-medium text-gray-800">{page.title}</p>
                     <p className="text-xs text-gray-500">{page.lastModified}</p>
                   </div>
                 </div>
                 <span className={`px-2 py-1 rounded text-xs font-medium ${page.isVisible ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}>
                   {page.isVisible ? 'Active' : 'Draft'}
                 </span>
               </div>
             ))}
           </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
           <div className="flex justify-between items-center mb-6">
             <h3 className="text-lg font-bold text-gray-800">Services</h3>
             <Link to="/admin/services" className="text-sm text-brand-red hover:underline font-medium">View All</Link>
           </div>
           <div className="space-y-4">
             {services.slice(0, 5).map(service => (
               <div key={service.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100">
                 <div className="flex items-center gap-3">
                   <img src={service.iconUrl || 'https://via.placeholder.com/30'} alt="" className="w-8 h-8 object-contain" />
                   <p className="font-medium text-gray-800">{service.title}</p>
                 </div>
                 <span className={`px-2 py-1 rounded text-xs font-medium ${service.isVisible !== false ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                   {service.isVisible !== false ? 'Visible' : 'Hidden'}
                 </span>
               </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
};