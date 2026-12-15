import type { AttendanceLog, BatchId, RollCallStudent } from '../types/portal';
import { daysAgoDate, formatInputDate, formatLogDateLabel } from './time';

export interface RoutineSession {
  id: string;
  batchId: BatchId;
  title: string;
  hall: string;
  timeLabel: string;
  startMinutes: number;
  endMinutes: number;
  status: 'completed' | 'ongoing' | 'upcoming';
}

export interface DailyRoutine {
  dateKey: string;
  weekdayName: string;
  routineTitle: string;
  dutyTiming: string;
  isWeekend: boolean;
  sessions: RoutineSession[];
}

interface SessionTemplate {
  id: string;
  batchId: BatchId;
  title: string;
  hall: string;
  timeLabel: string;
  startMinutes: number;
  endMinutes: number;
}

const WEEKDAY_SESSIONS: SessionTemplate[] = [
  {
    id: 'wd-1',
    batchId: '12th',
    title: '12th Std (+2) Maths & EMC',
    hall: 'Hall 1',
    timeLabel: '06:30 AM – 08:00 AM',
    startMinutes: 6 * 60 + 30,
    endMinutes: 8 * 60,
  },
  {
    id: 'wd-2',
    batchId: '10th',
    title: '10th Std CBSE & State Board',
    hall: 'Hall 2',
    timeLabel: '04:30 PM – 06:00 PM',
    startMinutes: 16 * 60 + 30,
    endMinutes: 18 * 60,
  },
  {
    id: 'wd-3',
    batchId: '12th',
    title: '12th EMC Doubt & Problem Lab',
    hall: 'Hall 1',
    timeLabel: '06:15 PM – 07:30 PM',
    startMinutes: 18 * 60 + 15,
    endMinutes: 19 * 60 + 30,
  },
];

const SATURDAY_SESSIONS: SessionTemplate[] = [
  {
    id: 'sat-1',
    batchId: '12th',
    title: '12th Std (+2) Maths & EMC',
    hall: 'Hall 1',
    timeLabel: '06:30 AM – 08:00 AM',
    startMinutes: 6 * 60 + 30,
    endMinutes: 8 * 60,
  },
  {
    id: 'sat-2',
    batchId: 'tnpsc',
    title: 'TNPSC Group 2 & 2A Coaching',
    hall: 'Hall 3',
    timeLabel: '09:30 AM – 12:00 PM',
    startMinutes: 9 * 60 + 30,
    endMinutes: 12 * 60,
  },
  {
    id: 'sat-3',
    batchId: '10th',
    title: '10th & 12th Weekend Unit Test',
    hall: 'Hall 2',
    timeLabel: '02:00 PM – 04:00 PM',
    startMinutes: 14 * 60,
    endMinutes: 16 * 60,
  },
];

const SUNDAY_SESSIONS: SessionTemplate[] = [
  {
    id: 'sun-1',
    batchId: 'tnpsc',
    title: 'TNPSC Group 2 Full Mock Exam',
    hall: 'Hall 3',
    timeLabel: '09:30 AM – 12:30 PM',
    startMinutes: 9 * 60 + 30,
    endMinutes: 12 * 60 + 30,
  },
  {
    id: 'sun-2',
    batchId: 'tnpsc',
    title: 'TNPSC Paper Review & Key',
    hall: 'Hall 3',
    timeLabel: '12:45 PM – 01:30 PM',
    startMinutes: 12 * 60 + 45,
    endMinutes: 13 * 60 + 30,
  },
];

export function getDailyRoutine(date: Date): DailyRoutine {
  const day = date.getDay(); // 0 = Sun, 6 = Sat
  const nowMinutes = date.getHours() * 60 + date.getMinutes();
  const weekdayName = date.toLocaleDateString('en-US', { weekday: 'long' });
  const dateKey = formatInputDate(date);

  const templates =
    day === 0 ? SUNDAY_SESSIONS : day === 6 ? SATURDAY_SESSIONS : WEEKDAY_SESSIONS;

  const dutyTiming =
    day === 0
      ? '09:30 AM – 01:30 PM'
      : day === 6
        ? '06:30 AM – 04:00 PM'
        : '06:30 AM – 07:30 PM';

  const routineTitle =
    day === 0
      ? 'Sunday Weekend Routine'
      : day === 6
        ? 'Saturday Special Routine'
        : `${weekdayName} Routine`;

  const sessions: RoutineSession[] = templates.map((item) => {
    const status: RoutineSession['status'] =
      nowMinutes >= item.endMinutes
        ? 'completed'
        : nowMinutes >= item.startMinutes
          ? 'ongoing'
          : 'upcoming';
    return { ...item, status };
  });

  return {
    dateKey,
    weekdayName,
    routineTitle,
    dutyTiming,
    isWeekend: day === 0 || day === 6,
    sessions,
  };
}

