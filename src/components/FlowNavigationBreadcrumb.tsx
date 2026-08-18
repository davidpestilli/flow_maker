import React from 'react';
import type { FlowNavEntry } from '../types/flowNavigation';

interface FlowNavigationBreadcrumbProps {
  stack: FlowNavEntry[];
  activeIndex: number;
  onNavigate: (index: number) => void;
  /** Estilo do texto para headers escuros (modal) ou claros (página pública) */
  tone?: 'dark' | 'light';
}

const FlowNavigationBreadcrumb: React.FC<FlowNavigationBreadcrumbProps> = ({
  stack,
  activeIndex,
  onNavigate,
  tone = 'dark',
}) => {
  const visibleItems = stack.slice(0, activeIndex + 1);
  if (visibleItems.length === 0) return null;

  const isDark = tone === 'dark';
  const linkColor = isDark ? '#93c5fd' : '#2563eb';
  const linkHoverBg = isDark ? 'rgba(59, 130, 246, 0.2)' : 'rgba(37, 99, 235, 0.08)';
  const currentColor = isDark ? '#ffffff' : '#1f2937';
  const separatorColor = isDark ? '#6ee7b7' : '#9ca3af';

  return (
    <nav
      aria-label="Navegação de fluxogramas"
      style={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 6,
        minWidth: 0,
      }}
    >
      {visibleItems.map((entry, index) => {
        const isCurrent = index === activeIndex;
        const isClickable = index < activeIndex;

        return (
          <React.Fragment key={`${entry.id}-${index}`}>
            {index > 0 && (
              <span
                aria-hidden
                style={{
                  color: separatorColor,
                  fontSize: '1rem',
                  fontWeight: 500,
                  userSelect: 'none',
                  padding: '0 2px',
                }}
              >
                ›
              </span>
            )}

            {isClickable ? (
              <button
                type="button"
                onClick={() => onNavigate(index)}
                title={`Ir para ${entry.title}`}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: linkColor,
                  fontSize: '1.125rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '2px 8px',
                  borderRadius: 6,
                  maxWidth: 280,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  textDecoration: 'underline',
                  textUnderlineOffset: 3,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = linkHoverBg;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                {entry.title}
              </button>
            ) : (
              <span
                aria-current={isCurrent ? 'page' : undefined}
                style={{
                  color: currentColor,
                  fontSize: '1.125rem',
                  fontWeight: 700,
                  padding: '2px 4px',
                  maxWidth: 320,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {index === 0 && activeIndex === 0 ? `🎯 ${entry.title}` : entry.title}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default FlowNavigationBreadcrumb;
