/** The token in a pasted invite link, or in the bare code from its end. Null when it is neither. */
export const InviteTokenFrom = (input: string): string | null => {
  const text = input.trim();
  return /\/invite\/([\w-]+)/.exec(text)?.[1] ?? (/^[\w-]{20,}$/.test(text) ? text : null);
};
