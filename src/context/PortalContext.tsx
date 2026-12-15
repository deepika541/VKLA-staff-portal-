import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_ATTENDANCE_LOGS,
  INITIAL_BATCH_TEST_RECORDS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REGULARIZATIONS,
  INITIAL_ROLL_CALL,
  INITIAL_STAFF_PROFILE,
} from '../data/initialData';
import type {
  AttendanceLog,
  BatchId,
  BatchTestRecord,
  CameraSettings,
  NotificationItem,
  RegularizationRequest,
  RollCallStudent,
  ScreenRoute,
  ShiftStatus,
  StaffProfile,
  StudentRollStatus,
} from '../types/portal';
import { buildFreshRollCallForDay } from '../utils/routine';
import {
  formatElapsedDuration,
  formatInputDate,
  formatLogDateLabel,
  formatTime12h,
} from '../utils/time';

const STORAGE_KEY = 'vkla_staff_portal_v2';

interface PersistedState {
  updatedAt: number;
  activeDateKey: string;
  isAuthenticated: boolean;
  profile: StaffProfile;
  shift: ShiftStatus;
  attendanceLogs: AttendanceLog[];
  regularizations: RegularizationRequest[];
  rollCall: RollCallStudent[];
  batchTestRecords: Record<BatchId, BatchTestRecord>;
  notifications: NotificationItem[];
  permissions: {
    camera: boolean;
    gps: boolean;
  };
  cameraSettings: CameraSettings;
}

const DEFAULT_STATE: PersistedState = {
  updatedAt: 0,
  activeDateKey: formatInputDate(new Date()),
  isAuthenticated: false,
  profile: INITIAL_STAFF_PROFILE,
  shift: {
    checkedIn: false,
    checkedOut: false,
    checkInTime: null,
    checkOutTime: null,
    checkInTimestamp: null,
    checkOutTimestamp: null,
    durationLabel: 'Not Punched',
    confidencePct: 98,
  },
  attendanceLogs: INITIAL_ATTENDANCE_LOGS,
  regularizations: INITIAL_REGULARIZATIONS,
  rollCall: INITIAL_ROLL_CALL,
  batchTestRecords: INITIAL_BATCH_TEST_RECORDS,
  notifications: INITIAL_NOTIFICATIONS,
  permissions: {
    camera: false,
    gps: true,
  },
  cameraSettings: {
    facingMode: 'user',
    deviceId: null,
    mirrorPreview: true,
  },
};

function rollOverToDay(prev: PersistedState, targetDate: Date): PersistedState {
  const nextKey = formatInputDate(targetDate);
  if (prev.activeDateKey === nextKey) return prev;

  const prevLogId = `log-${prev.activeDateKey}`;
  const finalizedLogs = prev.attendanceLogs.map((log) => {
    if (log.id === prevLogId && log.duration === 'Active') {
      return {
        ...log,
        duration: 'Shift Ended',
        detail: log.detail.replace('– Active', '– 11:59 PM (Auto Closed)'),
      };
    }
    return log;
  });

  return {
    ...prev,
    updatedAt: prev.updatedAt > 0 ? Date.now() : 0,
    activeDateKey: nextKey,
    shift: {
      ...DEFAULT_STATE.shift,
      confidencePct: prev.shift.confidencePct,
    },
    attendanceLogs: finalizedLogs,
    rollCall: buildFreshRollCallForDay(targetDate),
  };
}

