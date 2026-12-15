import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { AppShell } from '../components/AppShell';
import { usePortal } from '../context/PortalContext';
import { useRealTimeClock } from '../hooks/useRealTimeClock';
import { COLORS, COMMON, RADII, SHADOWS, TYPO } from '../theme/rnTheme';
import type { ScreenRoute } from '../types/portal';
import { getDailyRoutine } from '../utils/routine';
import { formatElapsedDuration, formatTime12h, formatWeekdayShortDate } from '../utils/time';

export function HomeScreen() {
  const { navigate, profile, shift, regularizations, rollCall } = usePortal();
  const now = useRealTimeClock(1000);
  const routine = getDailyRoutine(now);

  const pendingRegCount = regularizations.filter((r) => r.status === 'Pending Approval').length;

  const batchStats = {
    '12th': {
      present: rollCall.filter((s) => s.batch === '12th' && s.status === 'present').length,
      total: rollCall.filter((s) => s.batch === '12th').length,
    },
    '10th': {
      present: rollCall.filter((s) => s.batch === '10th' && s.status === 'present').length,
      total: rollCall.filter((s) => s.batch === '10th').length,
    },
    tnpsc: {
      present: rollCall.filter((s) => s.batch === 'tnpsc' && s.status === 'present').length,
      total: rollCall.filter((s) => s.batch === 'tnpsc').length,
    },
  };
  const totalStudents = rollCall.length;
  const totalPresent = rollCall.filter((s) => s.status === 'present').length;
  const totalLate = rollCall.filter((s) => s.status === 'late').length;
  const totalAbsent = rollCall.filter((s) => s.status === 'absent').length;
  const presentPct = totalStudents > 0 ? Math.round((totalPresent / totalStudents) * 100) : 0;

  const handleHeroAction = () => {
    if (!shift.checkedIn) {
      navigate('checkin');
    } else if (!shift.checkedOut) {
      navigate('checkout');
    } else {
      navigate('attendance');
    }
  };

  const quickTiles: Array<{
    key: string;
    icon: string;
    title: string;
    sub: string;
    target: ScreenRoute;
  }> = [
    {
      key: 'batches',
      icon: 'menu_book',
      title: '10th & 12th Batches',
      sub: `${routine.sessions.length} sessions today`,
      target: 'classes',
    },
    {
      key: 'students',
      icon: 'groups',
      title: 'Students',
      sub: `${totalStudents} enrolled`,
      target: 'students',
    },
    {
      key: 'regularization',
      icon: 'edit_calendar',
      title: 'Regularization',
      sub: `${pendingRegCount} pending approval`,
      target: 'regularization',
    },
    {
      key: 'tests',
      icon: 'assignment',
      title: 'Test Records',
      sub: '12th, 10th & TNPSC',
      target: 'classes',
    },
    {
      key: 'rollcall',
      icon: 'how_to_reg',
      title: 'Student Attendance',
      sub: `${totalPresent} / ${totalStudents} present`,
      target: 'student-attendance',
    },
    {
      key: 'salary',
      icon: 'payments',
      title: 'Salary & Payslips',
      sub: 'Nov net ₹78,450',
      target: 'salary',
    },
  ];

  return (
    <AppShell title="Home" activeTab="home">
      {/* Primary Focus: Attendance Check-In / Check-Out Hero Card */}
      <View style={COMMON.heroCard}>
        <View style={styles.heroTopRow}>
          <View style={styles.heroTextCol}>
            <Text style={[TYPO.labelSm, TYPO.tabular, styles.heroMutedText]}>
              Today • {formatWeekdayShortDate(now)} • {formatTime12h(now, true)}
            </Text>
            <Text style={[TYPO.headlineMd, styles.heroTitle]}>
              {shift.checkedOut
                ? 'Shift Completed'
                : shift.checkedIn
                  ? 'Active Duty Shift'
                  : 'Attendance Check-In'}
            </Text>
            <Text style={[TYPO.bodySm, TYPO.tabular, styles.heroMutedText]}>
              Medavakkam Centre • {routine.dutyTiming}
            </Text>
          </View>
          <View style={styles.geofencePill}>
            <Text style={[TYPO.labelSm, styles.geofenceText]}>Inside 50m</Text>
          </View>
        </View>

        <View style={styles.heroStatsGrid}>
          <View style={styles.heroStatCell}>
            <Text style={[TYPO.labelSm, styles.heroMutedText]}>Check-In</Text>
            <Text style={[TYPO.monoMd, styles.heroStatValue]}>
              {shift.checkInTime ?? 'Not Punched'}
            </Text>
          </View>
          <View style={styles.heroStatCell}>
            <Text style={[TYPO.labelSm, styles.heroMutedText]}>
              {shift.checkedIn && !shift.checkedOut ? 'Elapsed' : 'Check-Out'}
            </Text>
            <Text style={[TYPO.monoMd, styles.heroStatValue]}>
              {shift.checkOutTime ??
                (shift.checkedIn && shift.checkInTimestamp
                  ? formatElapsedDuration(shift.checkInTimestamp, now.getTime(), true)
                  : '-- : --')}
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={handleHeroAction}
          style={({ pressed }) => [styles.heroBtn, pressed && styles.cardPressed]}
        >
          <AppIcon
            name={shift.checkedOut ? 'fact_check' : shift.checkedIn ? 'logout' : 'face'}
            size={20}
            color={COLORS.brand}
          />
          <Text style={[TYPO.labelLg, styles.heroBtnText]}>
            {shift.checkedOut
              ? 'View Attendance Logs'
              : shift.checkedIn
                ? 'Face & GPS Check-Out'
                : 'Face & GPS Check-In'}
          </Text>
        </Pressable>
      </View>

      {/* Faculty Profile Compact Bar */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Faculty Profile"
        onPress={() => navigate('profile')}
        style={({ pressed }) => [styles.profileBar, pressed && styles.cardPressed]}
      >
        <View style={styles.profileInfo}>
          <Text numberOfLines={1} style={[TYPO.titleMd, styles.brandText]}>
            {profile.name}
          </Text>
          <Text numberOfLines={1} style={[TYPO.bodySm, styles.mutedText]}>
            Senior Maths Faculty • +1/+2 &amp; 10th • {profile.staffId}
          </Text>
        </View>
        <View style={styles.dutyPill}>
          <Text style={[TYPO.labelSm, styles.brandText]}>
            {shift.checkedOut ? 'Shift Done' : 'On Duty'}
          </Text>
        </View>
      </Pressable>

      {/* Quick Access Tiles */}
      <View style={styles.section}>
        <View style={COMMON.rowBetween}>
          <Text style={[TYPO.titleLg, styles.brandText]}>Quick Access</Text>
          <Text style={[TYPO.labelSm, styles.mutedText]}>VKLA Coaching</Text>
        </View>

        <View style={styles.tilesGrid}>
          {quickTiles.map((tile) => (
            <Pressable
              key={tile.key}
              accessibilityRole="button"
              onPress={() => navigate(tile.target)}
              style={({ pressed }) => [styles.tileCard, pressed && styles.cardPressed]}
            >
              <View style={styles.tileIconBox}>
                <AppIcon name={tile.icon} size={20} color={COLORS.brand} />
              </View>
              <View style={styles.tileMeta}>
                <Text style={[TYPO.labelLg, styles.onSurfaceText]}>{tile.title}</Text>
                <Text style={[TYPO.bodySm, TYPO.tabular, styles.mutedText]}>{tile.sub}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Today's Automatic Day Routine & Timings */}
      <View style={styles.section}>
        <View style={COMMON.rowBetween}>
          <Text style={[TYPO.titleLg, styles.brandText]}>{routine.routineTitle}</Text>
          <View style={styles.dutyPill}>
            <Text style={[TYPO.labelSm, TYPO.tabular, styles.brandText]}>
              {formatWeekdayShortDate(now)}
            </Text>
          </View>
        </View>

        <View style={styles.routineCard}>
          {routine.sessions.map((session, idx) => (
            <Pressable
              key={session.id}
              accessibilityRole="button"
              onPress={() => navigate('classes')}
              style={({ pressed }) => [
                styles.routineRow,
                idx < routine.sessions.length - 1 && styles.routineRowDivider,
                pressed && styles.rowPressed,
              ]}
            >
              <View style={styles.routineTextCol}>
                <Text numberOfLines={1} style={[TYPO.labelMd, styles.onSurfaceText]}>
                  {session.title}
                </Text>
                <Text numberOfLines={1} style={[TYPO.monoSm, styles.mutedText]}>
                  {session.timeLabel} • {session.hall}
                </Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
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
                    ? 'Now'
                    : session.status === 'completed'
                      ? 'Done'
                      : 'Next'}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Student Attendance Details */}
      <View style={styles.section}>
        <View style={COMMON.rowBetween}>
          <Text style={[TYPO.titleLg, styles.brandText]}>Student Attendance</Text>
          <View style={[styles.statusBadge, styles.badgeSuccess]}>
            <Text style={[TYPO.labelSm, TYPO.tabular, styles.badgeSuccessText]}>
              {presentPct}% Present
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => navigate('student-attendance')}
          style={({ pressed }) => [COMMON.cardMd, pressed && styles.cardPressed]}
        >
          <View style={COMMON.rowBetween}>
            <View style={styles.attendanceSummaryCol}>
              <Text style={[TYPO.labelSm, TYPO.tabular, styles.mutedText]}>
                Today • {totalPresent} Present • {totalLate} Late • {totalAbsent} Absent
              </Text>
              <Text style={[TYPO.titleMd, TYPO.tabular, styles.onSurfaceText]}>
                {totalPresent} / {totalStudents} Present
              </Text>
            </View>
            <AppIcon name="chevron_right" size={20} color={COLORS.brand} />
          </View>

          <View style={styles.batchSplitRow}>
            <View style={styles.batchCell}>
              <Text style={[TYPO.labelSm, styles.mutedText]}>12th Maths</Text>
              <Text style={[TYPO.labelMd, TYPO.tabular, styles.brandText]}>
                {batchStats['12th'].present} / {batchStats['12th'].total}
              </Text>
            </View>
            <View style={styles.batchCell}>
              <Text style={[TYPO.labelSm, styles.mutedText]}>10th CBSE</Text>
              <Text style={[TYPO.labelMd, TYPO.tabular, styles.brandText]}>
                {batchStats['10th'].present} / {batchStats['10th'].total}
              </Text>
            </View>
            <View style={styles.batchCell}>
              <Text style={[TYPO.labelSm, styles.mutedText]}>TNPSC Gr 2</Text>
              <Text style={[TYPO.labelMd, TYPO.tabular, styles.brandText]}>
                {batchStats.tnpsc.present} / {batchStats.tnpsc.total}
              </Text>
            </View>
          </View>
        </Pressable>
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroTextCol: {
    flex: 1,
    gap: 2,
  },
  heroTitle: {
    color: COLORS.onBrand,
  },
  heroMutedText: {
    color: COLORS.onBrand,
    opacity: 0.9,
  },
  geofencePill: {
    backgroundColor: COLORS.successContainer,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  geofenceText: {
    color: COLORS.onSuccessContainer,
  },
  heroStatsGrid: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: COLORS.onBrandContainerSoft,
    borderRadius: RADII.md,
    padding: 12,
  },
  heroStatCell: {
    flex: 1,
    gap: 2,
  },
  heroStatValue: {
    color: COLORS.onBrand,
  },
  heroBtn: {
    width: '100%',
    minHeight: 44,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: RADII.default,
    backgroundColor: COLORS.surfaceCard,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  heroBtnText: {
    color: COLORS.brand,
  },
  profileBar: {
    width: '100%',
    minHeight: 56,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.md,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    ...SHADOWS.sm,
  },
  profileInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  dutyPill: {
    backgroundColor: COLORS.brandContainer,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  section: {
    gap: 10,
  },
  tilesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tileCard: {
    width: '48.5%',
    flexGrow: 1,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.md,
    padding: 14,
    gap: 8,
    ...SHADOWS.sm,
  },
  tileIconBox: {
    width: 36,
    height: 36,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileMeta: {
    gap: 2,
  },
  routineCard: {
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.lg,
    padding: 14,
    gap: 6,
    ...SHADOWS.sm,
  },
  routineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: RADII.default,
  },
  routineRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant,
  },
  routineTextCol: {
    flex: 1,
    minWidth: 0,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.pill,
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
  attendanceSummaryCol: {
    flex: 1,
    gap: 2,
  },
  batchSplitRow: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineVariant,
  },
  batchCell: {
    flex: 1,
    gap: 2,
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
    transform: [{ scale: 0.99 }],
  },
  rowPressed: {
    backgroundColor: COLORS.brandContainerSoft,
  },
});
