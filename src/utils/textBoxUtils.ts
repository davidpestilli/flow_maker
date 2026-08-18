import { STANDARD_NODE_SIZE } from './nodeDimensions';

export const TEXT_BOX_NODE_TYPES = ['textBox', 'textBoxDotted'] as const;

export type TextBoxNodeType = (typeof TEXT_BOX_NODE_TYPES)[number];

export function isTextBoxNodeType(type?: string | null): type is TextBoxNodeType {
  return type === 'textBox' || type === 'textBoxDotted';
}

export function isTextBoxDottedVariant(
  type?: string | null,
  data?: { label?: string; showDottedBorder?: boolean }
): boolean {
  return type === 'textBoxDotted'
    || data?.label === 'textBoxDotted'
    || Boolean(data?.showDottedBorder);
}

export function resolveTextBoxNodeType(
  type?: string | null,
  data?: { label?: string; showDottedBorder?: boolean }
): TextBoxNodeType {
  return isTextBoxDottedVariant(type, data) ? 'textBoxDotted' : 'textBox';
}

export function createTextBoxNodeData(variant: TextBoxNodeType) {
  const isDotted = variant === 'textBoxDotted';

  return {
    label: variant,
    text: 'Digite seu texto aqui...',
    width: STANDARD_NODE_SIZE,
    height: STANDARD_NODE_SIZE,
    minWidth: 100,
    minHeight: 50,
    backgroundColor: 'transparent',
    borderColor: isDotted ? '#9ca3af' : 'transparent',
    borderWidth: 0,
    padding: 8,
    hasShadow: false,
    showDottedBorder: isDotted,
    fontSize: 14,
    fontFamily: 'Inter',
    textAlign: 'center' as const,
    textColor: '#000000',
    isInteractive: false,
    actionType: 'none',
    linkedFlowId: '',
    customContent: {},
  };
}
