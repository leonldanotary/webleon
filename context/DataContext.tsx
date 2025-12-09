
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ServiceItem, Page } from '../types';
import { SERVICES } from '../constants';

// Initial Pages Data representing the current site structure
const INITIAL_PAGES: Page[] = [
  { id: '1', title: 'Home', slug: '/', description: 'Expert Legal Assistance When You Need It Most.', isVisible: true, lastModified: new Date().toLocaleDateString() },
  { id: '2', title: 'About Us', slug: '/about', description: 'Over 15 Years of Dedicated Service in West Covina.', isVisible: true, lastModified: new Date().toLocaleDateString() },
  { id: '3', title: 'Services', slug: '/services', description: 'Comprehensive legal document assistance services.', isVisible: true, lastModified: new Date().toLocaleDateString() },
  { id: '4', title: 'Contact', slug: '/contact', description: 'Get in touch for a free consultation.', isVisible: true, lastModified: new Date().toLocaleDateString() },
  { id: '5', title: 'FAQ', slug: '/faq', description: 'Frequently Asked Questions about our services.', isVisible: true, lastModified: new Date().toLocaleDateString() },
  { id: '6', title: 'Resources', slug: '/resources', description: 'Helpful guides, forms, and information.', isVisible: true, lastModified: new Date().toLocaleDateString() },
  { id: '7', title: 'Intake Form', slug: '/intake', description: 'Secure client intake form.', isVisible: true, lastModified: new Date().toLocaleDateString() },
];

interface DataContextType {
  services: ServiceItem[];
  pages: Page[];
  addService: (service: ServiceItem) => void;
  updateService: (id: string, updatedService: Partial<ServiceItem>) => void;
  deleteService: (id: string) => void;
  addPage: (page: Page) => void;
  updatePage: (id: string, updatedPage: Partial<Page>) => void;
  deletePage: (id: string) => void;
  getVisibleServices: () => ServiceItem[];
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider = ({ children }: { children: ReactNode }) => {
  // Initialize services with visibility flag defaulting to true if not present
  const [services, setServices] = useState<ServiceItem[]>(
    SERVICES.map(s => ({ ...s, isVisible: s.isVisible !== false }))
  );
  const [pages, setPages] = useState<Page[]>(INITIAL_PAGES);

  const addService = (service: ServiceItem) => {
    setServices([...services, { ...service, isVisible: true }]);
  };

  const updateService = (id: string, updatedService: Partial<ServiceItem>) => {
    setServices(services.map(s => s.id === id ? { ...s, ...updatedService } : s));
  };

  const deleteService = (id: string) => {
    setServices(services.filter(s => s.id !== id));
  };

  const getVisibleServices = () => {
    return services.filter(s => s.isVisible !== false);
  };

  const addPage = (page: Page) => {
    setPages([...pages, page]);
  };

  const updatePage = (id: string, updatedPage: Partial<Page>) => {
    setPages(pages.map(p => p.id === id ? { ...p, ...updatedPage, lastModified: new Date().toLocaleDateString() } : p));
  };

  const deletePage = (id: string) => {
    setPages(pages.filter(p => p.id !== id));
  };

  return (
    <DataContext.Provider value={{ 
      services, pages, 
      addService, updateService, deleteService,
      addPage, updatePage, deletePage,
      getVisibleServices
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
