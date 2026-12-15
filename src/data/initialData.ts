import type {
  AttendanceLog,
  BatchId,
  BatchTestRecord,
  DirectoryStudent,
  NotificationItem,
  PayrollPeriod,
  RegularizationRequest,
  RollCallStudent,
  StaffProfile,
  TestGrade,
} from '../types/portal';
import { daysAgoDate, formatLogDateLabel, formatShortDate } from '../utils/time';

const d1 = daysAgoDate(1);
const d2 = daysAgoDate(2);
const d3 = daysAgoDate(3);
const d4 = daysAgoDate(4);
const d5 = daysAgoDate(5);
const d6 = daysAgoDate(6);
const d15 = daysAgoDate(15);

export const VKLA_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrCPlTvcs2le_X2oVq0tNVW0nk6bouPvDvNHKZ0aPF_sN-84W4yDh91-ulfuVg8t0rRyu-2ctr4BgtkRyMXaBk7PC4JtcbAUFb4Qz8dtK1DUVRIlDCBawoAurGMdnzpgQGEux_zkOAg2FHVoCRcfZhjBHf33ZPFf3ABnoRsCRRVodHh-fAlniEWRveuiqcz3cdkh5qhOBJDmC-j3OAT8VTDKpTHCxXfS_JpztGeJD2AipB3Kf1JlMvw1-w';

export const INITIAL_STAFF_PROFILE: StaffProfile = {
  name: 'Dr. Ananya Rao',
  initials: 'AR',
  role: 'Senior Maths Faculty • +1/+2 & 10th Board',
  facultyCode: 'FAC-1042',
  staffId: 'VKLA-1042',
  email: 'ananya.rao@vkla.in',
  phone: '+91 90030 47679',
  emergencyContact: '+91 98402 55110',
  qualification: 'M.Sc., B.Ed., Ph.D. (Mathematics)',
  address: 'Velachery Main Rd, Medavakkam, Chennai',
  joinedDate: 'Jun 12, 2021',
  assignedBatches: '12th Maths, 10th CBSE, TNPSC',
  payrollAccount: 'HDFC •••• 4821',
  photoDataUrl: null,
  photoCapturedLive: false,
  registeredFaceDataUrl: null,
  registeredFaceAngles: [],
  faceEnrolled: false,
  faceRegisteredAt: 'Not registered yet',
};

export const INITIAL_ATTENDANCE_LOGS: AttendanceLog[] = [
  {
    id: 'log-d1',
    dateLabel: formatLogDateLabel(d1),
    duration: '7h 51m',
    detail: '08:44 AM – 04:35 PM • GPS & Face',
    status: 'present',
    statusLabel: 'Present',
  },
  {
    id: 'log-d2',
    dateLabel: formatLogDateLabel(d2),
    duration: '7h 32m',
    detail: '09:08 AM – 04:40 PM • Main Block',
    status: 'late',
    statusLabel: 'Late',
  },
  {
    id: 'log-d4',
    dateLabel: formatLogDateLabel(d4),
    duration: '4h 30m',
    detail: '08:45 AM – 01:15 PM • Biometric',
    status: 'present',
    statusLabel: 'Present',
  },
  {
    id: 'log-d5',
    dateLabel: formatLogDateLabel(d5),
    duration: '0h 00m',
    detail: 'Approved Casual Leave • Academic',
    status: 'leave',
    statusLabel: 'Leave',
  },
  {
    id: 'log-d6',
    dateLabel: formatLogDateLabel(d6),
    duration: '7h 50m',
    detail: '08:40 AM – 04:30 PM • GPS & Face',
    status: 'present',
    statusLabel: 'Present',
  },
];

