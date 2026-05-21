export function getTodayKST(): Date {
  const now = new Date();
  // Convert current system time to Asia/Seoul timezone string, then create a Date object
  const kstString = now.toLocaleString("en-US", { timeZone: "Asia/Seoul" });
  return new Date(kstString);
}

export function formatKoreanDate(date: Date): string {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const dayNames = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
  const dayName = dayNames[date.getDay()];
  return `${month}월 ${day}일 ${dayName}`;
}

export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

export function getWeekDates(date: Date): Date[] {
  const day = date.getDay(); // 0(일) ~ 6(토)
  // Shift so Monday is starting point (0 if Monday, etc.)
  const diffToMonday = day === 0 ? -6 : 1 - day;
  
  const monday = new Date(date);
  monday.setDate(date.getDate() + diffToMonday);
  
  const weekDates: Date[] = [];
  for (let i = 0; i < 5; i++) {
    const nextDate = new Date(monday);
    nextDate.setDate(monday.getDate() + i);
    weekDates.push(nextDate);
  }
  return weekDates;
}

export function getWeekOfMonth(date: Date): { month: number; week: number; text: string } {
  const targetDate = new Date(date);
  
  // We determine the week number in the current month
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth() + 1;
  const dateNum = targetDate.getDate();
  
  // First day of target date's month
  const firstDay = new Date(year, targetDate.getMonth(), 1).getDay();
  
  // Standard week calculation
  const week = Math.ceil((dateNum + firstDay) / 7);
  
  return {
    month,
    week,
    text: `${month}월 ${week}주차`
  };
}

export function getDefaultSelectedDate(today: Date): Date {
  const day = today.getDay();
  if (day >= 1 && day <= 5) {
    return today;
  }
  // Weekend: map to next Monday
  const result = new Date(today);
  if (day === 6) {
    // Saturday -> next Monday
    result.setDate(today.getDate() + 2);
  } else {
    // Sunday -> next Monday
    result.setDate(today.getDate() + 1);
  }
  return result;
}

export function getKoreanDayOfWeek(date: Date): string {
  const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
  return dayNames[date.getDay()];
}
