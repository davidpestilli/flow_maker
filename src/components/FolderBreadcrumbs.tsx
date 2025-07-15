import React from 'react';
import type { BreadcrumbItem } from '../types/folderTypes';
import { FOLDER_CONSTANTS } from '../types/folderTypes';

interface FolderBreadcrumbsProps {
  breadcrumbs: BreadcrumbItem[];
  onNavigateToFolder: (folderId: string | null) => void;
}

const FolderBreadcrumbs: React.FC<FolderBreadcrumbsProps> = ({
  breadcrumbs,
  onNavigateToFolder
}) => {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '12px 16px',
      backgroundColor: '#f8fafc',
      borderRadius: '8px',
      marginBottom: '16px',
      fontSize: '0.875rem',
      overflowX: 'auto'
    }}>
      {breadcrumbs.map((item, index) => (
        <React.Fragment key={item.id || 'root'}>
          <button
            onClick={() => onNavigateToFolder(item.id)}
            style={{
              background: 'none',
              border: 'none',
              color: index === breadcrumbs.length - 1 ? '#1f2937' : '#6b7280',
              cursor: index === breadcrumbs.length - 1 ? 'default' : 'pointer',
              fontWeight: index === breadcrumbs.length - 1 ? '600' : '400',
              textDecoration: index === breadcrumbs.length - 1 ? 'none' : 'underline',
              padding: '4px',
              borderRadius: '4px',
              transition: 'background-color 0.2s',
              whiteSpace: 'nowrap'
            }}
            disabled={index === breadcrumbs.length - 1}
            onMouseEnter={(e) => {
              if (index !== breadcrumbs.length - 1) {
                e.currentTarget.style.backgroundColor = '#e5e7eb';
              }
            }}
            onMouseLeave={(e) => {
              if (index !== breadcrumbs.length - 1) {
                e.currentTarget.style.backgroundColor = 'transparent';
              }
            }}
          >
            {item.isRoot ? FOLDER_CONSTANTS.ICONS.ROOT : '📁'} {item.name}
          </button>
          
          {index < breadcrumbs.length - 1 && (
            <span style={{ color: '#9ca3af', userSelect: 'none' }}>
              〉
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export default FolderBreadcrumbs;