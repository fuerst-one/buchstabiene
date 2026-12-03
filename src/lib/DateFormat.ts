import dayjs, { dayjsTz, TimezoneDefault } from "@/dayjs";

export const DateFormat = {
  date: "YYYY-MM-DD",
  dateDisplay: "DD.MM.YYYY",
  dateTime: "YYYY-MM-DD HH:mm",
  dateTimeWithSeconds: "YYYY-MM-DD HH:mm:ss",
  dateTimeDisplay: "DD.MM.YYYY HH:mm",
};

export const gameDateString = (date?: dayjs.ConfigType) => {
  return dayjsTz(date).format(DateFormat.date);
};

const isGameDateString = (date: dayjs.ConfigType): date is string =>
  typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date);

export const gameDateDate = (date?: dayjs.ConfigType) => {
  // Plain dates are Berlin calendar days; parsing them in the runtime's local
  // timezone would shift the day on servers or browsers outside Berlin.
  return isGameDateString(date)
    ? dayjs.tz(date, TimezoneDefault)
    : dayjsTz(date);
};

// Date pickers render in the viewer's timezone. Noon UTC falls on the same
// calendar day everywhere between UTC-11 and UTC+11, unlike Berlin midnight.
export const calendarDate = (gameDate: string) => {
  const [year, month, day] = gameDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12));
};

// A clicked day arrives as local midnight of an unknown viewer timezone;
// shifting by 12h lands on that same day in UTC for UTC-11 to UTC+11.
export const gameDateFromCalendar = (clickedDay: Date) => {
  return dayjs(clickedDay).add(12, "hour").utc().format(DateFormat.date);
};
