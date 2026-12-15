import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { AppShell } from '../components/AppShell';
import { usePortal } from '../context/PortalContext';
import { PAYROLL_DATA } from '../data/initialData';
import { useRealTimeClock } from '../hooks/useRealTimeClock';
import { COLORS, COMMON, RADII, TYPO } from '../theme/rnTheme';
import { formatMonthYear } from '../utils/time';

type MonthKey = 'current' | 'nov' | 'oct' | 'sep';
type PaidMonthKey = 'nov' | 'oct' | 'sep';

export function SalaryPayslipScreen() {
  const { profile } = usePortal();
  const now = useRealTimeClock(60_000);
  const [activeMonth, setActiveMonth] = useState<MonthKey>('nov');
  const [downloadedMonth, setDownloadedMonth] = useState<string | null>(null);

  const currentMonthShort = formatMonthYear(now, true);
  const currentMonthLong = formatMonthYear(now, false);
  const paidKey: PaidMonthKey = activeMonth === 'current' ? 'nov' : activeMonth;
  const d = PAYROLL_DATA[paidKey];

  const handleSelectMonth = (month: MonthKey) => {
    setActiveMonth(month);
    setDownloadedMonth(null);
  };

  const handleDownloadPayslip = (monthKey: PaidMonthKey = paidKey) => {
    const period = PAYROLL_DATA[monthKey];
    setActiveMonth(monthKey);
    setDownloadedMonth(period.monthName);

    const content = [
      'VICTORY KALAIMAGAL ACADEMY (VKLA)',
      'Medavakkam, Chennai • Academic Year 2026–27',
      '==========================================',
      `PAYSLIP FOR: ${period.monthName.toUpperCase()}`,
      `Employee: ${profile.name} (${profile.facultyCode})`,
      `Staff ID: ${profile.staffId}`,
      `Bank Account: ${profile.payrollAccount}`,
      `Payment Info: ${period.credit}`,
      '',
      'EARNINGS',
      `  Basic Pay:                  ${period.basic}`,
      `  HRA & Dearness Allowance:   ${period.hra}`,
      `  Academic Allowance:         ${period.academic}`,
      `  Total Earnings:             ${period.earnTotal}`,
      '',
      'DEDUCTIONS',
      `  Provident Fund (EPF):       ${period.epf}`,
      `  Professional Tax:           ${period.pt}`,
      `  Income Tax (TDS):           ${period.tds}`,
      `  Total Deductions:           ${period.dedTotal}`,
      '',
      `NET PAY CREDITED:             ${period.net}`,
      '==========================================',
    ].join('\n');

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `VKLA_Payslip_${period.monthName.replace(/\s+/g, '_')}_${profile.facultyCode}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const periodTabs: Array<{ key: MonthKey; label: string }> = [
    { key: 'current', label: currentMonthShort },
    { key: 'nov', label: PAYROLL_DATA.nov.tabLabel },
    { key: 'oct', label: PAYROLL_DATA.oct.tabLabel },
    { key: 'sep', label: PAYROLL_DATA.sep.tabLabel },
  ];

  return (
    <AppShell title="Salary" activeTab="salary">
      <View style={styles.container}>
        {/* Pay Period Selector */}
        <View accessibilityRole="tablist" style={styles.periodBar}>
          {periodTabs.map((tab) => {
            const active = activeMonth === tab.key;
            return (
              <Pressable
                key={tab.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => handleSelectMonth(tab.key)}
                style={[styles.periodTab, active && styles.periodTabActive]}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    TYPO.labelSm,
                    active ? styles.onBrandText : styles.mutedText,
                  ]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {activeMonth === 'current' ? (
          <View style={[COMMON.cardLg, styles.pendingCard]}>
            <View style={styles.pendingIcon}>
              <AppIcon name="receipt_long" size={24} color={COLORS.brand} />
            </View>
            <Text style={[TYPO.titleMd, styles.brandText]}>Payslip Not Generated Yet</Text>
            <Text style={[TYPO.bodySm, styles.pendingBody]}>
              {currentMonthLong} payroll is still in processing. Your payslip will be available
              after month-end approval.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => handleSelectMonth('nov')}
              style={({ pressed }) => [styles.viewNovBtn, pressed && { opacity: 0.9 }]}
            >
              <Text style={[TYPO.labelMd, styles.onBrandText]}>View November 2026 Slip</Text>
            </Pressable>
          </View>
        ) : (
          <>
            {/* Net Pay Hero Card */}
            <View style={COMMON.heroCard}>
              <View style={styles.heroTop}>
                <View style={styles.heroLeft}>
                  <Text style={[TYPO.labelSm, styles.heroMuted]}>{d.label}</Text>
                  <Text style={[TYPO.displayLg, TYPO.tabular, styles.onBrandText]}>{d.net}</Text>
                  <Text style={[TYPO.bodySm, styles.heroMuted]}>{d.credit}</Text>
                </View>
                <View style={styles.paidPill}>
                  <Text style={[TYPO.labelSm, styles.paidPillText]}>Paid</Text>
                </View>
              </View>

              <Pressable
                accessibilityRole="button"
                onPress={() => handleDownloadPayslip(paidKey)}
                style={({ pressed }) => [styles.downloadHeroBtn, pressed && { opacity: 0.9 }]}
              >
                <AppIcon name="download" size={20} color={COLORS.brand} />
                <Text style={[TYPO.labelLg, styles.brandText]}>
                  {downloadedMonth === d.monthName ? 'Payslip Ready' : 'Download Payslip'}
                </Text>
              </Pressable>

              {downloadedMonth === d.monthName ? (
                <View style={styles.readyBanner}>
                  <AppIcon name="check_circle" size={18} color={COLORS.onBrand} />
                  <Text style={[TYPO.bodySm, styles.onBrandText]}>
                    Payslip ready for {d.monthName} ({profile.facultyCode}).
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Earnings Breakdown */}
            <View style={COMMON.cardLg}>
              <View style={[COMMON.rowBetween, styles.cardTitleDivider]}>
                <Text style={[TYPO.titleMd, styles.brandText]}>Earnings</Text>
                <Text style={[TYPO.labelSm, styles.brandText]}>Gross Pay</Text>
              </View>
              <View style={COMMON.rowBetween}>
                <Text style={[TYPO.bodyMd, styles.onSurfaceText]}>Basic Pay</Text>
                <Text style={[TYPO.monoMd, styles.onSurfaceText]}>{d.basic}</Text>
              </View>
              <View style={COMMON.rowBetween}>
                <Text style={[TYPO.bodyMd, styles.onSurfaceText]}>
                  HRA &amp; Dearness Allowance
                </Text>
                <Text style={[TYPO.monoMd, styles.onSurfaceText]}>{d.hra}</Text>
              </View>
              <View style={COMMON.rowBetween}>
                <Text style={[TYPO.bodyMd, styles.onSurfaceText]}>Academic Allowance</Text>
                <Text style={[TYPO.monoMd, styles.onSurfaceText]}>{d.academic}</Text>
              </View>
              <View style={[COMMON.rowBetween, styles.totalDivider]}>
                <Text style={[TYPO.labelLg, styles.onSurfaceText]}>Total Earnings</Text>
                <Text style={[TYPO.titleMd, TYPO.tabular, styles.brandText]}>{d.earnTotal}</Text>
              </View>
            </View>

            {/* Deductions Breakdown */}
            <View style={COMMON.cardLg}>
              <View style={[COMMON.rowBetween, styles.cardTitleDivider]}>
                <Text style={[TYPO.titleMd, styles.brandText]}>Deductions</Text>
                <Text style={[TYPO.labelSm, styles.dangerText]}>Withheld</Text>
              </View>
              <View style={COMMON.rowBetween}>
                <Text style={[TYPO.bodyMd, styles.onSurfaceText]}>Provident Fund (EPF)</Text>
                <Text style={[TYPO.monoMd, styles.onSurfaceText]}>{d.epf}</Text>
              </View>
              <View style={COMMON.rowBetween}>
                <Text style={[TYPO.bodyMd, styles.onSurfaceText]}>Professional Tax</Text>
                <Text style={[TYPO.monoMd, styles.onSurfaceText]}>{d.pt}</Text>
              </View>
              <View style={COMMON.rowBetween}>
                <Text style={[TYPO.bodyMd, styles.onSurfaceText]}>Income Tax (TDS)</Text>
                <Text style={[TYPO.monoMd, styles.onSurfaceText]}>{d.tds}</Text>
              </View>
              <View style={[COMMON.rowBetween, styles.totalDivider]}>
                <Text style={[TYPO.labelLg, styles.onSurfaceText]}>Total Deductions</Text>
                <Text style={[TYPO.titleMd, TYPO.tabular, styles.dangerText]}>{d.dedTotal}</Text>
              </View>
            </View>
          </>
        )}

        {/* Recent Payslips Archive */}
        <View style={styles.archiveSection}>
          <View style={COMMON.rowBetween}>
            <Text style={[TYPO.titleLg, styles.brandText]}>Recent Payslips</Text>
            <Text style={[TYPO.labelSm, styles.mutedText]}>FY 2026–27</Text>
          </View>

          {(['nov', 'oct', 'sep'] as const).map((mKey) => {
            const item = PAYROLL_DATA[mKey];
            return (
              <View key={mKey} style={styles.archiveRow}>
                <View style={styles.archiveLeft}>
                  <Text style={[TYPO.titleMd, styles.onSurfaceText]}>{item.monthName}</Text>
                  <Text style={[TYPO.monoSm, styles.mutedText]}>{item.shortCredit}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => handleDownloadPayslip(mKey)}
                  style={({ pressed }) => [styles.smallDownloadBtn, pressed && { opacity: 0.85 }]}
                >
                  <AppIcon name="download" size={16} color={COLORS.brand} />
                  <Text style={[TYPO.labelSm, styles.brandText]}>Payslip</Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  periodBar: {
    flexDirection: 'row',
    gap: 4,
    backgroundColor: COLORS.surfaceLow,
    padding: 4,
    borderRadius: RADII.default,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  periodTab: {
    flex: 1,
    minHeight: 36,
    borderRadius: RADII.default,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  periodTabActive: {
    backgroundColor: COLORS.brand,
  },
  pendingCard: {
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  pendingIcon: {
    width: 48,
    height: 48,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.brandContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingBody: {
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  },
  viewNovBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroLeft: {
    flex: 1,
    gap: 2,
  },
  heroMuted: {
    color: COLORS.onBrand,
    opacity: 0.9,
  },
  paidPill: {
    backgroundColor: COLORS.successContainer,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  paidPillText: {
    color: COLORS.onSuccessContainer,
  },
  downloadHeroBtn: {
    width: '100%',
    minHeight: 44,
    borderRadius: RADII.default,
    backgroundColor: COLORS.surfaceCard,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  readyBanner: {
    backgroundColor: COLORS.onBrandContainerSoft,
    borderRadius: RADII.default,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitleDivider: {
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant,
  },
  totalDivider: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineVariant,
  },
  archiveSection: {
    gap: 10,
  },
  archiveRow: {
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
  archiveLeft: {
    flex: 1,
    gap: 2,
  },
  smallDownloadBtn: {
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  dangerText: {
    color: COLORS.danger,
  },
});
