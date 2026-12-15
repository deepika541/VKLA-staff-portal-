import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { AppShell } from '../components/AppShell';
import { usePortal } from '../context/PortalContext';
import { useRealTimeClock } from '../hooks/useRealTimeClock';
import { COLORS, COMMON, RADII, TYPO } from '../theme/rnTheme';
import { getDailyRoutine } from '../utils/routine';
import {
  formatElapsedDuration,
  formatFullDate,
  formatMonthYear,
  formatTime12h,
} from '../utils/time';

type LogFilter = 'all' | 'present' | 'late' | 'leave';

export function AttendanceTrackingScreen() {
  const { shift, attendanceLogs, navigate } = usePortal();
  const [filter, setFilter] = useState<LogFilter>('all');
  const now = useRealTimeClock(1000);
  const routine = getDailyRoutine(now);

  const presentCount = attendanceLogs.filter((l) => l.status === 'present').length;
  const lateCount = attendanceLogs.filter((l) => l.status === 'late').length;
  const activeDays = presentCount + lateCount;
  const ratePct =
    attendanceLogs.length > 0 ? Math.round((activeDays / attendanceLogs.length) * 100) : 100;

  const filteredLogs = attendanceLogs.filter(
    (entry) => filter === 'all' || entry.status === filter,
  );

  const badgeColors = (status: 'present' | 'late' | 'leave') => {
    if (status === 'present') {
      return { bg: COLORS.successContainer, fg: COLORS.onSuccessContainer };
    }
    if (status === 'late') {
      return { bg: COLORS.warningContainer, fg: COLORS.onWarningContainer };
    }
    return { bg: COLORS.dangerContainer, fg: COLORS.onDangerContainer };
  };

  return (
    <AppShell title="Attendance" activeTab="attendance">
      {/* Today's Shift & Check-In Status Card */}
      <View style={COMMON.cardLg}>
        <View style={styles.cardTop}>
          <View style={styles.titleCol}>
            <Text style={[TYPO.labelSm, TYPO.tabular, styles.mutedText]}>
              Today • {formatFullDate(now)} • {formatTime12h(now, true)}
            </Text>
            <Text style={[TYPO.headlineMd, styles.brandText]}>Attendance Tracking</Text>
            <Text style={[TYPO.bodySm, TYPO.tabular, styles.mutedText]}>
              {routine.routineTitle} • {routine.dutyTiming}
            </Text>
          </View>
          <View
            style={[
              COMMON.badge,
              shift.checkedOut ? styles.badgeBrand : styles.badgeSuccess,
            ]}
          >
            <Text
              style={[
                TYPO.labelSm,
                shift.checkedOut ? styles.brandText : styles.badgeSuccessText,
              ]}
            >
              {shift.checkedOut ? 'Completed' : shift.checkedIn ? 'On Duty' : 'Pending'}
            </Text>
          </View>
        </View>

        <View style={styles.shiftBox}>
          <View style={styles.shiftCol}>
            <Text style={[TYPO.labelSm, styles.mutedText]}>Check-In</Text>
            <Text style={[TYPO.monoMd, styles.onSurfaceText]}>
              {shift.checkInTime ?? '-- : --'}
            </Text>
            <Text style={[TYPO.bodySm, shift.checkedIn ? styles.successText : styles.mutedText]}>
              {shift.checkedIn ? 'GPS + Face Verified' : 'Not punched yet'}
            </Text>
          </View>
          <View style={styles.shiftCol}>
            <Text style={[TYPO.labelSm, styles.mutedText]}>Check-Out</Text>
            <Text style={[TYPO.monoMd, styles.onSurfaceText]}>
              {shift.checkOutTime ?? '-- : --'}
            </Text>
            <Text style={[TYPO.bodySm, TYPO.tabular, styles.mutedText]}>
              {shift.checkedOut
                ? shift.durationLabel
                : shift.checkedIn && shift.checkInTimestamp
                  ? `${formatElapsedDuration(shift.checkInTimestamp, now.getTime(), true)} elapsed`
                  : 'Awaiting check-in'}
            </Text>
          </View>
        </View>

        <View style={styles.actionGroup}>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigate(shift.checkedIn ? 'checkout' : 'checkin')}
            style={({ pressed }) => [
              shift.checkedOut ? COMMON.secondaryBtn : COMMON.primaryBtn,
              styles.minBtn,
              pressed && { opacity: 0.9 },
            ]}
          >
            <AppIcon
              name={shift.checkedOut ? 'check_circle' : shift.checkedIn ? 'logout' : 'face'}
              size={20}
              color={shift.checkedOut ? COLORS.brand : COLORS.onBrand}
            />
            <Text
              style={[
                TYPO.labelLg,
                shift.checkedOut ? styles.brandText : styles.onBrandText,
              ]}
            >
              {shift.checkedOut
                ? `Checked Out (${shift.checkOutTime})`
                : shift.checkedIn
                  ? 'Mark Check-Out'
                  : 'Face & GPS Check-In'}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => navigate('regularization')}
            style={({ pressed }) => [styles.regBtn, pressed && { opacity: 0.85 }]}
          >
            <AppIcon name="edit_calendar" size={18} color={COLORS.brand} />
            <Text style={[TYPO.labelMd, styles.brandText]}>
              Request Attendance Regularization
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Monthly Summary Metrics */}
      <View style={styles.metricsGrid}>
        <View style={styles.metricCard}>
          <Text style={[TYPO.labelSm, styles.mutedText]}>Present</Text>
          <Text style={[TYPO.headlineMd, TYPO.tabular, styles.brandText]}>{presentCount}</Text>
          <Text style={[TYPO.bodySm, styles.mutedText]}>
            {presentCount === 1 ? 'Day' : 'Days'}
          </Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={[TYPO.labelSm, styles.mutedText]}>Late</Text>
          <Text style={[TYPO.headlineMd, TYPO.tabular, styles.warningText]}>{lateCount}</Text>
          <Text style={[TYPO.bodySm, styles.mutedText]}>{lateCount === 1 ? 'Day' : 'Days'}</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={[TYPO.labelSm, styles.mutedText]}>Rate</Text>
          <Text style={[TYPO.headlineMd, TYPO.tabular, styles.successText]}>{ratePct}%</Text>
          <Text style={[TYPO.bodySm, styles.mutedText]}>{formatMonthYear(now, true)}</Text>
        </View>
      </View>

      {/* Daily Logs Section */}
      <View style={styles.section}>
        <View style={COMMON.rowBetween}>
          <Text style={[TYPO.titleLg, styles.brandText]}>Daily Logs</Text>
          <Text style={[TYPO.labelSm, styles.mutedText]}>{formatMonthYear(now, false)}</Text>
        </View>

        <View accessibilityRole="tablist" style={styles.filterBar}>
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'present', label: 'Present' },
              { id: 'late', label: 'Late' },
              { id: 'leave', label: 'Leave' },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <Pressable
                key={tab.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => setFilter(tab.id)}
                style={[styles.filterTab, active && styles.filterTabActive]}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    TYPO.labelSm,
                    active ? styles.filterTabTextActive : styles.filterTabTextInactive,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.logList}>
          {filteredLogs.map((entry) => {
            const bColors = badgeColors(entry.status);
            return (
              <View key={entry.id} style={styles.logCard}>
                <View style={styles.logLeft}>
                  <View style={styles.logTitleRow}>
                    <Text style={[TYPO.titleMd, styles.onSurfaceText]}>{entry.dateLabel}</Text>
                    <Text
                      style={[
                        TYPO.monoSm,
                        entry.status === 'late'
                          ? styles.warningText
                          : entry.status === 'leave'
                            ? styles.mutedText
                            : styles.brandText,
                      ]}
                    >
                      {entry.duration}
                    </Text>
                  </View>
                  <Text style={[TYPO.monoSm, styles.mutedText]}>{entry.detail}</Text>
                </View>
                <View style={[COMMON.badge, { backgroundColor: bColors.bg }]}>
                  <Text style={[TYPO.labelSm, { color: bColors.fg }]}>{entry.statusLabel}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleCol: {
    flex: 1,
    gap: 2,
  },
  shiftBox: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: COLORS.surfaceLow,
    borderRadius: RADII.md,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  shiftCol: {
    flex: 1,
    gap: 2,
  },
  actionGroup: {
    gap: 8,
  },
  minBtn: {
    minHeight: 44,
    paddingVertical: 10,
  },
  regBtn: {
    width: '100%',
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: RADII.default,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  metricCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.md,
    padding: 12,
    gap: 3,
  },
  section: {
    gap: 12,
  },
  filterBar: {
    flexDirection: 'row',
    gap: 6,
    backgroundColor: COLORS.surfaceLow,
    padding: 4,
    borderRadius: RADII.default,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  filterTab: {
    flex: 1,
    minHeight: 36,
    borderRadius: RADII.default,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  filterTabActive: {
    backgroundColor: COLORS.brand,
  },
  filterTabTextActive: {
    color: COLORS.onBrand,
  },
  filterTabTextInactive: {
    color: COLORS.onSurfaceVariant,
  },
  logList: {
    gap: 10,
  },
  logCard: {
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.md,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  logLeft: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  logTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badgeBrand: {
    backgroundColor: COLORS.brandContainer,
  },
  badgeSuccess: {
    backgroundColor: COLORS.successContainer,
  },
  badgeSuccessText: {
    color: COLORS.onSuccessContainer,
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
});
