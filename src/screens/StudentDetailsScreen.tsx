import { useMemo } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { SubPageShell } from '../components/SubPageShell';
import { usePortal } from '../context/PortalContext';
import { INITIAL_STUDENTS } from '../data/initialData';
import { COLORS, COMMON, RADII, TYPO } from '../theme/rnTheme';
import type { BatchId } from '../types/portal';

function inferBatchId(section: '12th Std' | '10th Std' | 'TNPSC'): BatchId {
  if (section === '12th Std') return '12th';
  if (section === '10th Std') return '10th';
  return 'tnpsc';
}

function parseClassCourse(meta: string, rollNo: string): string {
  const prefix = `${rollNo} • `;
  return meta.startsWith(prefix) ? meta.slice(prefix.length) : meta;
}

export function StudentDetailsScreen() {
  const {
    selectedStudentId,
    rollCall,
    batchTestRecords,
    navigate,
    openBatchTestRecords,
  } = usePortal();

  const student = useMemo(
    () => INITIAL_STUDENTS.find((s) => s.id === selectedStudentId) ?? INITIAL_STUDENTS[0],
    [selectedStudentId],
  );

  const batchId = inferBatchId(student.section);
  const classAndCourse = parseClassCourse(student.meta, student.rollNo);

  const liveRoll = useMemo(
    () => rollCall.find((r) => r.rollNo === student.rollNo),
    [rollCall, student.rollNo],
  );

  const todayStatusLabel =
    liveRoll?.status === 'present'
      ? 'Present'
      : liveRoll?.status === 'late'
        ? 'Late'
        : liveRoll?.status === 'absent'
          ? 'Absent'
          : 'Unmarked';

  const todayStatusColors =
    liveRoll?.status === 'present'
      ? { bg: COLORS.successContainer, fg: COLORS.onSuccessContainer }
      : liveRoll?.status === 'late'
        ? { bg: COLORS.warningContainer, fg: COLORS.onWarningContainer }
        : liveRoll?.status === 'absent'
          ? { bg: COLORS.dangerContainer, fg: COLORS.onDangerContainer }
          : { bg: COLORS.surfaceLow, fg: COLORS.onSurfaceVariant };

  const liveBatchMatch = useMemo(() => {
    for (const record of Object.values(batchTestRecords)) {
      const found = record.entries.find(
        (m) => m.rollNo === student.rollNo || m.id === student.id,
      );
      if (found) {
        return {
          batchId: record.batchId,
          batchTitle: record.batchTitle,
          subjectLabel: record.subjectLabel,
          examType: record.examType,
          maxMarks: record.maxMarks,
          hideGrade: Boolean(record.hideGrade),
          savedAt: record.savedAt,
          entry: found,
        };
      }
    }
    return null;
  }, [batchTestRecords, student.id, student.rollNo]);

  const testTitleText = liveBatchMatch?.examType ?? student.testName;
  const testMarksText = liveBatchMatch
    ? `${liveBatchMatch.entry.marks} / ${liveBatchMatch.maxMarks}`
    : student.scoreLabel;
  const testPctText = liveBatchMatch
    ? `${Math.round((liveBatchMatch.entry.marks / Math.max(1, liveBatchMatch.maxMarks)) * 100)}%`
    : null;
  const testGradeText =
    liveBatchMatch && !liveBatchMatch.hideGrade ? liveBatchMatch.entry.grade : null;

  const logBadgeColors = (status: 'Present' | 'Late' | 'Absent' | 'Leave') => {
    if (status === 'Present') {
      return { bg: COLORS.successContainer, fg: COLORS.onSuccessContainer };
    }
    if (status === 'Late') {
      return { bg: COLORS.warningContainer, fg: COLORS.onWarningContainer };
    }
    if (status === 'Absent') {
      return { bg: COLORS.dangerContainer, fg: COLORS.onDangerContainer };
    }
    return { bg: COLORS.infoContainer, fg: COLORS.onInfoContainer };
  };

  return (
    <SubPageShell
      title="Student Details"
      subtitle={`${student.rollNo} • ${student.section}`}
      backLabel="Back to Student Directory"
      backTo="students"
    >
      {/* Student Profile & Basic Information */}
      <View style={COMMON.cardLg}>
        <View style={styles.profileTop}>
          <View style={styles.profileLeft}>
            <View style={styles.avatarCircle}>
              <Text style={[TYPO.headlineMd, styles.onBrandText]}>{student.initials}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text numberOfLines={1} style={[TYPO.headlineMd, styles.brandText]}>
                {student.name}
              </Text>
              <Text numberOfLines={1} style={[TYPO.bodySm, styles.mutedText]}>
                {classAndCourse}
              </Text>
              <Text numberOfLines={1} style={[TYPO.monoSm, styles.brandText]}>
                ID: {student.rollNo}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.avgBadge,
              student.attendanceTone === 'success' ? styles.badgeSuccess : styles.badgeWarning,
            ]}
          >
            <Text
              style={[
                TYPO.labelSm,
                TYPO.tabular,
                student.attendanceTone === 'success'
                  ? styles.badgeSuccessText
                  : styles.badgeWarningText,
              ]}
            >
              {student.attendancePct} Avg
            </Text>
          </View>
        </View>

        {/* Student ID, Batch, Class & Course Details */}
        <View style={styles.detailsGrid}>
          <View style={styles.detailHalfBox}>
            <Text style={[TYPO.labelSm, styles.mutedText]}>Student ID</Text>
            <Text style={[TYPO.monoMd, styles.onSurfaceText]}>{student.rollNo}</Text>
          </View>
          <View style={styles.detailHalfBox}>
            <Text style={[TYPO.labelSm, styles.mutedText]}>Batch</Text>
            <Text style={[TYPO.labelMd, styles.brandText]}>{student.section}</Text>
          </View>
        </View>

        <View style={styles.detailFullBox}>
          <Text style={[TYPO.labelSm, styles.mutedText]}>Class &amp; Course</Text>
          <Text style={[TYPO.bodyMd, styles.onSurfaceText]}>
            {classAndCourse} · VKLA Medavakkam Centre
          </Text>
        </View>
      </View>

      {/* Student Contact & Parent / Guardian Information */}
      <View style={COMMON.cardLg}>
        <Text style={[TYPO.titleMd, styles.brandText]}>Contact &amp; Guardian Information</Text>

        <View style={styles.contactCard}>
          <Text style={[TYPO.labelSm, styles.brandText]}>Student Contact</Text>
          <Pressable
            accessibilityRole="link"
            onPress={() => void Linking.openURL(`mailto:${student.email}`)}
          >
            <Text style={[TYPO.bodyMd, styles.linkText]}>{student.email}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="link"
            onPress={() => void Linking.openURL(`tel:${student.phone.replace(/\s+/g, '')}`)}
          >
            <Text style={[TYPO.monoMd, styles.mutedText]}>{student.phone}</Text>
          </Pressable>
        </View>

        <View style={styles.contactCard}>
          <Text style={[TYPO.labelSm, styles.brandText]}>Parent / Guardian</Text>
          <Text style={[TYPO.bodyMd, styles.onSurfaceText]}>{student.guardian}</Text>
          <Pressable
            accessibilityRole="link"
            onPress={() =>
              void Linking.openURL(`tel:${student.guardianPhone.replace(/\s+/g, '')}`)
            }
          >
            <Text style={[TYPO.monoMd, styles.mutedText]}>{student.guardianPhone}</Text>
          </Pressable>
        </View>
      </View>

      {/* Today's Attendance Status */}
      <View style={COMMON.cardLg}>
        <View style={COMMON.rowBetween}>
          <Text style={[TYPO.titleMd, styles.brandText]}>Today&apos;s Attendance Status</Text>
          <View style={[styles.squareBadge, { backgroundColor: todayStatusColors.bg }]}>
            <Text style={[TYPO.labelSm, { color: todayStatusColors.fg }]}>
              {todayStatusLabel}
            </Text>
          </View>
        </View>

        <View style={styles.actionCard}>
          <View style={styles.actionTextCol}>
            <Text style={[TYPO.labelSm, styles.mutedText]}>Daily Roll Call Log</Text>
            <Text numberOfLines={1} style={[TYPO.monoMd, styles.onSurfaceText]}>
              {liveRoll?.timeNote ?? 'Not marked yet'}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => navigate('student-attendance')}
            style={({ pressed }) => [styles.inlineBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={[TYPO.labelSm, styles.brandText]}>Update Roll Call</Text>
          </Pressable>
        </View>
      </View>

      {/* Latest Test Performance & Marks */}
      <View style={COMMON.cardLg}>
        <View style={COMMON.rowBetween}>
          <Text style={[TYPO.titleMd, styles.brandText]}>Latest Test Performance</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => openBatchTestRecords(liveBatchMatch?.batchId ?? batchId)}
            style={({ pressed }) => [styles.smallPillBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={[TYPO.labelSm, styles.brandText]}>Batch Records</Text>
          </Pressable>
        </View>

        <View style={styles.actionCard}>
          <View style={styles.actionTextCol}>
            <Text style={[TYPO.labelSm, styles.mutedText]}>
              {liveBatchMatch?.subjectLabel ?? student.section}
            </Text>
            <Text numberOfLines={1} style={[TYPO.bodyMd, styles.onSurfaceText]}>
              {testTitleText}
            </Text>
            {liveBatchMatch?.savedAt ? (
              <Text style={[TYPO.monoSm, styles.mutedText]}>Updated {liveBatchMatch.savedAt}</Text>
            ) : null}
          </View>

          <View style={styles.scoreCol}>
            <Text style={[TYPO.titleMd, TYPO.tabular, styles.brandText]}>{testMarksText}</Text>
            {testPctText || testGradeText ? (
              <Text style={[TYPO.monoSm, styles.mutedText]}>
                {[testPctText, testGradeText ? `Grade ${testGradeText}` : null]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
            ) : null}
          </View>
        </View>
      </View>

      {/* Daily Attendance Logs & Recent Sessions */}
      <View style={COMMON.cardLg}>
        <View style={COMMON.rowBetween}>
          <Text style={[TYPO.titleMd, styles.brandText]}>Daily Attendance Logs</Text>
          <Text style={[TYPO.labelSm, styles.mutedText]}>
            Recent Sessions ({student.logs.length})
          </Text>
        </View>

        <View style={styles.logsCol}>
          {student.logs.map((log, idx) => {
            const bColors = logBadgeColors(log.status);
            return (
              <View key={`${student.id}-log-${idx}`} style={styles.logItem}>
                <View style={styles.logItemText}>
                  <Text style={[TYPO.labelMd, styles.onSurfaceText]}>{log.day}</Text>
                  <Text style={[TYPO.monoSm, styles.mutedText]}>{log.info}</Text>
                </View>
                <View style={[styles.squareBadge, { backgroundColor: bColors.bg }]}>
                  <Text style={[TYPO.labelSm, { color: bColors.fg }]}>{log.status}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Bottom Back Button to Student Directory */}
      <Pressable
        accessibilityRole="button"
        onPress={() => navigate('students')}
        style={({ pressed }) => [
          COMMON.secondaryBtn,
          styles.bottomBackBtn,
          pressed && { opacity: 0.9 },
        ]}
      >
        <AppIcon name="arrow_back" size={20} color={COLORS.brand} />
        <Text style={[TYPO.labelLg, styles.brandText]}>Back to Student Directory</Text>
      </Pressable>
    </SubPageShell>
  );
}

const styles = StyleSheet.create({
  profileTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant,
  },
  profileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
    minWidth: 0,
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.brand,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  avgBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.default,
  },
  badgeSuccess: {
    backgroundColor: COLORS.successContainer,
  },
  badgeSuccessText: {
    color: COLORS.onSuccessContainer,
  },
  badgeWarning: {
    backgroundColor: COLORS.warningContainer,
  },
  badgeWarningText: {
    color: COLORS.onWarningContainer,
  },
  detailsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  detailHalfBox: {
    flex: 1,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: RADII.default,
    padding: 10,
    gap: 2,
  },
  detailFullBox: {
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: RADII.default,
    padding: 10,
    gap: 2,
  },
  contactCard: {
    backgroundColor: COLORS.brandContainerSoft,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.md,
    padding: 12,
    gap: 6,
  },
  linkText: {
    color: COLORS.onSurface,
  },
  squareBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.default,
  },
  actionCard: {
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: RADII.md,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  actionTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  inlineBtn: {
    minHeight: 40,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallPillBtn: {
    minHeight: 36,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreCol: {
    alignItems: 'flex-end',
  },
  logsCol: {
    gap: 8,
  },
  logItem: {
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: RADII.default,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: COLORS.surface,
  },
  logItemText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  bottomBackBtn: {
    minHeight: 46,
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
});
