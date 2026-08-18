import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FlowNavEntry } from '../types/flowNavigation';
import { toFlowNavEntry } from '../types/flowNavigation';

interface NavigationState {
  stack: FlowNavEntry[];
  activeIndex: number;
}

export function useFlowNavigation(rootFlow: FlowNavEntry | null) {
  const [state, setState] = useState<NavigationState>({
    stack: rootFlow ? [rootFlow] : [],
    activeIndex: 0,
  });

  useEffect(() => {
    if (!rootFlow) return;
    setState({
      stack: [toFlowNavEntry(rootFlow)],
      activeIndex: 0,
    });
  }, [rootFlow?.id]);

  const activeFlow = useMemo(
    () => state.stack[state.activeIndex] ?? null,
    [state.stack, state.activeIndex]
  );

  const pushFlow = useCallback((flow: FlowNavEntry) => {
    setState(({ stack, activeIndex }) => ({
      stack: [...stack.slice(0, activeIndex + 1), toFlowNavEntry(flow)],
      activeIndex: activeIndex + 1,
    }));
  }, []);

  const navigateToIndex = useCallback((index: number) => {
    setState(({ stack }) => {
      const nextIndex = Math.max(0, Math.min(index, stack.length - 1));
      return {
        stack: stack.slice(0, nextIndex + 1),
        activeIndex: nextIndex,
      };
    });
  }, []);

  return {
    stack: state.stack,
    activeIndex: state.activeIndex,
    activeFlow,
    pushFlow,
    navigateToIndex,
    isAtRoot: state.activeIndex === 0,
  };
}