export function getBatchTimingForDate(batchId: BatchId, date: Date): string {
  const day = date.getDay();
  if (batchId === '12th') {
    return day === 0 ? 'Sunday Off • Next Mon 06:30 AM' : 'Today • 06:30 AM Batch';
  }
  if (batchId === '10th') {
    if (day === 0) return 'Sunday Off • Next Mon 04:30 PM';
    if (day === 6) return 'Saturday Test • 02:00 PM';
    return 'Today • 04:30 PM Batch';
  }
  // tnpsc
  return day === 0 || day === 6
    ? 'Today • 09:30 AM Batch'
    : 'Weekend Only • Next Sat 09:30 AM';
}

export function buildFreshRollCallForDay(date: Date): RollCallStudent[] {
  const day = date.getDay();
  const twelfthTime = day === 0 ? 'Weekly Off' : '06:30 AM';
  const tenthTime = day === 0 ? 'Weekly Off' : day === 6 ? '02:00 PM' : '04:30 PM';
  const tnpscTime = day === 0 || day === 6 ? '09:30 AM' : 'Weekend Batch';

  return [
    {
      id: 'rc-1',
      name: 'Aarav Sharma',
      rollNo: 'VKLA-12A-04',
      batch: '12th',
      timeNote: twelfthTime,
      status: 'present',
    },
    {
      id: 'rc-2',
      name: 'Kavya Iyer',
      rollNo: 'VKLA-12A-15',
      batch: '12th',
      timeNote: twelfthTime,
      status: 'present',
    },
    {
      id: 'rc-3',
      name: 'Karthik Subramanian',
      rollNo: 'VKLA-12A-19',
      batch: '12th',
      timeNote: twelfthTime,
      status: 'present',
    },
    {
      id: 'rc-4',
      name: 'Meera Nair',
      rollNo: 'VKLA-10B-11',
      batch: '10th',
      timeNote: tenthTime,
      status: 'present',
    },
    {
      id: 'rc-5',
      name: 'Divya Krishnan',
      rollNo: 'VKLA-10B-14',
      batch: '10th',
      timeNote: tenthTime,
      status: 'present',
    },
    {
      id: 'rc-6',
      name: 'Sanjay Kumar',
      rollNo: 'VKLA-10B-18',
      batch: '10th',
      timeNote: tenthTime,
      status: 'present',
    },
    {
      id: 'rc-7',
      name: 'Rohan Verma',
      rollNo: 'VKLA-TN2-08',
      batch: 'tnpsc',
      timeNote: tnpscTime,
      status: 'present',
    },
    {
      id: 'rc-8',
      name: 'Priyaadharshini R.',
      rollNo: 'VKLA-TN2-12',
      batch: 'tnpsc',
      timeNote: tnpscTime,
      status: 'present',
    },
  ];
}

export function buildRecentAttendanceLogs(baseDate = new Date()): AttendanceLog[] {
  const d1 = daysAgoDate(1, baseDate);
  const d2 = daysAgoDate(2, baseDate);
  const d4 = daysAgoDate(4, baseDate);
  const d5 = daysAgoDate(5, baseDate);
  const d6 = daysAgoDate(6, baseDate);

  return [
    {
      id: `log-${formatInputDate(d1)}`,
      dateLabel: formatLogDateLabel(d1),
      duration: '7h 51m',
      detail: '08:44 AM – 04:35 PM • GPS & Face',
      status: 'present',
      statusLabel: 'Present',
    },
    {
      id: `log-${formatInputDate(d2)}`,
      dateLabel: formatLogDateLabel(d2),
      duration: '7h 32m',
      detail: '09:08 AM – 04:40 PM • Main Block',
      status: 'late',
      statusLabel: 'Late',
    },
    {
      id: `log-${formatInputDate(d4)}`,
      dateLabel: formatLogDateLabel(d4),
      duration: '4h 30m',
      detail: '08:45 AM – 01:15 PM • Biometric',
      status: 'present',
      statusLabel: 'Present',
    },
    {
      id: `log-${formatInputDate(d5)}`,
      dateLabel: formatLogDateLabel(d5),
      duration: '0h 00m',
      detail: 'Approved Casual Leave • Academic',
      status: 'leave',
      statusLabel: 'Leave',
    },
    {
      id: `log-${formatInputDate(d6)}`,
      dateLabel: formatLogDateLabel(d6),
      duration: '7h 50m',
      detail: '08:40 AM – 04:30 PM • GPS & Face',
      status: 'present',
      statusLabel: 'Present',
    },
  ];
}

export function buildBatchDailyLogs(baseDate = new Date()) {
  const d1 = daysAgoDate(1, baseDate);
  const d2 = daysAgoDate(2, baseDate);
  const d3 = daysAgoDate(3, baseDate);

  return [
    {
      id: 'b-log-1',
      day: formatLogDateLabel(d1),
      info: '12th Maths • Hall 1 • 3/3 Marked',
      badge: 'Logged',
      tone: 'success' as const,
    },
    {
      id: 'b-log-2',
      day: formatLogDateLabel(d2),
      info: '10th CBSE • Hall 2 • Weekly Test Graded',
      badge: 'Graded',
      tone: 'brand' as const,
    },
    {
      id: 'b-log-3',
      day: formatLogDateLabel(d3),
      info: 'TNPSC Group 2 • Hall 3 • Aptitude Mock',
      badge: 'Logged',
      tone: 'success' as const,
    },
  ];
}