export const INITIAL_REGULARIZATIONS: RegularizationRequest[] = [
  {
    id: 'reg-1',
    dateLabel: `${formatShortDate(d2)} • Check-In`,
    punchType: 'Check-In Correction',
    reason: 'GPS Signal / Geofence Drift',
    remarks: 'Arrived at 08:40 AM for 12th Std Maths extra class; GPS drifted indoors.',
    status: 'Pending Approval',
    subtitle: 'Requested 08:45 AM • GPS Drift indoors',
  },
  {
    id: 'reg-2',
    dateLabel: `${formatShortDate(d6)} • Check-Out`,
    punchType: 'Check-Out Correction',
    reason: 'Forgot Check-Out Punch',
    remarks: 'Completed evening doubt clearing session at 04:45 PM.',
    status: 'Approved',
    subtitle: 'Approved 04:45 PM by Mrs. G. Deepika',
  },
  {
    id: 'reg-3',
    dateLabel: `${formatShortDate(d15)} • Full Day`,
    punchType: 'Full Day Manual',
    reason: 'Outdoor Board Exam Duty',
    remarks: 'Invigilation duty outside main campus.',
    status: 'Rejected',
    subtitle: 'Missing supporting note • Resubmit required',
  },
];

export const BATCH_META: Record<BatchId, { hall: string; time: string; label: string; tabLabel: string }> = {
  '12th': {
    hall: 'Hall 1',
    time: '06:30 AM Batch',
    label: '12th Std Maths',
    tabLabel: '12th Maths',
  },
  '10th': {
    hall: 'Hall 2',
    time: '04:30 PM Batch',
    label: '10th CBSE',
    tabLabel: '10th CBSE',
  },
  tnpsc: {
    hall: 'Hall 3',
    time: '09:30 AM Batch',
    label: 'TNPSC Group 2',
    tabLabel: 'TNPSC Gr 2',
  },
};

export const INITIAL_ROLL_CALL: RollCallStudent[] = [
  {
    id: 'rc-1',
    name: 'Aarav Sharma',
    rollNo: 'VKLA-12A-04',
    batch: '12th',
    timeNote: '06:28 AM',
    status: 'present',
  },
  {
    id: 'rc-2',
    name: 'Kavya Iyer',
    rollNo: 'VKLA-12A-15',
    batch: '12th',
    timeNote: '06:29 AM',
    status: 'present',
  },
  {
    id: 'rc-3',
    name: 'Karthik Subramanian',
    rollNo: 'VKLA-12A-19',
    batch: '12th',
    timeNote: 'Parent Notified',
    status: 'absent',
  },
  {
    id: 'rc-4',
    name: 'Meera Nair',
    rollNo: 'VKLA-10B-11',
    batch: '10th',
    timeNote: '04:28 PM',
    status: 'present',
  },
  {
    id: 'rc-5',
    name: 'Divya Krishnan',
    rollNo: 'VKLA-10B-14',
    batch: '10th',
    timeNote: '04:29 PM',
    status: 'present',
  },
  {
    id: 'rc-6',
    name: 'Sanjay Kumar',
    rollNo: 'VKLA-10B-18',
    batch: '10th',
    timeNote: '04:42 PM (12m late)',
    status: 'late',
  },
  {
    id: 'rc-7',
    name: 'Rohan Verma',
    rollNo: 'VKLA-TN2-08',
    batch: 'tnpsc',
    timeNote: '09:45 AM (15m late)',
    status: 'late',
  },
  {
    id: 'rc-8',
    name: 'Priyaadharshini R.',
    rollNo: 'VKLA-TN2-12',
    batch: 'tnpsc',
    timeNote: '09:26 AM',
    status: 'present',
  },
];

