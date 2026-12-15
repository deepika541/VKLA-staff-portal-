export type ScreenRoute =
  | 'loading'
  | 'login'
  | 'home'
  | 'notifications'
  | 'profile'
  | 'face-registration'
  | 'camera-settings'
  | 'permissions'
  | 'checkin'
  | 'attendance'
  | 'checkout'
  | 'regularization'
  | 'student-attendance'
  | 'students'
  | 'student-details'
  | 'classes'
  | 'batch-test-records'
  | 'salary';

export type PrimaryTab = 'home' | 'attendance' | 'students' | 'classes' | 'salary';

export interface CameraSettings {
  facingMode: 'user' | 'environment';
  deviceId: string | null;
  mirrorPreview: boolean;
}

export interface StaffProfile {
  name: string;
  initials: string;
  role: string;
  facultyCode: string;
  staffId: string;
  email: string;
  phone: string;
  emergencyContact: string;
  qualification: string;
  address: string;
  joinedDate: string;
  assignedBatches: string;
  payrollAccount: string;
  photoDataUrl: string | null;
  photoCapturedLive?: boolean;
  registeredFaceDataUrl: string | null;
  registeredFaceAngles?: string[];
  faceEnrolled: boolean;
  faceRegisteredAt: string;
}

export interface ShiftStatus {
  checkedIn: boolean;
  checkedOut: boolean;
  checkInTime: string | null;
  checkOutTime: string | null;
  checkInTimestamp: number | null;
  checkOutTimestamp: number | null;
  durationLabel: string;
  confidencePct: number;
}

export interface AttendanceLog {
  id: string;
  dateLabel: string;
  duration: string;
  detail: string;
  status: 'present' | 'late' | 'leave';
  statusLabel: string;
}

export interface RegularizationRequest {
  id: string;
  dateLabel: string;
  punchType: string;
  reason: string;
  remarks: string;
  status: 'Pending Approval' | 'Approved' | 'Rejected';
  subtitle: string;
}

export type StudentRollStatus = 'present' | 'late' | 'absent';
export type BatchId = '12th' | '10th' | 'tnpsc';

export interface RollCallStudent {
  id: string;
  name: string;
  rollNo: string;
  batch: BatchId;
  timeNote: string;
  status: StudentRollStatus;
}

export interface DirectoryStudentLog {
  day: string;
  info: string;
  status: 'Present' | 'Late' | 'Absent' | 'Leave';
}

export interface DirectoryStudent {
  id: string;
  initials: string;
  name: string;
  rollNo: string;
  section: '12th Std' | '10th Std' | 'TNPSC';
  shortBatch: string;
  meta: string;
  attendancePct: string;
  attendanceTone: 'success' | 'warning';
  email: string;
  phone: string;
  guardian: string;
  guardianPhone: string;
  testName: string;
  scoreLabel: string;
  logs: DirectoryStudentLog[];
}

export type TestGrade = 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D' | 'F';

export interface TestMarkEntry {
  id: string;
  studentName: string;
  rollNo: string;
  marks: number;
  grade: TestGrade;
  customGrade?: boolean;
}

export interface BatchTestRecord {
  batchId: BatchId;
  batchTitle: string;
  subjectLabel: string;
  examType: string;
  maxMarks: number;
  entries: TestMarkEntry[];
  hideGrade?: boolean;
  isSaved?: boolean;
  savedAt?: string;
}

export interface NotificationItem {
  id: string;
  category: 'attendance' | 'payroll' | 'batches';
  title: string;
  timeAgo: string;
  body: string;
  tone: 'success' | 'brand' | 'warning';
  icon: string;
  read: boolean;
  targetScreen?: ScreenRoute;
}

export interface PayrollPeriod {
  key: 'nov' | 'oct' | 'sep';
  tabLabel: string;
  label: string;
  monthName: string;
  net: string;
  credit: string;
  shortCredit: string;
  basic: string;
  hra: string;
  academic: string;
  earnTotal: string;
  epf: string;
  pt: string;
  tds: string;
  dedTotal: string;
}
