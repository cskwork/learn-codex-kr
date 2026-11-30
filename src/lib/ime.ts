import type { KeyboardEvent } from "react";

/**
 * Korean IME guard. The Enter that commits a Hangul syllable must not submit the
 * form: Safari reports it with isComposing false but keyCode 229.
 */
export function blockImeEnter(e: KeyboardEvent<HTMLInputElement>): void {
  if (e.key === "Enter" && (e.nativeEvent.isComposing || e.keyCode === 229)) {
    e.preventDefault();
  }
}