export const INITIAL_STUDENTS: DirectoryStudent[] = [
  {
    id: 'aarav',
    initials: 'AS',
    name: 'Aarav Sharma',
    rollNo: 'VKLA-12A-04',
    section: '12th Std',
    shortBatch: 'VKLA-12A-04 • 12th Std Maths (Morning)',
    meta: 'VKLA-12A-04 • 12th Std Maths (Morning Batch)',
    attendancePct: '94%',
    attendanceTone: 'success',
    email: 'aarav.s@vkla.in',
    phone: '+91 98401 22104',
    guardian: 'Rajesh Sharma (Father)',
    guardianPhone: '+91 98401 11890',
    testName: '12th Weekly Unit Test',
    scoreLabel: '46 / 50 (A+)',
    logs: [
      { day: formatLogDateLabel(d1), info: '12th Maths • 06:30 AM • Hall 1', status: 'Present' },
      { day: formatLogDateLabel(d2), info: '12th EMC • 05:00 PM • On Time', status: 'Present' },
      { day: formatLogDateLabel(d3), info: '12th Maths • 06:44 AM • 14m Late', status: 'Late' },
    ],
  },
  {
    id: 'meera',
    initials: 'MN',
    name: 'Meera Nair',
    rollNo: 'VKLA-10B-11',
    section: '10th Std',
    shortBatch: 'VKLA-10B-11 • 10th CBSE (Evening)',
    meta: 'VKLA-10B-11 • 10th CBSE (Evening Batch)',
    attendancePct: '97%',
    attendanceTone: 'success',
    email: 'meera.n@vkla.in',
    phone: '+91 98401 33419',
    guardian: 'Lakshmi Nair (Mother)',
    guardianPhone: '+91 98401 33410',
    testName: '10th CBSE Maths Mock',
    scoreLabel: '48 / 50 (A+)',
    logs: [
      { day: formatLogDateLabel(d1), info: '10th Maths • 04:30 PM • Hall 2', status: 'Present' },
      { day: formatLogDateLabel(d2), info: '10th Science • 05:30 PM • On Time', status: 'Present' },
      { day: formatLogDateLabel(d3), info: '10th Maths • 04:28 PM • On Time', status: 'Present' },
    ],
  },
  {
    id: 'rohan',
    initials: 'RV',
    name: 'Rohan Verma',
    rollNo: 'VKLA-TN2-08',
    section: 'TNPSC',
    shortBatch: 'VKLA-TN2-08 • TNPSC Group 2 (Weekend)',
    meta: 'VKLA-TN2-08 • TNPSC Group 2 (Weekend)',
    attendancePct: '81%',
    attendanceTone: 'warning',
    email: 'rohan.v@vkla.in',
    phone: '+91 98401 77612',
    guardian: 'Vikram Verma (Father)',
    guardianPhone: '+91 98401 77600',
    testName: 'TNPSC Aptitude Mock',
    scoreLabel: '39 / 50 (B+)',
    logs: [
      { day: formatLogDateLabel(d2), info: 'TNPSC Revision • 09:45 AM • 15m Late', status: 'Late' },
      { day: formatLogDateLabel(d3), info: 'Group 2 GS • Absent', status: 'Absent' },
      { day: formatLogDateLabel(d4), info: 'TNPSC Aptitude • 09:30 AM • Hall 3', status: 'Present' },
    ],
  },
  {
    id: 'kavya',
    initials: 'KI',
    name: 'Kavya Iyer',
    rollNo: 'VKLA-12A-15',
    section: '12th Std',
    shortBatch: 'VKLA-12A-15 • 12th Std EMC (Evening)',
    meta: 'VKLA-12A-15 • 12th Std EMC (Evening Batch)',
    attendancePct: '91%',
    attendanceTone: 'success',
    email: 'kavya.i@vkla.in',
    phone: '+91 98401 66541',
    guardian: 'Suresh Iyer (Father)',
    guardianPhone: '+91 98401 66500',
    testName: '12th EMC Bridge Test',
    scoreLabel: '44 / 50 (A)',
    logs: [
      { day: formatLogDateLabel(d1), info: '12th EMC • 05:00 PM • Hall 1', status: 'Present' },
      { day: formatLogDateLabel(d2), info: '12th Maths • 06:00 PM • On Time', status: 'Present' },
      { day: formatLogDateLabel(d3), info: '12th EMC • Parent Leave Note', status: 'Leave' },
    ],
  },
  {
    id: 'karthik',
    initials: 'KS',
    name: 'Karthik Subramanian',
    rollNo: 'VKLA-12A-19',
    section: '12th Std',
    shortBatch: 'VKLA-12A-19 • 12th Std Maths (Morning)',
    meta: 'VKLA-12A-19 • 12th Std Maths (Morning Batch)',
    attendancePct: '86%',
    attendanceTone: 'warning',
    email: 'karthik.s@vkla.in',
    phone: '+91 98401 44219',
    guardian: 'Subramanian K. (Father)',
    guardianPhone: '+91 98401 44200',
    testName: '12th Weekly Unit Test',
    scoreLabel: '41 / 50 (A)',
    logs: [
      { day: formatLogDateLabel(d1), info: '12th Maths • 06:30 AM • Hall 1', status: 'Present' },
      { day: formatLogDateLabel(d2), info: '12th EMC • 05:00 PM • On Time', status: 'Present' },
      { day: formatLogDateLabel(d3), info: '12th Maths • Parent Leave Note', status: 'Leave' },
    ],
  },
  {
    id: 'divya',
    initials: 'DK',
    name: 'Divya Krishnan',
    rollNo: 'VKLA-10B-14',
    section: '10th Std',
    shortBatch: 'VKLA-10B-14 • 10th CBSE (Evening)',
    meta: 'VKLA-10B-14 • 10th CBSE (Evening Batch)',
    attendancePct: '95%',
    attendanceTone: 'success',
    email: 'divya.k@vkla.in',
    phone: '+91 98401 55314',
    guardian: 'Krishnan R. (Father)',
    guardianPhone: '+91 98401 55300',
    testName: '10th CBSE Maths Mock',
    scoreLabel: '45 / 50 (A+)',
    logs: [
      { day: formatLogDateLabel(d1), info: '10th Maths • 04:30 PM • Hall 2', status: 'Present' },
      { day: formatLogDateLabel(d2), info: '10th Science • 05:30 PM • On Time', status: 'Present' },
      { day: formatLogDateLabel(d3), info: '10th Maths • 04:29 PM • On Time', status: 'Present' },
    ],
  },
  {
    id: 'sanjay',
    initials: 'SK',
    name: 'Sanjay Kumar',
    rollNo: 'VKLA-10B-18',
    section: '10th Std',
    shortBatch: 'VKLA-10B-18 • 10th CBSE (Evening)',
    meta: 'VKLA-10B-18 • 10th CBSE (Evening Batch)',
    attendancePct: '88%',
    attendanceTone: 'warning',
    email: 'sanjay.k@vkla.in',
    phone: '+91 98401 66718',
    guardian: 'Kumar M. (Father)',
    guardianPhone: '+91 98401 66700',
    testName: '10th CBSE Maths Mock',
    scoreLabel: '40 / 50 (A)',
    logs: [
      { day: formatLogDateLabel(d1), info: '10th Maths • 04:42 PM • 12m Late', status: 'Late' },
      { day: formatLogDateLabel(d2), info: '10th Science • 05:30 PM • On Time', status: 'Present' },
      { day: formatLogDateLabel(d3), info: '10th Maths • 04:30 PM • On Time', status: 'Present' },
    ],
  },
  {
    id: 'priya',
    initials: 'PR',
    name: 'Priyaadharshini R.',
    rollNo: 'VKLA-TN2-12',
    section: 'TNPSC',
    shortBatch: 'VKLA-TN2-12 • TNPSC Group 2 (Weekend)',
    meta: 'VKLA-TN2-12 • TNPSC Group 2 (Weekend)',
    attendancePct: '96%',
    attendanceTone: 'success',
    email: 'priya.r@vkla.in',
    phone: '+91 98401 88912',
    guardian: 'Ramesh S. (Father)',
    guardianPhone: '+91 98401 88900',
    testName: 'TNPSC Aptitude Mock',
    scoreLabel: '46 / 50 (A+)',
    logs: [
      { day: formatLogDateLabel(d2), info: 'TNPSC Revision • 09:26 AM • Hall 3', status: 'Present' },
      { day: formatLogDateLabel(d3), info: 'Group 2 GS • 09:28 AM • On Time', status: 'Present' },
      { day: formatLogDateLabel(d4), info: 'TNPSC Aptitude • 09:30 AM • Hall 3', status: 'Present' },
    ],
  },
];

