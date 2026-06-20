import React, { useState } from 'react';
import { FiX } from 'react-icons/fi';

const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-md' }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-0">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className={`glass-card w-full ${maxWidth} relative z-10 animate-scaleIn flex flex-col max-h-[90vh]`}>
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-[var(--border-color)]">
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          <button 
            onClick={onClose}
            className="text-[var(--text-muted)] hover:text-white transition-colors p-1 rounded-md hover:bg-[var(--bg-secondary)]"
          >
            <FiX size={20} />
          </button>
        </div>
        
        <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
