import React from 'react';
import { FileText, GitBranch, MousePointerClick } from 'lucide-react';
import type { InteractionHint } from '../utils/interactionMeta';
import { INTERACTIVE_ACCENT } from '../utils/interactionMeta';

interface InteractiveNodeIndicatorProps {
  hint?: InteractionHint | null;
}

const ICONS = {
  subflow: GitBranch,
  custom: FileText,
  default: MousePointerClick,
} as const;

const InteractiveNodeIndicator: React.FC<InteractiveNodeIndicatorProps> = ({
  hint,
}) => {
  if (!hint) return null;

  const Icon = ICONS[hint.icon] ?? ICONS.default;

  return (
    <>
      {/* Badge no canto superior direito */}
      <div
        aria-label={hint.tooltipTitle}
        style={{
          position: 'absolute',
          top: -10,
          right: -10,
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          padding: '3px 8px',
          background: INTERACTIVE_ACCENT,
          color: '#fff',
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: '0.02em',
          borderRadius: 999,
          boxShadow: '0 2px 6px rgba(37, 99, 235, 0.35)',
          pointerEvents: 'none',
          zIndex: 8,
          whiteSpace: 'nowrap',
        }}
      >
        <Icon size={11} strokeWidth={2.5} />
        <span>{hint.badgeLabel}</span>
      </div>

      {/* Tooltip no hover (via grupo do nó pai) */}
      <div
        role="tooltip"
        className="interactive-node-tooltip"
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 'calc(100% + 10px)',
          transform: 'translateX(-50%)',
          minWidth: 160,
          maxWidth: 240,
          padding: '8px 12px',
          background: '#1e293b',
          color: '#f8fafc',
          fontSize: 12,
          lineHeight: 1.35,
          borderRadius: 8,
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.28)',
          pointerEvents: 'none',
          zIndex: 20,
          opacity: 0,
          visibility: 'hidden',
          transition: 'opacity 0.15s ease, visibility 0.15s ease',
        }}
      >
        <div style={{ fontWeight: 600 }}>{hint.tooltipTitle}</div>
        {hint.tooltipDetail && (
          <div style={{ marginTop: 4, fontSize: 11, color: '#cbd5e1' }}>
            {hint.tooltipDetail}
          </div>
        )}
        <div
          aria-hidden
          style={{
            position: 'absolute',
            left: '50%',
            bottom: -5,
            width: 10,
            height: 10,
            background: '#1e293b',
            transform: 'translateX(-50%) rotate(45deg)',
          }}
        />
      </div>

    </>
  );
};

export default InteractiveNodeIndicator;