export const EXAM_TYPE_OPTIONS = [
  'Weekly Unit Test',
  'Monthly Test',
  'Quarterly Exam',
  'Half Yearly Exam',
  'Model Revision Exam',
  'Annual Exam',
] as const;

export const MAX_MARK_PRESETS = [25, 50, 75, 100] as const;

export const GRADE_OPTIONS: TestGrade[] = ['A+', 'A', 'B+', 'B', 'C', 'D', 'F'];

export function computeAutoGrade(marks: number, maxMarks: number): TestGrade {
  const safeMax = Math.max(1, maxMarks);
  const pct = (marks / safeMax) * 100;
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B+';
  if (pct >= 60) return 'B';
  if (pct >= 50) return 'C';
  if (pct >= 35) return 'D';
  return 'F';
}

export const INITIAL_BATCH_TEST_RECORDS: Record<BatchId, BatchTestRecord> = {
  '12th': {
    batchId: '12th',
    batchTitle: '12th Std (+2) • Maths & EMC',
    subjectLabel: 'HSC Board Morning Batch',
    examType: 'Half Yearly Exam',
    maxMarks: 100,
    entries: [
      { id: 'aarav', studentName: 'Aarav Sharma', rollNo: 'VKLA-12A-04', marks: 92, grade: 'A+' },
      { id: 'kavya', studentName: 'Kavya Iyer', rollNo: 'VKLA-12A-15', marks: 86, grade: 'A' },
      { id: 'karthik', studentName: 'Karthik Subramanian', rollNo: 'VKLA-12A-19', marks: 78, grade: 'B+' },
    ],
  },
  '10th': {
    batchId: '10th',
    batchTitle: '10th Std • CBSE & State Board',
    subjectLabel: 'Maths & Science Foundation',
    examType: 'Weekly Unit Test',
    maxMarks: 50,
    entries: [
      { id: 'meera', studentName: 'Meera Nair', rollNo: 'VKLA-10B-11', marks: 48, grade: 'A+' },
      { id: 'divya', studentName: 'Divya Krishnan', rollNo: 'VKLA-10B-14', marks: 45, grade: 'A+' },
      { id: 'sanjay', studentName: 'Sanjay Kumar', rollNo: 'VKLA-10B-18', marks: 40, grade: 'A' },
    ],
  },
  tnpsc: {
    batchId: 'tnpsc',
    batchTitle: 'TNPSC • Group 2 & 2A',
    subjectLabel: 'Aptitude & General Studies',
    examType: 'Model Revision Exam',
    maxMarks: 50,
    entries: [
      { id: 'rohan', studentName: 'Rohan Verma', rollNo: 'VKLA-TN2-08', marks: 39, grade: 'B+' },
      { id: 'priya', studentName: 'Priyaadharshini R.', rollNo: 'VKLA-TN2-12', marks: 46, grade: 'A+' },
    ],
  },
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    category: 'attendance',
    title: 'Regularization Approved',
    timeAgo: '2h ago',
    body: 'Dec 02 check-out correction approved by Mrs. G. Deepika.',
    tone: 'success',
    icon: 'check_circle',
    read: false,
    targetScreen: 'regularization',
  },
  {
    id: 'notif-2',
    category: 'batches',
    title: '12th Std Weekend Revision',
    timeAgo: 'Today',
    body: 'Saturday Maths & EMC Bridge Batch scheduled at 09:30 AM, Hall 2.',
    tone: 'brand',
    icon: 'schedule',
    read: false,
    targetScreen: 'classes',
  },
  {
    id: 'notif-3',
    category: 'payroll',
    title: 'November Payslip Released',
    timeAgo: 'Nov 30',
    body: 'Your November 2026 salary slip (₹78,450) is ready to view.',
    tone: 'brand',
    icon: 'payments',
    read: true,
    targetScreen: 'salary',
  },
  {
    id: 'notif-4',
    category: 'attendance',
    title: 'Check-Out Reminder',
    timeAgo: 'Yesterday',
    body: 'Remember to mark check-out before leaving Medavakkam campus.',
    tone: 'warning',
    icon: 'notification_important',
    read: true,
    targetScreen: 'checkout',
  },
];

