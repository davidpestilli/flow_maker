// ai-assistant/utils/timeFormatter.ts
export const formatTime = (milliseconds: number): string => {
  const seconds = Math.floor(milliseconds / 1000);
  const ms = Math.floor((milliseconds % 1000) / 100);
  return `${seconds}.${ms}s`;
};