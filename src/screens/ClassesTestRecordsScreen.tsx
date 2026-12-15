import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { AppShell } from '../components/AppShell';
import { usePortal } from '../context/PortalContext';
import { ASSIGNED_BATCHES } from '../data/initialData';
import { useRealTimeClock } from '../hooks/useRealTimeClock';
import { COLORS, COMMON, RADII, TYPO } from '../theme/rnTheme';
import {
  buildBatchDailyLogs,
  getBatchTimingForDate,
  getDailyRoutine,
} from '../utils/routine';
import { formatWeekdayShortDate } from '../utils/time';

export function ClassesTestRecordsScreen() {
  const { batchTestRecords, openBatchTestRecords } = usePortal();
  const now = useRealTimeClock(1000);
  const routine = getDailyRoutine(now);
  const dailyLogs = buildBatchDailyLogs(now);

  return (
    <AppShell title="Classes" activeTab="classes">
      {/* Page Header */}
      <View style={[COMMON.cardLg, styles.headerCard]}>
        <View style={styles.headerLeft}>
          <Text style={[TYPO.headlineMd, styles.brandText]}>{routine.routineTitle}</Text>
          <Text style={[TYPO.bodySm, TYPO.tabular, styles.mutedText]}>
            Duty Hours: {routine.dutyTiming}
          </Text>
        </View>
        <View style={styles.datePill}>
          <Text style={[TYPO.labelSm, TYPO.tabular, styles.brandText]}>
            {formatWeekdayShortDate(now)}
          </Text>
        </View>
      </View>

      {/* Today's Routine & Timings */}
      <View style={styles.section}>
        <View style={COMMON.rowBetween}>
          <Text style={[TYPO.titleLg, styles.brandText]}>Today&apos;s Timings</Text>
          <Text style={[TYPO.labelSm, TYPO.tabular, styles.mutedText]}>
            {routine.sessions.length} Sessions
          </Text>
        </View>

        <View style={COMMON.cardLg}>
          {routine.sessions.map((session, idx) => (
            <View
              key={session.id}
              style={[
                styles.sessionRow,
                idx < routine.sessions.length - 1 && styles.sessionDivider,
              ]}
            >
              <View style={styles.sessionLeft}>
                <Text numberOfLines={1} style={[TYPO.labelMd, styles.onSurfaceText]}>
                  {session.title}
                </Text>
                <Text numberOfLines={1} style={[TYPO.monoSm, styles.mutedText]}>
                  {session.timeLabel} • {session.hall}
                </Text>
              </View>
              <View
                style={[
                  COMMON.badge,
                  session.status === 'ongoing'
                    ? styles.badgeSuccess
                    : session.status === 'completed'
                      ? styles.badgeNeutral
                      : styles.badgeBrand,
                ]}
              >
                <Text
                  style={[
                    TYPO.labelSm,
                    session.status === 'ongoing'
                      ? styles.badgeSuccessText
                      : session.status === 'completed'
                        ? styles.mutedText
                        : styles.brandText,
                  ]}
                >
                  {session.status === 'ongoing'
                    ? 'Ongoing'
                    : session.status === 'completed'
                      ? 'Completed'
                      : 'Upcoming'}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Assigned Batches (Each opens its own dedicated Test Records page) */}
      <View style={styles.section}>
        <View style={COMMON.rowBetween}>
          <Text style={[TYPO.titleLg, styles.brandText]}>Select Batch for Test Records</Text>
          <Text style={[TYPO.labelSm, styles.mutedText]}>
            {ASSIGNED_BATCHES.length} Batches
          </Text>
        </View>

        {ASSIGNED_BATCHES.map((batch) => {
          const batchRecord = batchTestRecords[batch.batchId];
          const todayTiming = getBatchTimingForDate(batch.batchId, now);
          return (
            <Pressable
              key={batch.id}
              accessibilityRole="button"
              onPress={() => openBatchTestRecords(batch.batchId)}
              style={({ pressed }) => [COMMON.cardLg, pressed && styles.cardPressed]}
            >
              <View style={styles.batchTop}>
                <View style={styles.batchTitleCol}>
                  <Text style={[TYPO.monoSm, styles.brandText]}>{batch.code}</Text>
                  <Text numberOfLines={1} style={[TYPO.titleMd, styles.onSurfaceText]}>
                    {batch.title}
                  </Text>
                </View>
                <View style={styles.badgeBrandPill}>
                  <Text style={[TYPO.labelSm, styles.brandText]}>{batch.badge}</Text>
                </View>
              </View>

              <View style={styles.batchTimingRow}>
                <Text style={[TYPO.bodySm, TYPO.tabular, styles.mutedText]}>{todayTiming}</Text>
                <Text style={[TYPO.monoSm, styles.mutedText]}>{batch.hall}</Text>
              </View>

              <View style={styles.testBanner}>
                <View style={styles.testBannerLeft}>
                  <Text numberOfLines={1} style={[TYPO.labelSm, styles.brandText]}>
                    {batchRecord.examType}
                  </Text>
                  <Text style={[TYPO.monoSm, styles.mutedText]}>
                    {batchRecord.entries.length} students • Max {batchRecord.maxMarks} Marks
                    {batchRecord.isSaved ? ' • Saved' : ''}
                  </Text>
                </View>
                <View style={styles.openRow}>
                  <Text style={[TYPO.labelSm, styles.brandText]}>
                    {batchRecord.isSaved ? 'View / Edit' : 'Open'}
                  </Text>
                  <AppIcon name="chevron_right" size={18} color={COLORS.brand} />
                </View>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Daily Batch & Assessment Logs */}
      <View style={styles.section}>
        <View style={COMMON.rowBetween}>
          <Text style={[TYPO.titleLg, styles.brandText]}>Daily Logs</Text>
          <Text style={[TYPO.labelSm, styles.mutedText]}>Tuition Sessions</Text>
        </View>

        {dailyLogs.map((log) => (
          <View key={log.id} style={styles.logCard}>
            <View style={styles.logLeft}>
              <Text style={[TYPO.titleMd, styles.onSurfaceText]}>{log.day}</Text>
              <Text style={[TYPO.monoSm, styles.mutedText]}>{log.info}</Text>
            </View>
            <View
              style={[
                COMMON.badge,
                log.tone === 'success' ? styles.badgeSuccess : styles.badgeBrand,
              ]}
            >
              <Text
                style={[
                  TYPO.labelSm,
                  log.tone === 'success' ? styles.badgeSuccessText : styles.brandText,
                ]}
              >
                {log.badge}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerLeft: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  datePill: {
    backgroundColor: COLORS.brandContainer,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  section: {
    gap: 10,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sessionDivider: {
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant,
  },
  sessionLeft: {
    flex: 1,
    minWidth: 0,
  },
  batchTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  batchTitleCol: {
    flex: 1,
    minWidth: 0,
  },
  badgeBrandPill: {
    backgroundColor: COLORS.brandContainer,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  batchTimingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineVariant,
    gap: 8,
  },
  testBanner: {
    backgroundColor: COLORS.brandContainerSoft,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.default,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  testBannerLeft: {
    flex: 1,
    minWidth: 0,
  },
  openRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
    gap: 2,
  },
  badgeSuccess: {
    backgroundColor: COLORS.successContainer,
  },
  badgeSuccessText: {
    color: COLORS.onSuccessContainer,
  },
  badgeNeutral: {
    backgroundColor: COLORS.surfaceLow,
  },
  badgeBrand: {
    backgroundColor: COLORS.brandContainer,
  },
  brandText: {
    color: COLORS.brand,
  },
  onSurfaceText: {
    color: COLORS.onSurface,
  },
  mutedText: {
    color: COLORS.onSurfaceVariant,
  },
  cardPressed: {
    opacity: 0.92,
    borderColor: COLORS.brand,
  },
});