export const PAYROLL_DATA: Record<'nov' | 'oct' | 'sep', PayrollPeriod> = {
  nov: {
    key: 'nov',
    tabLabel: 'Nov 2026',
    label: 'Net Pay • November 2026',
    monthName: 'November 2026',
    net: '₹78,450',
    credit: 'Credited Nov 30, 2026 • HDFC •••• 4821',
    shortCredit: '₹78,450 • Credited Nov 30',
    basic: '₹54,000',
    hra: '₹24,300',
    academic: '₹8,500',
    earnTotal: '₹86,800',
    epf: '₹5,400',
    pt: '₹200',
    tds: '₹2,750',
    dedTotal: '₹8,350',
  },
  oct: {
    key: 'oct',
    tabLabel: 'Oct 2026',
    label: 'Net Pay • October 2026',
    monthName: 'October 2026',
    net: '₹78,450',
    credit: 'Credited Oct 31, 2026 • HDFC •••• 4821',
    shortCredit: '₹78,450 • Credited Oct 31',
    basic: '₹54,000',
    hra: '₹24,300',
    academic: '₹8,500',
    earnTotal: '₹86,800',
    epf: '₹5,400',
    pt: '₹200',
    tds: '₹2,750',
    dedTotal: '₹8,350',
  },
  sep: {
    key: 'sep',
    tabLabel: 'Sep 2026',
    label: 'Net Pay • September 2026',
    monthName: 'September 2026',
    net: '₹76,950',
    credit: 'Credited Sep 30, 2026 • HDFC •••• 4821',
    shortCredit: '₹76,950 • Credited Sep 30',
    basic: '₹54,000',
    hra: '₹24,300',
    academic: '₹7,000',
    earnTotal: '₹85,300',
    epf: '₹5,400',
    pt: '₹200',
    tds: '₹2,750',
    dedTotal: '₹8,350',
  },
};

export const ASSIGNED_BATCHES: Array<{
  id: string;
  batchId: BatchId;
  code: string;
  title: string;
  badge: string;
  schedule: string;
  hall: string;
}> = [
  {
    id: 'batch-a',
    batchId: '12th',
    code: '12th Std (+2) • Maths & EMC',
    title: 'HSC Board Morning Batch',
    badge: 'Batch A',
    schedule: 'Mon–Sat • 06:30 AM',
    hall: 'Hall 1',
  },
  {
    id: 'batch-b',
    batchId: '10th',
    code: '10th Std • CBSE & State Board',
    title: 'Maths & Science Foundation',
    badge: 'Batch B',
    schedule: 'Mon–Fri • 04:30 PM',
    hall: 'Hall 2',
  },
  {
    id: 'batch-w',
    batchId: 'tnpsc',
    code: 'TNPSC • Group 2 & 2A',
    title: 'Aptitude & General Studies',
    badge: 'Weekend',
    schedule: 'Sat, Sun • 09:30 AM',
    hall: 'Hall 3',
  },
];

export const BATCH_DAILY_LOGS = [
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
