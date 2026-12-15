import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { SelectModal } from '../components/SelectModal';
import { SubPageShell } from '../components/SubPageShell';
import { usePortal } from '../context/PortalContext';
import { useRealTimeClock } from '../hooks/useRealTimeClock';
import { COLORS, COMMON, FONTS, RADII, TYPO } from '../theme/rnTheme';
import { formatMonthYear } from '../utils/time';

const PUNCH_OPTIONS = [
  { label: 'Check-In Correction', value: 'Check-In Correction' },
  { label: 'Check-Out Correction', value: 'Check-Out Correction' },
  { label: 'Full Day Manual', value: 'Full Day Manual' },
];

const REASON_OPTIONS = [
  { label: 'GPS Signal / Geofence Drift', value: 'GPS Signal / Geofence Drift' },
  { label: 'Camera Lighting / Face Retry', value: 'Camera Lighting / Face Retry' },
  { label: 'Outdoor Board Exam Duty', value: 'Outdoor Board Exam Duty' },
  { label: 'Forgot Check-Out Punch', value: 'Forgot Check-Out Punch' },
];

export function RegularizationScreen() {
  const { regularizations, addRegularization, activeDateKey } = usePortal();
  const now = useRealTimeClock(1000);
  const [rawDate, setRawDate] = useState(activeDateKey);
  const [dateEditedManually, setDateEditedManually] = useState(false);
  const [punchType, setPunchType] = useState('Check-In Correction');
  const [reason, setReason] = useState('GPS Signal / Geofence Drift');
  const [remarks, setRemarks] = useState(
    'Arrived at 08:40 AM for 12th Std Maths extra class; GPS drifted indoors.',
  );
  const [toast, setToast] = useState(false);

  useEffect(() => {
    if (!dateEditedManually) {
      setRawDate(activeDateKey);
    }
  }, [activeDateKey, dateEditedManually]);

  const handleSubmit = () => {
    addRegularization({
      rawDate: rawDate.trim() || activeDateKey,
      punchType,
      reason,
      remarks: remarks.trim() || reason,
    });
    setToast(true);
    setTimeout(() => setToast(false), 3500);
  };

  const badgeColors = (status: 'Pending Approval' | 'Approved' | 'Rejected') => {
    if (status === 'Approved') {
      return { bg: COLORS.successContainer, fg: COLORS.onSuccessContainer };
    }
    if (status === 'Rejected') {
      return { bg: COLORS.dangerContainer, fg: COLORS.onDangerContainer };
    }
    return { bg: COLORS.warningContainer, fg: COLORS.onWarningContainer };
  };

  return (
    <SubPageShell
      title="Attendance Regularization"
      subtitle="Correction & Manual Approval"
      backLabel="Back to Attendance"
    >
      {/* Submit New Request Form */}
      <View style={COMMON.cardLg}>
        <View style={COMMON.rowBetween}>
          <Text style={[TYPO.titleMd, styles.brandText]}>New Correction Request</Text>
          <Text style={[TYPO.labelSm, styles.mutedText]}>Centre Head Approval</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.twoCol}>
            <View style={styles.colHalf}>
              <Text style={[TYPO.labelSm, styles.fieldLabel]}>Date (YYYY-MM-DD)</Text>
              <TextInput
                value={rawDate}
                onChangeText={(text) => {
                  setDateEditedManually(true);
                  setRawDate(text);
                }}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.onSurfaceVariant}
                style={styles.dateInput}
              />
            </View>

            <View style={styles.colHalf}>
              <SelectModal
                label="Punch Type"
                title="Select Punch Type"
                value={punchType}
                options={PUNCH_OPTIONS}
                onSelect={setPunchType}
              />
            </View>
          </View>

          <SelectModal
            label="Reason"
            title="Select Reason"
            value={reason}
            options={REASON_OPTIONS}
            onSelect={setReason}
          />

          <View style={styles.fieldGroup}>
            <Text style={[TYPO.labelSm, styles.fieldLabel]}>Remarks</Text>
            <TextInput
              multiline
              numberOfLines={2}
              value={remarks}
              onChangeText={setRemarks}
              placeholder="Add brief note for Centre Incharge..."
              placeholderTextColor={COLORS.onSurfaceVariant}
              style={styles.remarksInput}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={handleSubmit}
            style={({ pressed }) => [
              COMMON.primaryBtn,
              styles.submitBtn,
              pressed && { opacity: 0.9 },
            ]}
          >
            <AppIcon name="send" size={20} color={COLORS.onBrand} />
            <Text style={[TYPO.labelLg, styles.onBrandText]}>Submit for Approval</Text>
          </Pressable>

          {toast ? (
            <View style={styles.toastBox}>
              <AppIcon name="check_circle" size={18} color={COLORS.onSuccessContainer} />
              <Text style={[TYPO.bodySm, styles.toastText]}>
                Request sent to Centre Incharge for review.
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Submitted Requests & Approval Status */}
      <View style={styles.historySection}>
        <View style={COMMON.rowBetween}>
          <Text style={[TYPO.titleLg, styles.brandText]}>Submitted Requests</Text>
          <Text style={[TYPO.labelSm, styles.mutedText]}>{formatMonthYear(now, true)}</Text>
        </View>

        {regularizations.map((item) => {
          const bColors = badgeColors(item.status);
          return (
            <View key={item.id} style={styles.historyCard}>
              <View style={COMMON.rowBetween}>
                <Text style={[TYPO.titleMd, styles.onSurfaceText]}>{item.dateLabel}</Text>
                <View style={[COMMON.badge, { backgroundColor: bColors.bg }]}>
                  <Text style={[TYPO.labelSm, { color: bColors.fg }]}>{item.status}</Text>
                </View>
              </View>
              <Text style={[TYPO.bodySm, styles.mutedText]}>{item.subtitle}</Text>
            </View>
          );
        })}
      </View>
    </SubPageShell>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 12,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 10,
  },
  colHalf: {
    flex: 1,
    gap: 4,
  },
  fieldGroup: {
    gap: 4,
  },
  fieldLabel: {
    color: COLORS.onSurface,
  },
  dateInput: {
    width: '100%',
    minHeight: 42,
    borderRadius: RADII.default,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    color: COLORS.onSurface,
  },
  remarksInput: {
    width: '100%',
    minHeight: 68,
    borderRadius: RADII.default,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FONTS.body,
    fontSize: 13,
    textAlignVertical: 'top',
    color: COLORS.onSurface,
  },
  submitBtn: {
    minHeight: 44,
    paddingVertical: 10,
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
  historySection: {
    gap: 10,
  },
  historyCard: {
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.md,
    padding: 14,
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
});
