import React from 'react';
import { FiInbox } from 'react-icons/fi';

const EmptyState = ({ 
  title = "No data found", 
  description = "Get started by creating a new record.",
  action 
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center glass-card border-dashed">
      <div className="w-16 h-16 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center mb-4">
        <FiInbox className="w-8 h-8 text-[var(--text-muted)]" />
      </div>
      <h3 className="text-lg font-medium text-white mb-1">{title}</h3>
      <p className="text-sm text-[var(--text-secondary)] mb-6 max-w-sm">{description}</p>
      {action}
    </div>
  );
};

export default EmptyState;