function normalizePersistedState(parsed: Partial<PersistedState>): PersistedState {
  const now = new Date();
  const todayKey = formatInputDate(now);
  const hasMigratedFaceSchema = Boolean(parsed.profile && 'faceEnrolled' in parsed.profile);
  const hadDisallowedUploadedPhoto = Boolean(
    parsed.profile?.photoDataUrl && !parsed.profile?.photoCapturedLive,
  );
  const mergedProfile: StaffProfile = {
    ...DEFAULT_STATE.profile,
    ...(parsed.profile ?? {}),
    photoDataUrl: hadDisallowedUploadedPhoto ? null : (parsed.profile?.photoDataUrl ?? null),
    photoCapturedLive: hadDisallowedUploadedPhoto
      ? false
      : Boolean(parsed.profile?.photoCapturedLive && parsed.profile?.photoDataUrl),
    registeredFaceDataUrl: parsed.profile?.registeredFaceDataUrl ?? null,
    registeredFaceAngles: Array.isArray(parsed.profile?.registeredFaceAngles)
      ? parsed.profile.registeredFaceAngles.filter(
          (item): item is string => typeof item === 'string' && item.length > 0,
        )
      : parsed.profile?.registeredFaceDataUrl
        ? [parsed.profile.registeredFaceDataUrl]
        : [],
    faceEnrolled: Boolean(parsed.profile?.faceEnrolled && parsed.profile?.registeredFaceDataUrl),
  };
  if (!mergedProfile.faceEnrolled) {
    mergedProfile.faceRegisteredAt = 'Not registered yet';
  }

  const inferredPriorKey =
    parsed.activeDateKey ??
    (parsed.shift?.checkInTimestamp
      ? formatInputDate(new Date(parsed.shift.checkInTimestamp))
      : todayKey);

  const hasExistingUserEdits = Boolean(
    mergedProfile.photoDataUrl || mergedProfile.faceEnrolled || parsed.isAuthenticated,
  );
  const resolvedUpdatedAt = hadDisallowedUploadedPhoto
    ? Date.now()
    : typeof parsed.updatedAt === 'number' && Number.isFinite(parsed.updatedAt) && parsed.updatedAt > 0
      ? parsed.updatedAt
      : hasExistingUserEdits
        ? 1
        : 0;

  const baseState: PersistedState = {
    ...DEFAULT_STATE,
    ...parsed,
    updatedAt: resolvedUpdatedAt,
    activeDateKey: inferredPriorKey,
    profile: mergedProfile,
    shift: { ...DEFAULT_STATE.shift, ...(parsed.shift ?? {}) },
    batchTestRecords: parsed.batchTestRecords ?? DEFAULT_STATE.batchTestRecords,
    permissions: {
      camera: mergedProfile.faceEnrolled
        ? true
        : hasMigratedFaceSchema
          ? Boolean(parsed.permissions?.camera)
          : false,
      gps: parsed.permissions?.gps ?? true,
    },
    cameraSettings: {
      ...DEFAULT_STATE.cameraSettings,
      ...(parsed.cameraSettings ?? {}),
    },
  };

  return baseState.activeDateKey !== todayKey ? rollOverToDay(baseState, now) : baseState;
}

function loadInitialState(): PersistedState {
  try {
    const now = new Date();
    const todayKey = formatInputDate(now);
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_STATE,
        activeDateKey: todayKey,
        rollCall: buildFreshRollCallForDay(now),
      };
    }
    return normalizePersistedState(JSON.parse(raw) as Partial<PersistedState>);
  } catch {
    return DEFAULT_STATE;
  }
}

