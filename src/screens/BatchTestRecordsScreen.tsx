import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { SelectModal } from '../components/SelectModal';
import { SubPageShell } from '../components/SubPageShell';
import { usePortal } from '../context/PortalContext';
import {
  EXAM_TYPE_OPTIONS,
  GRADE_OPTIONS,
  MAX_MARK_PRESETS,
  computeAutoGrade,
} from '../data/initialData';
import { COLORS, COMMON, FONTS, RADII, TYPO } from '../theme/rnTheme';
import type { BatchTestRecord, TestGrade } from '../types/portal';

interface DraftStudentEntry {
  id: string;
  studentName: string;
  rollNo: string;
  marksText: string;
  marks: number;
  grade: TestGrade;
  customGrade?: boolean;
}

function getGradeColors(grade: TestGrade) {
  if (grade === 'A+' || grade === 'A') {
    return { bg: COLORS.successContainer, fg: COLORS.onSuccessContainer };
  }
  if (grade === 'B+' || grade === 'B') {
    return { bg: COLORS.infoContainer, fg: COLORS.onInfoContainer };
  }
  if (grade === 'C' || grade === 'D') {
    return { bg: COLORS.warningContainer, fg: COLORS.onWarningContainer };
  }
  return { bg: COLORS.dangerContainer, fg: COLORS.onDangerContainer };
}

function buildDraftFromRecord(record: BatchTestRecord) {
  const isPreset = EXAM_TYPE_OPTIONS.includes(
    record.examType as (typeof EXAM_TYPE_OPTIONS)[number],
  );
  return {
    examMode: (isPreset ? 'preset' : 'custom') as 'preset' | 'custom',
    presetExam: isPreset ? record.examType : EXAM_TYPE_OPTIONS[0],
    customExamText: isPreset ? '' : record.examType,
    maxMarksText: String(record.maxMarks),
    hideGrade: Boolean(record.hideGrade),
    entries: record.entries.map<DraftStudentEntry>((e) => ({
      id: e.id,
      studentName: e.studentName,
      rollNo: e.rollNo,
      marksText: String(e.marks),
      marks: e.marks,
      grade: e.grade,
      customGrade: e.customGrade,
    })),
  };
}

const EXAM_SELECT_OPTIONS = [
  ...EXAM_TYPE_OPTIONS.map((opt) => ({ label: opt, value: opt })),
  { label: 'Custom Exam Name...', value: '__custom__' },
];

const GRADE_SELECT_OPTIONS = GRADE_OPTIONS.map((g) => ({ label: g, value: g }));

