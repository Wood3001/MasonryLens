/**
 * Navigation shortcuts: Space (toggle details), 1-5 (rate), 0 (clear rating),
 * L (like), Esc (close), Arrow keys (prev/next).
 */
import { useEffect } from 'react';

interface KeyboardShortcutHandlers {
  onNext?: () => void;
  onPrev?: () => void;
  onEscape?: () => void;
  onToggleLike?: () => void;
  onRate?: (rating: number) => void;
  onSpace?: () => void;
  /** When false, no listener is attached (e.g. inspector is closed). */
  enabled?: boolean;
}

export function useKeyboardShortcuts({
  onNext,
  onPrev,
  onEscape,
  onToggleLike,
  onRate,
  onSpace,
  enabled = true,
}: KeyboardShortcutHandlers): void {
  useEffect(() => {
    if (!enabled) return;

    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;

      switch (event.key) {
        case 'ArrowRight':
          onNext?.();
          break;
        case 'ArrowLeft':
          onPrev?.();
          break;
        case 'Escape':
          onEscape?.();
          break;
        case 'l':
        case 'L':
          onToggleLike?.();
          break;
        case ' ':
          event.preventDefault();
          onSpace?.();
          break;
        case '0':
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
          onRate?.(Number(event.key));
          break;
        default:
          break;
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, onNext, onPrev, onEscape, onToggleLike, onRate, onSpace]);
}
