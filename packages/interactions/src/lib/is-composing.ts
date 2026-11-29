/**
 * Whether a key was pressed while composing text with an IME (Korean, Japanese…). Enter, Esc and the arrows
 * then belong to the IME (commit, cancel, pick a candidate). Safari sends the committing Enter after the
 * composition ends with isComposing false, so keyCode 229 is checked too.
 */
export const isComposing = (event: { isComposing: boolean; keyCode: number }) =>
  event.isComposing || event.keyCode === 229;
