import React from 'react';
import { ToastProps } from '../../types';

export const Toast: React.FC<ToastProps> = ({ message }) => {
  if (!message) return null;
  return (
    <div className="fixed bottom-22 md:bottom-6 inset-x-4 sm:inset-x-auto sm:right-6 z-50 bg-[#252525]/92 backdrop-blur-2xl text-[#E5F52D] px-4 py-3 rounded-2xl border border-white/25 shadow-[0_14px_32px_rgba(0,0,0,0.28)] text-xs sm:text-sm font-extrabold text-center sm:text-left">
      {message}
    </div>
  );
};

export default Toast;
