import React from 'react';
import { ToastProps } from '../../types';

export const Toast: React.FC<ToastProps> = ({ message }) => {
  if (!message) return null;
  return (
    <div role="status" className="lux-rise fixed inset-x-4 bottom-6 z-50 border border-lux-champagne bg-lux-surface px-4 py-3 text-center font-lux-body text-[14px] text-lux-ivory shadow-2xl sm:inset-x-auto sm:right-6 sm:text-left">
      {message}
    </div>
  );
};

export default Toast;
