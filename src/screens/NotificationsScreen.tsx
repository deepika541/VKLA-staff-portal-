import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { SubPageShell } from '../components/SubPageShell';
import { usePortal } from '../context/PortalContext';
import { COLORS, COMMON, RADII, TYPO } from '../theme/rnTheme';

type NotifFilter = 'all' | 'attendance' | 'payroll' | 'batches';

export function NotificationsScreen() {
  const { notifications, markNotificationRead, navigate } = usePortal();
  const [filter, setFilter] = useState<NotifFilter>('all');

  const visible = notifications.filter((item) => filter === 'all' || item.category === filter);

  const toneColors = (tone: 'success' | 'brand' | 'warning') => {
    if (tone === 'success') {
      return { bg: COLORS.successContainer, fg: COLORS.onSuccessContainer };
    }
    if (tone === 'warning') {
      return { bg: COLORS.warningContainer, fg: COLORS.onWarningContainer };
    }
    return { bg: COLORS.brandContainer, fg: COLORS.brand };
  };

  return (
    <SubPageShell title="Notifications" subtitle="VKLA Staff Alerts" backLabel="Back to Staff Home">
      {/* Category Filter */}
      <View accessibilityRole="tablist" style={styles.filterBar}>
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'attendance', label: 'Attendance' },
            { id: 'payroll', label: 'Payroll' },
            { id: 'batches', label: 'Batches' },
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

      {/* Notification Cards */}
      <View style={styles.list}>
        {visible.map((item) => {
          const tone = toneColors(item.tone);
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              onPress={() => {
                markNotificationRead(item.id);
                if (item.targetScreen) navigate(item.targetScreen);
              }}
              style={({ pressed }) => [
                COMMON.cardMd,
                styles.notifCard,
                item.read ? styles.notifRead : styles.notifUnread,
                pressed && { opacity: 0.9 },
              ]}
            >
              <View style={[styles.iconBox, { backgroundColor: tone.bg }]}>
                <AppIcon name={item.icon} size={20} color={tone.fg} />
              </View>
              <View style={styles.notifBody}>
                <View style={COMMON.rowBetween}>
                  <View style={styles.titleRow}>
                    <Text numberOfLines={1} style={[TYPO.labelLg, styles.titleText]}>
                      {item.title}
                    </Text>
                    {!item.read ? <View style={styles.unreadDot} /> : null}
                  </View>
                  <Text style={[TYPO.monoSm, styles.mutedText]}>{item.timeAgo}</Text>
                </View>
                <Text style={[TYPO.bodySm, styles.mutedText]}>{item.body}</Text>
              </View>
            </Pressable>
          );
        })}

        {visible.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={[TYPO.bodyMd, styles.mutedText]}>No notifications in this category.</Text>
          </View>
        ) : null}
      </View>
    </SubPageShell>
  );
}

const styles = StyleSheet.create({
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
  list: {
    gap: 10,
  },
  notifCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  notifRead: {
    borderColor: COLORS.brandBorder,
  },
  notifUnread: {
    borderColor: COLORS.brand,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: RADII.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBody: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    minWidth: 0,
  },
  titleText: {
    color: COLORS.onSurface,
    flexShrink: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.brand,
  },
  mutedText: {
    color: COLORS.onSurfaceVariant,
  },
  emptyCard: {
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.md,
    padding: 24,
    alignItems: 'center',
  },
});
