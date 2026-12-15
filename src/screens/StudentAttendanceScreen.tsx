import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { AppShell } from '../components/AppShell';
import { usePortal } from '../context/PortalContext';
import { BATCH_META } from '../data/initialData';
import { useRealTimeClock } from '../hooks/useRealTimeClock';
import { COLORS, COMMON, RADII, TYPO } from '../theme/rnTheme';
import type { BatchId, StudentRollStatus } from '../types/portal';
import { getBatchTimingForDate } from '../utils/routine';
import { formatFullDate } from '../utils/time';

export function StudentAttendanceScreen() {
  const { rollCall, updateRollCallStatus, navigate } = usePortal();
  const now = useRealTimeClock(1000);
  const [activeBatch, setActiveBatch] = useState<BatchId>('12th');
  const [savedToast, setSavedToast] = useState(false);

  const batchStudents = rollCall.filter((s) => s.batch === activeBatch);
  const presentCount = batchStudents.filter((s) => s.status === 'present').length;
  const lateCount = batchStudents.filter((s) => s.status === 'late').length;
  const absentCount = batchStudents.filter((s) => s.status === 'absent').length;
  const allPresentCount = rollCall.filter((s) => s.status === 'present').length;
  const info = BATCH_META[activeBatch];
  const todayBatchTiming = getBatchTimingForDate(activeBatch, now);

  const handleSelectBatch = (batch: BatchId) => {
    setActiveBatch(batch);
    setSavedToast(false);
  };

  const handleStatusChange = (studentId: string, status: StudentRollStatus) => {
    updateRollCallStatus(studentId, status);
    setSavedToast(false);
  };

  return (
    <AppShell title="Student Attendance" activeTab="students">
      {/* Batch Header & Summary */}
      <View style={COMMON.cardLg}>
        <View style={styles.headerTop}>
          <View style={styles.headerLeft}>
            <Text style={[TYPO.labelSm, styles.mutedText]}>
              {formatFullDate(now)} • {info.hall}
            </Text>
            <Text style={[TYPO.headlineMd, styles.brandText]}>Student Attendance</Text>
            <Text style={[TYPO.labelSm, TYPO.tabular, styles.successText]}>
              All Batches: {allPresentCount} / {rollCall.length} Present
            </Text>
          </View>
          <View style={styles.timingPill}>
            <Text style={[TYPO.labelSm, styles.brandText]}>{todayBatchTiming}</Text>
          </View>
        </View>

        {/* Batch Selector */}
        <View accessibilityRole="tablist" style={styles.batchTabBar}>
          {(['12th', '10th', 'tnpsc'] as const).map((batchKey) => {
            const active = activeBatch === batchKey;
            return (
              <Pressable
                key={batchKey}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => handleSelectBatch(batchKey)}
                style={[styles.batchTab, active && styles.batchTabActive]}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    TYPO.labelSm,
                    active ? styles.onBrandText : styles.mutedText,
                  ]}
                >
                  {BATCH_META[batchKey].tabLabel}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Live Counts */}
        <View style={styles.countsRow}>
          <View style={[styles.countBox, { backgroundColor: COLORS.successContainer }]}>
            <Text style={[TYPO.headlineMd, TYPO.tabular, { color: COLORS.onSuccessContainer }]}>
              {presentCount}
            </Text>
            <Text style={[TYPO.labelSm, { color: COLORS.onSuccessContainer }]}>Present</Text>
          </View>
          <View style={[styles.countBox, { backgroundColor: COLORS.warningContainer }]}>
            <Text style={[TYPO.headlineMd, TYPO.tabular, { color: COLORS.onWarningContainer }]}>
              {lateCount}
            </Text>
            <Text style={[TYPO.labelSm, { color: COLORS.onWarningContainer }]}>Late</Text>
          </View>
          <View style={[styles.countBox, { backgroundColor: COLORS.dangerContainer }]}>
            <Text style={[TYPO.headlineMd, TYPO.tabular, { color: COLORS.onDangerContainer }]}>
              {absentCount}
            </Text>
            <Text style={[TYPO.labelSm, { color: COLORS.onDangerContainer }]}>Absent</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => navigate('students')}
          style={({ pressed }) => [styles.dirBtn, pressed && { opacity: 0.85 }]}
        >
          <AppIcon name="groups" size={16} color={COLORS.brand} />
          <Text style={[TYPO.labelSm, styles.brandText]}>Open Full Student Directory</Text>
        </Pressable>
      </View>

      {/* Student Attendance Roll List */}
      <View style={styles.section}>
        <View style={COMMON.rowBetween}>
          <Text style={[TYPO.titleLg, styles.brandText]}>Batch Roll Call</Text>
          <Text style={[TYPO.labelSm, styles.mutedText]}>Tap to update status</Text>
        </View>

        {batchStudents.map((student) => (
          <View key={student.id} style={styles.rollCard}>
            <View style={styles.rollLeft}>
              <Text numberOfLines={1} style={[TYPO.titleMd, styles.onSurfaceText]}>
                {student.name}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  TYPO.monoSm,
                  student.status === 'absent'
                    ? styles.dangerText
                    : student.status === 'late'
                      ? styles.warningText
                      : styles.mutedText,
                ]}
              >
                {student.rollNo} • {student.timeNote}
              </Text>
            </View>
            <View style={styles.statusBtns}>
              {(
                [
                  {
                    key: 'present' as const,
                    label: 'P',
                    bg: COLORS.success,
                    fg: COLORS.onSuccess,
                  },
                  {
                    key: 'late' as const,
                    label: 'L',
                    bg: COLORS.warning,
                    fg: COLORS.onWarning,
                  },
                  {
                    key: 'absent' as const,
                    label: 'A',
                    bg: COLORS.danger,
                    fg: COLORS.onDanger,
                  },
                ] as const
              ).map((btn) => {
                const isActive = student.status === btn.key;
                return (
                  <Pressable
                    key={btn.key}
                    accessibilityRole="button"
                    accessibilityLabel={`Mark ${student.name} as ${btn.key}`}
                    onPress={() => handleStatusChange(student.id, btn.key)}
                    style={[
                      styles.statusPillBtn,
                      {
                        backgroundColor: isActive ? btn.bg : COLORS.surfaceLow,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        TYPO.labelSm,
                        { color: isActive ? btn.fg : COLORS.onSurfaceVariant },
                      ]}
                    >
                      {btn.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </View>

      {/* Save Button & Toast */}
      <Pressable
        accessibilityRole="button"
        onPress={() => setSavedToast(true)}
        style={({ pressed }) => [COMMON.primaryBtn, pressed && { opacity: 0.9 }]}
      >
        <AppIcon name="check_circle" size={20} color={COLORS.onBrand} />
        <Text style={[TYPO.labelLg, styles.onBrandText]}>Save Student Attendance</Text>
      </Pressable>

      {savedToast ? (
        <View style={styles.toastBox}>
          <AppIcon name="verified" size={18} color={COLORS.onSuccessContainer} />
          <Text style={[TYPO.bodySm, styles.toastText]}>
            Student attendance saved for {info.label}.
          </Text>
        </View>
      ) : null}
    </AppShell>
  );
}

const styles = StyleSheet.create({
  headerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerLeft: {
    flex: 1,
    gap: 2,
  },
  timingPill: {
    backgroundColor: COLORS.brandContainer,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  batchTabBar: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: COLORS.surfaceLow,
    padding: 4,
    borderRadius: RADII.default,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  batchTab: {
    flex: 1,
    minHeight: 36,
    borderRadius: RADII.default,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  batchTabActive: {
    backgroundColor: COLORS.brand,
  },
  countsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  countBox: {
    flex: 1,
    borderRadius: RADII.default,
    padding: 10,
    alignItems: 'center',
  },
  dirBtn: {
    width: '100%',
    minHeight: 40,
    borderRadius: RADII.default,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  section: {
    gap: 10,
  },
  rollCard: {
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.md,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  rollLeft: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  statusBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusPillBtn: {
    minWidth: 36,
    minHeight: 36,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toastBox: {
    backgroundColor: COLORS.successContainer,
    borderWidth: 1,
    borderColor: COLORS.success,
    borderRadius: RADII.default,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toastText: {
    color: COLORS.onSuccessContainer,
    flex: 1,
  },
  brandText: {
    color: COLORS.brand,
  },
  onBrandText: {
    color: COLORS.onBrand,
  },
  onSurfaceText: {
    color: COLORS.onSurface,
  },
  mutedText: {
    color: COLORS.onSurfaceVariant,
  },
  successText: {
    color: COLORS.success,
  },
  warningText: {
    color: COLORS.warning,
  },
  dangerText: {
    color: COLORS.danger,
  },
});
