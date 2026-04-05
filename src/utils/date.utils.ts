import * as ms from 'ms';

const isDateOlder = (date: Date, threshold: ms.StringValue): boolean => {
  const thresholdMs = ms(threshold);
  return Date.now() - date.getTime() > thresholdMs;
};

const addDaysToDate = (days: number, date = new Date()): Date =>
  new Date(date.getTime() + days * 24 * 60 * 60 * 1000);

const getDeadline = (threshold: ms.StringValue): Date => {
  const thresholdMs = ms(threshold);
  return new Date(Date.now() - thresholdMs);
};

export { addDaysToDate, isDateOlder, getDeadline };