interface PortalContextValue {
  activeDateKey: string;
  screen: ScreenRoute;
  previousScreen: ScreenRoute;
  navigate: (next: ScreenRoute) => void;
  goBack: (fallback?: ScreenRoute) => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  isAuthenticated: boolean;
  signIn: () => void;
  signOut: () => void;
  profile: StaffProfile;
  updateProfile: (patch: Partial<StaffProfile>) => void;
  shift: ShiftStatus;
  performCheckIn: () => void;
  performCheckOut: () => void;
  attendanceLogs: AttendanceLog[];
  regularizations: RegularizationRequest[];
  addRegularization: (req: Omit<RegularizationRequest, 'id' | 'status' | 'subtitle' | 'dateLabel'> & { rawDate: string }) => void;
  rollCall: RollCallStudent[];
  updateRollCallStatus: (studentId: string, status: StudentRollStatus) => void;
  selectedStudentId: string;
  openStudentDetails: (studentId: string) => void;
  selectedBatchForTests: BatchId;
  openBatchTestRecords: (batchId: BatchId) => void;
  batchTestRecords: Record<BatchId, BatchTestRecord>;
  saveBatchTestRecord: (
    batchId: BatchId,
    payload: {
      examType: string;
      maxMarks: number;
      entries: BatchTestRecord['entries'];
      hideGrade: boolean;
    },
  ) => void;
  notifications: NotificationItem[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  permissions: { camera: boolean; gps: boolean };
  setPermission: (key: 'camera' | 'gps', allowed: boolean) => void;
  cameraSettings: CameraSettings;
  updateCameraSettings: (patch: Partial<CameraSettings>) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [history, setHistory] = useState<ScreenRoute[]>(() => [
    loadInitialState().isAuthenticated ? 'home' : 'loading',
  ]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('aarav');
  const [selectedBatchForTests, setSelectedBatchForTests] = useState<BatchId>('12th');
  const lastSyncedServerAtRef = useRef<number>(0);

  const screen = history[history.length - 1];
  const previousScreen = history.length > 1 ? history[history.length - 2] : 'home';

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Keep app preview and standalone browser tabs synchronized via server portal state
  useEffect(() => {
    let active = true;
    const pullFromServer = async () => {
      try {
        const res = await fetch('/api/portal-state');
        if (!res.ok || !active) return;
        const data = (await res.json()) as {
          updatedAt?: number;
          state?: Partial<PersistedState> | null;
        };
        const serverAt = typeof data.updatedAt === 'number' ? data.updatedAt : 0;
        if (serverAt > 0 && data.state) {
          setState((prev) => {
            if (serverAt <= prev.updatedAt) return prev;
            lastSyncedServerAtRef.current = serverAt;
            const next = normalizePersistedState({ ...data.state, updatedAt: serverAt });
            if (next.isAuthenticated) {
              setHistory((hist) =>
                hist.length === 1 && (hist[0] === 'loading' || hist[0] === 'login') ? ['home'] : hist,
              );
            }
            return next;
          });
        }
      } catch {
        // Ignore transient offline errors
      }
    };

    void pullFromServer();
    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void pullFromServer();
      }
    };
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    return () => {
      active = false;
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
  }, []);

  useEffect(() => {
    if (state.updatedAt <= 0 || state.updatedAt === lastSyncedServerAtRef.current) {
      return;
    }
    const timer = window.setTimeout(() => {
      lastSyncedServerAtRef.current = state.updatedAt;
      void fetch('/api/portal-state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({ updatedAt: state.updatedAt, state }),
      }).catch(() => {
        // Ignore transient offline sync errors
      });
    }, 150);
    return () => window.clearTimeout(timer);
  }, [state]);