export function BatchTestRecordsScreen() {
  const { selectedBatchForTests, batchTestRecords, saveBatchTestRecord } = usePortal();
  const record = batchTestRecords[selectedBatchForTests];

  const [isEditing, setIsEditing] = useState<boolean>(() => !record.isSaved);
  const [examMode, setExamMode] = useState<'preset' | 'custom'>(
    () => buildDraftFromRecord(record).examMode,
  );
  const [presetExam, setPresetExam] = useState<string>(
    () => buildDraftFromRecord(record).presetExam,
  );
  const [customExamText, setCustomExamText] = useState<string>(
    () => buildDraftFromRecord(record).customExamText,
  );
  const [maxMarksText, setMaxMarksText] = useState<string>(
    () => buildDraftFromRecord(record).maxMarksText,
  );
  const [hideGrade, setHideGrade] = useState<boolean>(
    () => buildDraftFromRecord(record).hideGrade,
  );
  const [draftEntries, setDraftEntries] = useState<DraftStudentEntry[]>(
    () => buildDraftFromRecord(record).entries,
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  const syncDraftFromRecord = (rec: BatchTestRecord) => {
    const next = buildDraftFromRecord(rec);
    setExamMode(next.examMode);
    setPresetExam(next.presetExam);
    setCustomExamText(next.customExamText);
    setMaxMarksText(next.maxMarksText);
    setHideGrade(next.hideGrade);
    setDraftEntries(next.entries);
    setFormError(null);
  };

  useEffect(() => {
    const current = batchTestRecords[selectedBatchForTests];
    syncDraftFromRecord(current);
    setIsEditing(!current.isSaved);
    setSavedToast(false);
  }, [selectedBatchForTests]);

  const batchTitleShort =
    record.batchId === '12th'
      ? '12th Std Test Records'
      : record.batchId === '10th'
        ? '10th Std Test Records'
        : 'TNPSC Gr 2 Test Records';

  const parsedMax = Number(maxMarksText);
  const effectiveMaxMarks = isEditing
    ? Number.isFinite(parsedMax) && parsedMax >= 1
      ? Math.min(500, Math.round(parsedMax))
      : record.maxMarks
    : record.maxMarks;

  const activeExamTitle = isEditing
    ? examMode === 'custom'
      ? customExamText.trim() || 'Custom Exam'
      : presetExam
    : record.examType;

  const activeHideGrade = isEditing ? hideGrade : Boolean(record.hideGrade);

  const activeEntries = isEditing
    ? draftEntries
    : record.entries.map((e) => ({ ...e, marksText: String(e.marks) }));

  const studentCount = Math.max(1, activeEntries.length);
  const totalObtained = activeEntries.reduce((sum, item) => sum + item.marks, 0);
  const totalPossible = effectiveMaxMarks * activeEntries.length;
  const avgMarks = (totalObtained / studentCount).toFixed(1);
  const topScore =
    activeEntries.length > 0 ? Math.max(...activeEntries.map((item) => item.marks)) : 0;
  const passThreshold = Math.ceil(effectiveMaxMarks * 0.35);
  const passCount = activeEntries.filter((item) => item.marks >= passThreshold).length;
  const passRate = Math.round((passCount / studentCount) * 100);

  const handleApplyMaxMarks = (nextMax: number) => {
    const safeMax = Math.max(1, Math.min(500, Math.round(nextMax)));
    setMaxMarksText(String(safeMax));
    setFormError(null);
    setDraftEntries((prev) =>
      prev.map((entry) => {
        const clamped = Math.max(0, Math.min(safeMax, entry.marks));
        return {
          ...entry,
          marks: clamped,
          marksText: String(clamped),
          grade: entry.customGrade ? entry.grade : computeAutoGrade(clamped, safeMax),
        };
      }),
    );
  };

  const handleDraftMarkChange = (studentId: string, rawVal: string) => {
    setFormError(null);
    const cleaned = rawVal.replace(/[^\d]/g, '');
    if (cleaned === '') {
      setDraftEntries((prev) =>
        prev.map((entry) =>
          entry.id === studentId
            ? {
                ...entry,
                marksText: '',
                marks: 0,
                grade: entry.customGrade ? entry.grade : computeAutoGrade(0, effectiveMaxMarks),
              }
            : entry,
        ),
      );
      return;
    }
    const num = Math.max(0, Math.min(effectiveMaxMarks, Number(cleaned)));
    setDraftEntries((prev) =>
      prev.map((entry) =>
        entry.id === studentId
          ? {
              ...entry,
              marksText: String(num),
              marks: num,
              grade: entry.customGrade ? entry.grade : computeAutoGrade(num, effectiveMaxMarks),
            }
          : entry,
      ),
    );
  };

  const handleDraftGradeChange = (studentId: string, grade: TestGrade) => {
    setFormError(null);
    setDraftEntries((prev) =>
      prev.map((entry) =>
        entry.id === studentId ? { ...entry, grade, customGrade: true } : entry,
      ),
    );
  };

  const handleEnterEditMode = () => {
    syncDraftFromRecord(record);
    setIsEditing(true);
    setSavedToast(false);
  };

  const handleCancelEdit = () => {
    syncDraftFromRecord(record);
    setIsEditing(false);
    setFormError(null);
  };

  const handleSaveOnce = () => {
    const finalExamName = examMode === 'custom' ? customExamText.trim() : presetExam;
    if (!finalExamName) {
      setFormError('Please enter a custom exam name before saving.');
      return;
    }
    const maxNum = Number(maxMarksText);
    if (!maxMarksText.trim() || !Number.isFinite(maxNum) || maxNum < 1 || maxNum > 500) {
      setFormError('Maximum mark must be between 1 and 500.');
      return;
    }

    const safeMax = Math.round(maxNum);
    const finalizedEntries = draftEntries.map((entry) => {
      const clampedMarks = Math.max(0, Math.min(safeMax, entry.marks));
      return {
        id: entry.id,
        studentName: entry.studentName,
        rollNo: entry.rollNo,
        marks: clampedMarks,
        grade: entry.customGrade ? entry.grade : computeAutoGrade(clampedMarks, safeMax),
        customGrade: entry.customGrade,
      };
    });

    saveBatchTestRecord(record.batchId, {
      examType: finalExamName,
      maxMarks: safeMax,
      entries: finalizedEntries,
      hideGrade,
    });
    setFormError(null);
    setIsEditing(false);
    setSavedToast(true);
  };

  return (
    <SubPageShell
      title={batchTitleShort}
      subtitle={record.batchTitle}
      backTo="classes"
      backLabel="Back to Batches"
    >
      {/* Exam Type & Maximum Marks Card */}
      <View style={COMMON.cardLg}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardTitleCol}>
            <Text style={[TYPO.labelSm, styles.mutedText]}>Exam &amp; Marking Scheme</Text>
            <Text numberOfLines={1} style={[TYPO.headlineMd, styles.brandText]}>
              {activeExamTitle}
            </Text>
            <Text style={[TYPO.bodySm, styles.mutedText]}>
              {record.subjectLabel} • Max {effectiveMaxMarks} Marks
              {activeHideGrade ? ' • No Grade' : ''}
            </Text>
          </View>

          {isEditing ? (
            <View style={styles.editingPill}>
              <Text style={[TYPO.labelSm, styles.editingPillText]}>Editing</Text>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={handleEnterEditMode}
              style={({ pressed }) => [styles.editSmallBtn, pressed && { opacity: 0.85 }]}
            >
              <AppIcon name="edit" size={16} color={COLORS.brand} />
              <Text style={[TYPO.labelSm, styles.brandText]}>Edit</Text>
            </Pressable>
          )}
        </View>

        {!isEditing && record.isSaved ? (
          <View style={styles.savedBanner}>
            <View style={COMMON.rowCenter}>
              <AppIcon name="verified" size={16} color={COLORS.onSuccessContainer} />
              <Text style={[TYPO.labelSm, styles.savedBannerText]}>Saved Record</Text>
            </View>
            {record.savedAt ? (
              <Text style={[TYPO.monoSm, styles.savedBannerText]}>{record.savedAt}</Text>
            ) : null}
          </View>
        ) : null}

        {isEditing ? (
          <View style={styles.editControls}>
            <SelectModal
              label="Select Exam / Test Type"
              title="Select Exam / Test Type"
              value={examMode === 'custom' ? '__custom__' : presetExam}
              options={EXAM_SELECT_OPTIONS}
              onSelect={(val) => {
                setFormError(null);
                if (val === '__custom__') {
                  setExamMode('custom');
                  if (!customExamText.trim()) setCustomExamText('');
                } else {
                  setExamMode('preset');
                  setPresetExam(val);
                }
              }}
            />

            {examMode === 'custom' ? (
              <View style={styles.customExamWrap}>
                <Text style={[TYPO.labelSm, styles.brandText]}>Custom Exam Name</Text>
                <View style={styles.customInputRow}>
                  <TextInput
                    value={customExamText}
                    onChangeText={(text) => {
                      setCustomExamText(text);
                      setFormError(null);
                    }}
                    placeholder="Enter exam name (e.g. Pre-Board Exam 1)"
                    placeholderTextColor={COLORS.onSurfaceVariant}
                    style={[COMMON.input, styles.customExamInput]}
                  />
                  {customExamText ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Clear custom exam name"
                      onPress={() => setCustomExamText('')}
                      style={styles.clearBtn}
                    >
                      <AppIcon name="close" size={18} color={COLORS.onSurfaceVariant} />
                    </Pressable>
                  ) : null}
                </View>
              </View>
            ) : null}

            {/* Choose Maximum Mark */}
            <View style={styles.fieldGroup}>
              <Text style={[TYPO.labelSm, styles.onSurfaceText]}>Choose Maximum Mark</Text>
              <View style={styles.presetRow}>
                {MAX_MARK_PRESETS.map((preset) => {
                  const isActive = effectiveMaxMarks === preset;
                  return (
                    <Pressable
                      key={preset}
                      accessibilityRole="button"
                      onPress={() => handleApplyMaxMarks(preset)}
                      style={[
                        styles.presetBtn,
                        isActive ? styles.presetActive : styles.presetInactive,
                      ]}
                    >
                      <Text
                        style={[
                          TYPO.monoMd,
                          isActive ? styles.onBrandText : styles.onSurfaceText,
                        ]}
                      >
                        {preset}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.customMaxRow}>
                <Text style={[TYPO.labelSm, styles.mutedText]}>Custom Max Marks</Text>
                <TextInput
                  value={maxMarksText}
                  keyboardType="numeric"
                  onChangeText={(raw) => {
                    const cleaned = raw.replace(/[^\d]/g, '');
                    setMaxMarksText(cleaned);
                    setFormError(null);
                    const parsed = Number(cleaned);
                    if (cleaned && Number.isFinite(parsed) && parsed >= 1 && parsed <= 500) {
                      setDraftEntries((prev) =>
                        prev.map((entry) => {
                          const clamped = Math.max(0, Math.min(parsed, entry.marks));
                          return {
                            ...entry,
                            marks: clamped,
                            marksText: entry.marksText === '' ? '' : String(clamped),
                            grade: entry.customGrade
                              ? entry.grade
                              : computeAutoGrade(clamped, parsed),
                          };
                        }),
                      );
                    }
                  }}
                  onBlur={() => {
                    const parsed = Number(maxMarksText);
                    if (!maxMarksText.trim() || !Number.isFinite(parsed) || parsed < 1) {
                      handleApplyMaxMarks(record.maxMarks);
                    } else if (parsed > 500) {
                      handleApplyMaxMarks(500);
                    }
                  }}
                  style={styles.customMaxInput}
                />
              </View>
            </View>

            {/* Grade Display Option */}
            <View style={styles.fieldGroup}>
              <Text style={[TYPO.labelSm, styles.onSurfaceText]}>Grade Option</Text>
              <View style={styles.twoCol}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setHideGrade(false);
                    setFormError(null);
                  }}
                  style={[
                    styles.gradeOptBtn,
                    !hideGrade ? styles.presetActive : styles.presetInactive,
                  ]}
                >
                  <AppIcon
                    name="grade"
                    size={16}
                    color={!hideGrade ? COLORS.onBrand : COLORS.onSurface}
                  />
                  <Text style={[TYPO.labelSm, !hideGrade ? styles.onBrandText : styles.onSurfaceText]}>
                    With Grade
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setHideGrade(true);
                    setFormError(null);
                  }}
                  style={[
                    styles.gradeOptBtn,
                    hideGrade ? styles.presetActive : styles.presetInactive,
                  ]}
                >
                  <AppIcon
                    name="visibility_off"
                    size={16}
                    color={hideGrade ? COLORS.onBrand : COLORS.onSurface}
                  />
                  <Text style={[TYPO.labelSm, hideGrade ? styles.onBrandText : styles.onSurfaceText]}>
                    No Grade
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}
      </View>

      {/* Separate Box for Total Marks */}
      <View style={styles.totalHeroCard}>
        <View style={styles.totalLeft}>
          <Text style={[TYPO.labelSm, styles.totalLabel]}>Total Marks (Batch)</Text>
          <Text style={[TYPO.headlineLg, TYPO.tabular, styles.onBrandText]}>
            {totalObtained} / {totalPossible}
          </Text>
        </View>
        <View style={styles.maxMarkBox}>
          <Text style={[TYPO.labelSm, styles.totalLabel]}>Max Mark</Text>
          <Text style={[TYPO.monoMd, styles.onBrandText]}>{effectiveMaxMarks} Marks</Text>
        </View>
      </View>

      {/* Class Summary Stats */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={[TYPO.labelSm, styles.mutedText]}>Batch Avg</Text>
          <Text style={[TYPO.titleMd, TYPO.tabular, styles.brandText]}>
            {avgMarks} / {effectiveMaxMarks}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[TYPO.labelSm, styles.mutedText]}>Pass Rate</Text>
          <Text style={[TYPO.titleMd, TYPO.tabular, styles.successText]}>{passRate}%</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[TYPO.labelSm, styles.mutedText]}>Top Score</Text>
          <Text style={[TYPO.titleMd, TYPO.tabular, styles.brandText]}>
            {topScore} / {effectiveMaxMarks}
          </Text>
        </View>
      </View>

      {/* Student Marks & Grades List */}
      <View style={styles.section}>
        <View style={COMMON.rowBetween}>
          <Text style={[TYPO.titleLg, styles.brandText]}>
            Students ({activeEntries.length})
          </Text>
          <Text style={[TYPO.labelSm, styles.mutedText]}>
            {isEditing
              ? activeHideGrade
                ? 'Edit marks below'
                : 'Edit marks & grades below'
              : activeHideGrade
                ? 'Marks locked'
                : 'Marks & grades locked'}
          </Text>
        </View>

        {activeEntries.map((entry) => {
          const pct = Math.round((entry.marks / Math.max(1, effectiveMaxMarks)) * 100);
          const gColors = getGradeColors(entry.grade);

          return (
            <View key={entry.id} style={COMMON.cardLg}>
              <View style={COMMON.rowBetween}>
                <View style={styles.studentNameCol}>
                  <Text numberOfLines={1} style={[TYPO.titleMd, styles.onSurfaceText]}>
                    {entry.studentName}
                  </Text>
                  <Text style={[TYPO.monoSm, styles.mutedText]}>
                    {entry.rollNo} • {pct}%
                  </Text>
                </View>
                <View style={styles.scorePill}>
                  <Text style={[TYPO.labelSm, TYPO.tabular, styles.brandText]}>
                    {entry.marks} / {effectiveMaxMarks}
                  </Text>
                </View>
              </View>

              <View style={styles.boxesRow}>
                <View style={styles.scoreBox}>
                  <Text style={[TYPO.labelSm, styles.mutedText]}>Marks</Text>
                  {isEditing ? (
                    <TextInput
                      value={entry.marksText}
                      keyboardType="numeric"
                      onChangeText={(text) => handleDraftMarkChange(entry.id, text)}
                      onBlur={() => {
                        if (entry.marksText === '') {
                          handleDraftMarkChange(entry.id, '0');
                        }
                      }}
                      style={styles.marksInput}
                    />
                  ) : (
                    <Text style={[TYPO.headlineMd, TYPO.tabular, styles.brandText]}>
                      {entry.marks}
                    </Text>
                  )}
                </View>

                <View style={styles.scoreBox}>
                  <Text style={[TYPO.labelSm, styles.mutedText]}>Total Marks</Text>
                  <Text style={[TYPO.headlineMd, TYPO.tabular, styles.onSurfaceText]}>
                    {effectiveMaxMarks}
                  </Text>
                </View>

                {!activeHideGrade ? (
                  <View style={styles.scoreBox}>
                    <Text style={[TYPO.labelSm, styles.mutedText]}>Grade</Text>
                    {isEditing ? (
                      <SelectModal
                        title={`Grade for ${entry.studentName}`}
                        value={entry.grade}
                        options={GRADE_SELECT_OPTIONS}
                        onSelect={(val) =>
                          handleDraftGradeChange(entry.id, val as TestGrade)
                        }
                        compact
                        centerText
                      />
                    ) : (
                      <View style={[styles.gradePill, { backgroundColor: gColors.bg }]}>
                        <Text style={[TYPO.labelMd, { color: gColors.fg }]}>{entry.grade}</Text>
                      </View>
                    )}
                  </View>
                ) : null}
              </View>
            </View>
          );
        })}
      </View>

      {formError ? (
        <View accessibilityRole="alert" style={styles.errorBanner}>
          <AppIcon name="error" size={18} color={COLORS.onDangerContainer} />
          <Text style={[TYPO.bodySm, styles.errorBannerText]}>{formError}</Text>
        </View>
      ) : null}

      {isEditing ? (
        <View style={styles.saveGroup}>
          <Pressable
            accessibilityRole="button"
            onPress={handleSaveOnce}
            style={({ pressed }) => [COMMON.primaryBtn, pressed && { opacity: 0.9 }]}
          >
            <AppIcon name="save" size={20} color={COLORS.onBrand} />
            <Text style={[TYPO.labelLg, styles.onBrandText]}>Save Test Records</Text>
          </Pressable>

          {record.isSaved ? (
            <Pressable
              accessibilityRole="button"
              onPress={handleCancelEdit}
              style={({ pressed }) => [styles.cancelBtn, pressed && { opacity: 0.85 }]}
            >
              <Text style={[TYPO.labelMd, styles.brandText]}>Cancel Changes</Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={handleEnterEditMode}
          style={({ pressed }) => [COMMON.secondaryBtn, pressed && { opacity: 0.9 }]}
        >
          <AppIcon name="edit" size={20} color={COLORS.brand} />
          <Text style={[TYPO.labelLg, styles.brandText]}>Edit Test Record</Text>
        </Pressable>
      )}

      {savedToast && !isEditing ? (
        <View style={styles.toastBox}>
          <AppIcon name="check_circle" size={18} color={COLORS.onSuccessContainer} />
          <Text style={[TYPO.bodySm, styles.toastText]}>
            {record.examType} ({record.maxMarks} max marks) saved and locked. Tap Edit Test Record
            anytime to update.
          </Text>
        </View>
      ) : null}
    </SubPageShell>
  );
}

