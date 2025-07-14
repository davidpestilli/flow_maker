// PainelResumo/FlowCardSaveStatus.tsx - Status de salvamento do FlowCard
import React from 'react';

interface FlowCardSaveStatusProps {
  saveResult?: { success: boolean; message: string };
}

export const FlowCardSaveStatus: React.FC<FlowCardSaveStatusProps> = ({ saveResult }) => {
  if (!saveResult) return null;

  return (
    <div style={{
      marginBottom: '12px',
      padding: '8px',
      borderRadius: '4px',
      fontSize: '0.75rem',
      textAlign: 'center',
      backgroundColor: saveResult.success ? '#dcfce7' : '#fecaca',
      color: saveResult.success ? '#166534' : '#991b1b',
      border: `1px solid ${saveResult.success ? '#86efac' : '#fca5a5'}`
    }}>
      {saveResult.success ? '✅' : '❌'} {saveResult.message}
    </div>
  );
};