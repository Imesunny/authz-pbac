export function getTimelineBasedOnRecentInstance(recentInstanceDate: Date) {
  const now = new Date(recentInstanceDate);
  const currentMonth = now.getMonth();
  const currentQuarter = Math.floor(currentMonth / 3) + 1;
  const lastQuarter = currentQuarter === 1 ? 4 : currentQuarter - 1;

  let startMonth: number;
  const runningMonths: string[] = [];

  switch (lastQuarter) {
    case 1:
      startMonth = 0; // January
      break;
    case 2:
      startMonth = 3; // April
      break;
    case 3:
      startMonth = 6; // July
      break;
    case 4:
      startMonth = 9; // October
      break;
    default:
      throw new Error('Invalid quarter');
  }

  const quarterStartMonth = (currentQuarter - 1) * 3;
  for (let month = quarterStartMonth; month < currentMonth; month++) {
    const monthName = new Date(now.getFullYear(), month, 1).toLocaleString(
      'default',
      { month: 'long' },
    );
    runningMonths.push(monthName);
  }

  const startDate = new Date(now.getFullYear(), startMonth, 1);
  const endDate = new Date(now.getFullYear(), currentMonth, 0, 23, 59, 59, 999);

  return {
    startDate: startDate,
    endDate: endDate,
    timeline: {
      lastQuarter: `Q${lastQuarter}`,
      runningMonths: runningMonths,
    },
  };
}