const styles = StyleSheet.create({
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitleCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  editingPill: {
    backgroundColor: COLORS.warningContainer,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  editingPillText: {
    color: COLORS.onWarningContainer,
  },
  editSmallBtn: {
    minHeight: 36,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  savedBanner: {
    backgroundColor: COLORS.successContainerSoft,
    borderWidth: 1,
    borderColor: COLORS.success,
    borderRadius: RADII.default,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  savedBannerText: {
    color: COLORS.onSuccessContainer,
  },
  editControls: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineVariant,
    gap: 12,
  },
  customExamWrap: {
    gap: 4,
  },
  customInputRow: {
    position: 'relative',
    justifyContent: 'center',
  },
  customExamInput: {
    paddingRight: 38,
  },
  clearBtn: {
    position: 'absolute',
    right: 8,
    padding: 4,
  },
  fieldGroup: {
    gap: 6,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 6,
  },
  presetBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: RADII.default,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetActive: {
    backgroundColor: COLORS.brand,
    borderColor: COLORS.brand,
  },
  presetInactive: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.brandBorder,
  },
  customMaxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: RADII.default,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  customMaxInput: {
    width: 96,
    textAlign: 'center',
    borderRadius: RADII.default,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    backgroundColor: COLORS.surfaceCard,
    paddingVertical: 6,
    fontFamily: FONTS.mono,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
    color: COLORS.brand,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  gradeOptBtn: {
    flex: 1,
    minHeight: 38,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.default,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  totalHeroCard: {
    backgroundColor: COLORS.brand,
    borderRadius: RADII.lg,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  totalLeft: {
    gap: 2,
  },
  totalLabel: {
    color: COLORS.onBrand,
    opacity: 0.9,
  },
  maxMarkBox: {
    backgroundColor: COLORS.onBrandContainerSoft,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'flex-end',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.md,
    padding: 12,
    gap: 2,
  },
  section: {
    gap: 10,
  },
  studentNameCol: {
    flex: 1,
    minWidth: 0,
  },
  scorePill: {
    backgroundColor: COLORS.brandContainer,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  boxesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  scoreBox: {
    flex: 1,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: RADII.md,
    padding: 10,
    alignItems: 'center',
    gap: 4,
  },
  marksInput: {
    width: '100%',
    textAlign: 'center',
    borderRadius: RADII.default,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    backgroundColor: COLORS.surfaceCard,
    paddingVertical: 5,
    fontFamily: FONTS.mono,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
    color: COLORS.brand,
  },
  gradePill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  errorBanner: {
    backgroundColor: COLORS.dangerContainer,
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: RADII.default,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorBannerText: {
    color: COLORS.onDangerContainer,
    flex: 1,
  },
  saveGroup: {
    gap: 8,
  },
  cancelBtn: {
    width: '100%',
    minHeight: 44,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: RADII.default,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toastBox: {
    backgroundColor: COLORS.successContainer,
    borderWidth: 1,
    borderColor: COLORS.success,
    borderRadius: RADII.default,
    paddingHorizontal: 12,
    paddingVertical: 10,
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
});