  // Automatically roll over shift, routine, attendance roll-call, and active date at midnight (24h completion)
  useEffect(() => {
    const checkDayRollover = () => {
      const now = new Date();
      const nowKey = formatInputDate(now);
      setState((prev) => (prev.activeDateKey !== nowKey ? rollOverToDay(prev, now) : prev));
    };

    const intervalId = window.setInterval(checkDayRollover, 1000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') checkDayRollover();
    };
    window.addEventListener('focus', checkDayRollover);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', checkDayRollover);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const navigate = useCallback((next: ScreenRoute) => {
    setDrawerOpen(false);
    setHistory((prev) => {
      if (prev[prev.length - 1] === next) return prev;
      return [...prev.slice(-12), next];
    });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const goBack = useCallback((fallback: ScreenRoute = 'home') => {
    setDrawerOpen(false);
    setHistory((prev) => {
      if (prev.length > 1) {
        const sliced = prev.slice(0, -1);
        const top = sliced[sliced.length - 1];
        if (top === 'loading' || top === 'login') {
          return [fallback];
        }
        return sliced;
      }
      return [fallback];
    });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const signIn = useCallback(() => {
    setState((prev) => ({ ...prev, updatedAt: Date.now(), isAuthenticated: true }));
    setHistory(['home']);
  }, []);

  const signOut = useCallback(() => {
    setDrawerOpen(false);
    setState((prev) => ({ ...prev, updatedAt: Date.now(), isAuthenticated: false }));
    setHistory(['login']);
  }, []);

  const updateProfile = useCallback((patch: Partial<StaffProfile>) => {
    setState((prev) => {
      const nextName = patch.name ?? prev.profile.name;
      const parts = nextName.replace(/^Dr\.\s*/i, '').trim().split(/\s+/).filter(Boolean);
      const computedInitials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
          : nextName.slice(0, 2).toUpperCase();
      return {
        ...prev,
        updatedAt: Date.now(),
        profile: {
          ...prev.profile,
          ...patch,
          initials: computedInitials || prev.profile.initials,
        },
      };
    });
  }, []);

  const performCheckIn = useCallback(() => {
    const now = new Date();
    const nowMs = now.getTime();
    const exactTime = formatTime12h(now, true);
    const shortTime = formatTime12h(now, false);
    const todayLogId = `log-${formatInputDate(now)}`;
    const todayDateLabel = formatLogDateLabel(now);

    setState((prev) => {
      const existingIndex = prev.attendanceLogs.findIndex((log) => log.id === todayLogId);
      const todayEntry: AttendanceLog = {
        id: todayLogId,
        dateLabel: todayDateLabel,
        duration: 'Active',
        detail: `${shortTime} – Active • GPS & Face`,
        status: 'present',
        statusLabel: 'Present',
      };
      const nextLogs =
        existingIndex >= 0
          ? prev.attendanceLogs.map((log, idx) => (idx === existingIndex ? todayEntry : log))
          : [todayEntry, ...prev.attendanceLogs];

      return {
        ...prev,
        updatedAt: Date.now(),
        shift: {
          ...prev.shift,
          checkedIn: true,
          checkedOut: false,
          checkInTime: exactTime,
          checkOutTime: null,
          checkInTimestamp: nowMs,
          checkOutTimestamp: null,
          durationLabel: '0h 00m 00s elapsed',
        },
        attendanceLogs: nextLogs,
      };
    });
  }, []);

  const performCheckOut = useCallback(() => {
    const now = new Date();
    const nowMs = now.getTime();
    const exactCheckOut = formatTime12h(now, true);
    const shortCheckOut = formatTime12h(now, false);
    const todayLogId = `log-${formatInputDate(now)}`;
    const todayDateLabel = formatLogDateLabel(now);

    setState((prev) => {
      const startMs = prev.shift.checkInTimestamp ?? nowMs;
      const shortCheckIn = formatTime12h(new Date(startMs), false);
      const totalDuration = formatElapsedDuration(startMs, nowMs, false);

      const existingIndex = prev.attendanceLogs.findIndex((log) => log.id === todayLogId);
      const todayEntry: AttendanceLog = {
        id: todayLogId,
        dateLabel: todayDateLabel,
        duration: totalDuration,
        detail: `${shortCheckIn} – ${shortCheckOut} • GPS & Face`,
        status: 'present',
        statusLabel: 'Present',
      };
      const nextLogs =
        existingIndex >= 0
          ? prev.attendanceLogs.map((log, idx) => (idx === existingIndex ? todayEntry : log))
          : [todayEntry, ...prev.attendanceLogs];

      return {
        ...prev,
        updatedAt: Date.now(),
        shift: {
          ...DEFAULT_STATE.shift,
          confidencePct: prev.shift.confidencePct,
        },
        attendanceLogs: nextLogs,
      };
    });
  }, []);

  const addRegularization = useCallback(
    (req: Omit<RegularizationRequest, 'id' | 'status' | 'subtitle' | 'dateLabel'> & { rawDate: string }) => {
      const parsedDate = req.rawDate ? new Date(`${req.rawDate}T00:00:00`) : new Date();
      const shortMonth = parsedDate.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
      const shortType = req.punchType.replace(' Correction', '').replace(' Manual', '');
      const submittedTime = formatTime12h(new Date(), false);
      const newEntry: RegularizationRequest = {
        id: `reg-${Date.now()}`,
        dateLabel: `${shortMonth} • ${shortType}`,
        punchType: req.punchType,
        reason: req.reason,
        remarks: req.remarks,
        status: 'Pending Approval',
        subtitle: `Submitted ${submittedTime} • ${req.reason}`,
      };
      setState((prev) => ({
        ...prev,
        updatedAt: Date.now(),
        regularizations: [newEntry, ...prev.regularizations],
      }));
    },
    [],
  );

  const updateRollCallStatus = useCallback((studentId: string, status: StudentRollStatus) => {
    const nowTime = formatTime12h(new Date(), false);
    const note =
      status === 'absent'
        ? `Absent • ${nowTime}`
        : status === 'late'
          ? `${nowTime} (Late)`
          : nowTime;
    setState((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      rollCall: prev.rollCall.map((student) =>
        student.id === studentId ? { ...student, status, timeNote: note } : student,
      ),
    }));
  }, []);

  const openStudentDetails = useCallback(
    (studentId: string) => {
      setSelectedStudentId(studentId);
      navigate('student-details');
    },
    [navigate],
  );

  const openBatchTestRecords = useCallback(
    (batchId: BatchId) => {
      setSelectedBatchForTests(batchId);
      navigate('batch-test-records');
    },
    [navigate],
  );

  const saveBatchTestRecord = useCallback(
    (
      batchId: BatchId,
      payload: {
        examType: string;
        maxMarks: number;
        entries: BatchTestRecord['entries'];
        hideGrade: boolean;
      },
    ) => {
      const savedAt = formatTime12h(new Date(), true);
      setState((prev) => {
        const current = prev.batchTestRecords[batchId];
        if (!current) return prev;
        return {
          ...prev,
          updatedAt: Date.now(),
          batchTestRecords: {
            ...prev.batchTestRecords,
            [batchId]: {
              ...current,
              examType: payload.examType.trim() || current.examType,
              maxMarks: Math.max(1, Math.min(500, Math.round(payload.maxMarks))),
              entries: payload.entries,
              hideGrade: payload.hideGrade,
              isSaved: true,
              savedAt,
            },
          },
        };
      });
    },
    [],
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const setPermission = useCallback((key: 'camera' | 'gps', allowed: boolean) => {
    setState((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      permissions: { ...prev.permissions, [key]: allowed },
    }));
  }, []);

  const updateCameraSettings = useCallback((patch: Partial<CameraSettings>) => {
    setState((prev) => ({
      ...prev,
      updatedAt: Date.now(),
      cameraSettings: { ...prev.cameraSettings, ...patch },
    }));
  }, []);

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications],
  );

  const value = useMemo<PortalContextValue>(
    () => ({
      activeDateKey: state.activeDateKey,
      screen,
      previousScreen,
      navigate,
      goBack,
      drawerOpen,
      setDrawerOpen,
      isAuthenticated: state.isAuthenticated,
      signIn,
      signOut,
      profile: state.profile,
      updateProfile,
      shift: state.shift,
      performCheckIn,
      performCheckOut,
      attendanceLogs: state.attendanceLogs,
      regularizations: state.regularizations,
      addRegularization,
      rollCall: state.rollCall,
      updateRollCallStatus,
      selectedStudentId,
      openStudentDetails,
      selectedBatchForTests,
      openBatchTestRecords,
      batchTestRecords: state.batchTestRecords,
      saveBatchTestRecord,
      notifications: state.notifications,
      unreadCount,
      markNotificationRead,
      permissions: state.permissions,
      setPermission,
      cameraSettings: state.cameraSettings,
      updateCameraSettings,
    }),
    [
      screen,
      previousScreen,
      navigate,
      goBack,
      drawerOpen,
      state,
      signIn,
      signOut,
      updateProfile,
      performCheckIn,
      performCheckOut,
      addRegularization,
      updateRollCallStatus,
      selectedStudentId,
      openStudentDetails,
      selectedBatchForTests,
      openBatchTestRecords,
      saveBatchTestRecord,
      unreadCount,
      markNotificationRead,
      setPermission,
      updateCameraSettings,
    ],
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
