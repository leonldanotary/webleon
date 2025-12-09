
import { ReactNode } from 'react';

export interface ServiceItem {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  iconUrl: string;
  path: string;
  features: string[];
  pricing?: string;
  heroImage?: string;
  isVisible?: boolean; // Added for Admin
}

export interface Page {
  id: string;
  title: string;
  slug: string;
  description: string;
  isVisible: boolean;
  lastModified: string;
  metaTitle?: string;
  metaDescription?: string;
}

export interface AdminUser {
  username: string;
  isAuthenticated: boolean;
}

export interface Testimonial {
  id: number;
  name: string;
  role: string;
  content: string;
  rating: number;
}

export interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

export interface NavItem {
  label: string;
  path: string;
  dropdown?: NavItem[];
  isButton?: boolean; // Helper for styling
}

export interface StatItem {
  value: string;
  label: string;
}

export interface TrustBadge {
  icon: ReactNode;
  title: string;
  description: string;
}
