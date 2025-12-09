
import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export type NotificationType = 'success' | 'error';

interface NotificationProps {
  type: NotificationType;
  message: string;
  isVisible: boolean;
  onClose: () => void;
}

export const Notification: React.FC<NotificationProps> = ({ type, message, isVisible, onClose }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  if (!isVisible) return null;

  return (
    <div className={`fixed bottom-8 right-8 z-[110] flex items-center p-4 rounded-xl shadow-xl border transform transition-all duration-300 animate-slide-in-right ${
      type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
    }`}>
      {type === 'success' ? <CheckCircle2 size={20} className="mr-3 text-green-600" /> : <AlertCircle size={20} className="mr-3 text-red-600" />}
      <span className="font-medium mr-4">{message}</span>
      <button onClick={onClose} className="opacity-60 hover:opacity-100 p-1 hover:bg-black/5 rounded">
        <X size={16} />
      </button>
    </div>
  );
};
