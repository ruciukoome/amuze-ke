import { format, addDays, parseISO } from 'date-fns';

/**
 * Formats a date string to display format (e.g., "Jan 15, 2025")
 */
export const formatDisplayDate = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    return format(date, 'MMM dd, yyyy');
  } catch (error) {
    console.error('Error formatting date:', error);
    return dateString;
  }
};

/**
 * Formats a date string to short format (e.g., "Jan 15")
 */
export const formatShortDate = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    return format(date, 'MMM dd');
  } catch (error) {
    console.error('Error formatting date:', error);
    return dateString;
  }
};

/**
 * Generates an array of dates from a start date
 */
export const generateDateRange = (startDate: string, numberOfDays: number): string[] => {
  try {
    const dates: string[] = [];
    const start = parseISO(startDate);
    
    for (let i = 0; i < numberOfDays; i++) {
      const date = addDays(start, i);
      dates.push(format(date, 'yyyy-MM-dd'));
    }
    
    return dates;
  } catch (error) {
    console.error('Error generating date range:', error);
    return [];
  }
};

/**
 * Maps day numbers to actual dates
 * @param startDate - Session start date (YYYY-MM-DD)
 * @param numberOfDays - Total number of days
 * @returns Array of objects with day number and date
 */
export const mapDaysToCalendarDates = (
  startDate: string | undefined,
  numberOfDays: number
): Array<{ dayNumber: number; date: string; label: string }> => {
  if (!startDate) {
    // Return days without dates if start date not configured
    return Array.from({ length: numberOfDays }, (_, i) => ({
      dayNumber: i + 1,
      date: '',
      label: `Day ${i + 1}`
    }));
  }

  const dates = generateDateRange(startDate, numberOfDays);
  return dates.map((date, index) => ({
    dayNumber: index + 1,
    date,
    label: `Day ${index + 1} (${formatShortDate(date)})`
  }));
};

/**
 * Maps day names (Monday, Friday) to actual calendar dates
 * Used for Little Forest program
 */
export const mapDayNamesToCalendarDates = (
  sessionSchedule?: Record<string, string>
): Array<{ value: string; label: string; date: string }> => {
  const defaultDays = [
    { value: 'Monday', label: 'Monday', date: '' },
    { value: 'Friday', label: 'Friday', date: '' }
  ];

  if (!sessionSchedule) {
    return defaultDays;
  }

  return defaultDays.map(day => {
    const date = sessionSchedule[day.value];
    return {
      ...day,
      date: date || '',
      label: date ? `${day.label} (${formatShortDate(date)})` : day.label
    };
  });
};
