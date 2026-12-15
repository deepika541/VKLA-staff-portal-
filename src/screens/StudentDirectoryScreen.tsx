import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { AppShell } from '../components/AppShell';
import { usePortal } from '../context/PortalContext';
import { INITIAL_STUDENTS } from '../data/initialData';
import { COLORS, COMMON, FONTS, RADII, TYPO } from '../theme/rnTheme';

type SectionFilter = 'all' | '12th Std' | '10th Std' | 'TNPSC';

export function StudentDirectoryScreen() {
  const { rollCall, navigate, openStudentDetails } = usePortal();
  const [query, setQuery] = useState('');
  const [section, setSection] = useState<SectionFilter>('all');

  const totalStudents = INITIAL_STUDENTS.length;
  const totalPresent = rollCall.filter((s) => s.status === 'present').length;

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INITIAL_STUDENTS.filter((s) => {
      const matchesQuery =
        !q || s.name.toLowerCase().includes(q) || s.rollNo.toLowerCase().includes(q);
      const matchesSection = section === 'all' || s.section === section;
      return matchesQuery && matchesSection;
    });
  }, [query, section]);

  return (
    <AppShell title="Students" activeTab="students">
      {/* Directory Header */}
      <View style={[COMMON.cardLg, styles.headerCard]}>
        <View style={styles.headerTextCol}>
          <Text style={[TYPO.headlineMd, styles.brandText]}>Student Directory</Text>
          <Text numberOfLines={1} style={[TYPO.bodySm, TYPO.tabular, styles.mutedText]}>
            {totalStudents} enrolled • {totalPresent} present today
          </Text>
        </View>
        <View style={styles.presentPill}>
          <Text style={[TYPO.labelMd, TYPO.tabular, styles.presentPillText]}>
            {totalPresent} / {totalStudents} Present
          </Text>
        </View>
      </View>

      {/* Quick Roll Call CTA */}
      <Pressable
        accessibilityRole="button"
        onPress={() => navigate('student-attendance')}
        style={({ pressed }) => [
          COMMON.primaryBtn,
          styles.rollCallBtn,
          pressed && { opacity: 0.9 },
        ]}
      >
        <AppIcon name="how_to_reg" size={18} color={COLORS.onBrand} />
        <Text style={[TYPO.labelMd, styles.onBrandText]}>
          Mark Today&apos;s Student Roll Call
        </Text>
      </Pressable>

      {/* Search & Batch Filter Controls */}
      <View style={styles.controlsCol}>
        <View style={styles.searchWrap}>
          <View style={styles.searchIcon} pointerEvents="none">
            <AppIcon name="search" size={20} color={COLORS.brand} />
          </View>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search student or ID (e.g. VKLA-12A-04)..."
            placeholderTextColor={COLORS.onSurfaceVariant}
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.searchInput}
          />
        </View>

        <View style={styles.filterRow}>
          {(['all', '12th Std', '10th Std', 'TNPSC'] as const).map((sec) => {
            const isActive = section === sec;
            return (
              <Pressable
                key={sec}
                accessibilityRole="button"
                onPress={() => setSection(sec)}
                style={[
                  styles.filterChip,
                  isActive ? styles.filterChipActive : styles.filterChipInactive,
                ]}
              >
                <Text
                  style={[
                    TYPO.labelSm,
                    isActive ? styles.onBrandText : styles.onSurfaceText,
                  ]}
                >
                  {sec === 'all' ? 'All Batches' : sec}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Clean Student List (tapping navigates to dedicated Student Details page) */}
      <View style={styles.listCol}>
        {filteredStudents.map((s) => (
          <Pressable
            key={s.id}
            accessibilityRole="button"
            onPress={() => openStudentDetails(s.id)}
            style={({ pressed }) => [styles.studentRow, pressed && styles.rowPressed]}
          >
            <View style={styles.studentLeft}>
              <View style={styles.initialsCircle}>
                <Text style={[TYPO.labelLg, styles.brandText]}>{s.initials}</Text>
              </View>
              <View style={styles.studentTextCol}>
                <Text numberOfLines={1} style={[TYPO.titleMd, styles.onSurfaceText]}>
                  {s.name}
                </Text>
                <Text numberOfLines={1} style={[TYPO.monoSm, styles.mutedText]}>
                  {s.shortBatch}
                </Text>
              </View>
            </View>

            <View style={styles.studentRight}>
              <View
                style={[
                  styles.pctBadge,
                  s.attendanceTone === 'success' ? styles.pctSuccess : styles.pctWarning,
                ]}
              >
                <Text
                  style={[
                    TYPO.labelSm,
                    TYPO.tabular,
                    s.attendanceTone === 'success'
                      ? styles.pctSuccessText
                      : styles.pctWarningText,
                  ]}
                >
                  {s.attendancePct}
                </Text>
              </View>
              <AppIcon name="chevron_right" size={20} color={COLORS.onSurfaceVariant} />
            </View>
          </Pressable>
        ))}

        {filteredStudents.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={[TYPO.bodyMd, styles.mutedText]}>No matching students found.</Text>
          </View>
        ) : null}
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
  headerTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  presentPill: {
    backgroundColor: COLORS.successContainer,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.default,
  },
  presentPillText: {
    color: COLORS.onSuccessContainer,
  },
  rollCallBtn: {
    minHeight: 44,
    paddingVertical: 10,
  },
  controlsCol: {
    gap: 10,
  },
  searchWrap: {
    position: 'relative',
    justifyContent: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    zIndex: 1,
  },
  searchInput: {
    width: '100%',
    minHeight: 44,
    borderRadius: RADII.default,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    paddingLeft: 40,
    paddingRight: 12,
    paddingVertical: 8,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.onSurface,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  filterChip: {
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: COLORS.brand,
  },
  filterChipInactive: {
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
  },
  listCol: {
    gap: 8,
  },
  studentRow: {
    width: '100%',
    minHeight: 64,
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
  rowPressed: {
    opacity: 0.9,
    borderColor: COLORS.brand,
  },
  studentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  initialsCircle: {
    width: 40,
    height: 40,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.brandContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  studentTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  studentRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pctBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.default,
  },
  pctSuccess: {
    backgroundColor: COLORS.successContainer,
  },
  pctSuccessText: {
    color: COLORS.onSuccessContainer,
  },
  pctWarning: {
    backgroundColor: COLORS.warningContainer,
  },
  pctWarningText: {
    color: COLORS.onWarningContainer,
  },
  emptyCard: {
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.md,
    padding: 24,
    alignItems: 'center',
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
