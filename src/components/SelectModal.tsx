import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RADII, SHADOWS, TYPO } from '../theme/rnTheme';
import { AppIcon } from './AppIcon';

export interface SelectOption {
  label: string;
  value: string;
}

interface SelectModalProps {
  label?: string;
  title: string;
  value: string;
  options: SelectOption[];
  onSelect: (value: string) => void;
  compact?: boolean;
  centerText?: boolean;
}

export function SelectModal({
  label,
  title,
  value,
  options,
  onSelect,
  compact = false,
  centerText = false,
}: SelectModalProps) {
  const [open, setOpen] = useState(false);
  const selected = options.find((opt) => opt.value === value) ?? options[0];

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={[TYPO.labelSm, styles.label]}>{label}</Text> : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.trigger,
          compact && styles.triggerCompact,
          pressed && styles.triggerPressed,
        ]}
      >
        <Text
          numberOfLines={1}
          style={[
            compact ? TYPO.labelMd : TYPO.bodyMd,
            styles.triggerText,
            centerText && styles.centerText,
          ]}
        >
          {selected?.label ?? value}
        </Text>
        <AppIcon name="expand_more" size={18} color={COLORS.brand} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setOpen(false)} />
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={[TYPO.titleMd, styles.sheetTitle]}>{title}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Close ${title}`}
                onPress={() => setOpen(false)}
                style={styles.closeBtn}
              >
                <AppIcon name="close" size={20} color={COLORS.brand} />
              </Pressable>
            </View>

            <ScrollView style={styles.optionsList} contentContainerStyle={styles.optionsContent}>
              {options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <Pressable
                    key={opt.value}
                    accessibilityRole="button"
                    onPress={() => {
                      onSelect(opt.value);
                      setOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.optionRow,
                      isSelected && styles.optionRowSelected,
                      pressed && styles.optionRowPressed,
                    ]}
                  >
                    <Text
                      style={[
                        TYPO.bodyMd,
                        styles.optionText,
                        isSelected && styles.optionTextSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {isSelected ? (
                      <AppIcon name="check" size={18} color={COLORS.onBrand} />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: 4,
  },
  label: {
    color: COLORS.onSurface,
  },
  trigger: {
    width: '100%',
    minHeight: 42,
    borderRadius: RADII.default,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  triggerCompact: {
    minHeight: 36,
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: COLORS.surfaceCard,
  },
  triggerPressed: {
    backgroundColor: COLORS.brandContainer,
  },
  triggerText: {
    flex: 1,
    color: COLORS.onSurface,
    fontFamily: FONTS.body,
  },
  centerText: {
    textAlign: 'center',
    color: COLORS.brand,
    fontWeight: '600',
  },
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.backdrop,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  sheet: {
    width: '100%',
    maxWidth: 390,
    maxHeight: '72%',
    backgroundColor: COLORS.surfaceCard,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant,
    backgroundColor: COLORS.brandContainerSoft,
  },
  sheetTitle: {
    color: COLORS.brand,
    flex: 1,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: RADII.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsList: {
    maxHeight: 340,
  },
  optionsContent: {
    padding: 12,
    gap: 8,
  },
  optionRow: {
    minHeight: 44,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.default,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  optionRowSelected: {
    backgroundColor: COLORS.brand,
    borderColor: COLORS.brand,
  },
  optionRowPressed: {
    opacity: 0.9,
  },
  optionText: {
    flex: 1,
    color: COLORS.onSurface,
  },
  optionTextSelected: {
    color: COLORS.onBrand,
    fontWeight: '600',
  },
});
