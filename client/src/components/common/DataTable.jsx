import React from 'react';
import EmptyState from './EmptyState';

const DataTable = ({ columns, data, isLoading, onRowClick, emptyStateProps }) => {
  if (isLoading) {
    return (
      <div className="w-full glass-card overflow-hidden">
        <div className="animate-pulse flex flex-col">
          <div className="h-12 bg-[var(--bg-tertiary)] border-b border-[var(--border-color)]"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-[var(--bg-card)] border-b border-[var(--border-color)] flex items-center px-6">
              <div className="h-4 bg-[var(--bg-secondary)] rounded w-full"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return <EmptyState {...emptyStateProps} />;
  }

  return (
    <div className="w-full glass-card overflow-hidden overflow-x-auto custom-scrollbar">
      <table className="w-full text-left border-collapse min-w-max">
        <thead>
          <tr className="bg-[var(--bg-tertiary)] text-[var(--text-secondary)] text-sm uppercase tracking-wider border-b border-[var(--border-color)]">
            {columns.map((col, i) => (
              <th key={i} className={`px-6 py-4 font-medium ${col.className || ''}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-color)]">
          {data.map((row, rowIndex) => (
            <tr 
              key={row.id || row._id || rowIndex} 
              onClick={() => onRowClick && onRowClick(row)}
              className={`group hover:bg-[var(--bg-glass-hover)] transition-colors ${onRowClick ? 'cursor-pointer' : ''}`}
            >
              {columns.map((col, colIndex) => (
                <td key={colIndex} className={`px-6 py-4 text-sm ${col.cellClassName || ''}`}>
                  {col.accessor ? (
                    typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor]
                  ) : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
