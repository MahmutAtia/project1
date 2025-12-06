import { TextSelection } from '@/types/reader';
import { useState } from 'react';

export const useTextSelection = () => {
  const [selection, setSelection] = useState<TextSelection | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);

  const startSelection = () => {
    setIsSelecting(true);
  };

  const updateSelection = (newSelection: TextSelection) => {
    setSelection(newSelection);
  };

  const endSelection = () => {
    setIsSelecting(false);
  };

  const clearSelection = () => {
    setSelection(null);
    setIsSelecting(false);
  };

  return {
    selection,
    isSelecting,
    startSelection,
    updateSelection,
    endSelection,
    clearSelection,
  };
};
