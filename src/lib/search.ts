export const normalizeSearch = (value: string) => value
  .toLowerCase()
  .replace(/([a-z]{2,4})\s+(\d)/g, '$1$2')
  .replace(/\s+/g, ' ')
  .trim();
