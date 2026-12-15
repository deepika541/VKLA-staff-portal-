import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { usePortal } from '../context/PortalContext';
import { COLORS, FONTS, RADII, SHADOWS, TYPO } from '../theme/rnTheme';
import type { PrimaryTab } from '../types/portal';
import { AppIcon } from './AppIcon';
import { BrandLogo } from './BrandLogo';

interface AppShellProps {
  title: string;
  activeTab: PrimaryTab;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: PrimaryTab; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'attendance', label: 'Attendance', icon: 'fact_check' },
  { id: 'students', label: 'Students', icon: 'groups' },
  { id: 'classes', label: 'Classes', icon: 'menu_book' },
  { id: 'salary', label: 'Salary', icon: 'payments' },
];

export function AppShell({ title, activeTab, children }: AppShellProps) {
  const { drawerOpen, setDrawerOpen, navigate, profile, unreadCount, signOut } = usePortal();
  const { width } = useWindowDimensions();
  const slideAnim = useRef(new Animated.Value(drawerOpen ? 0 : -320)).current;

  const avatarPhoto =
    profile.photoDataUrl || (profile.faceEnrolled ? profile.registeredFaceDataUrl : null);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: drawerOpen ? 0 : -320,
      duration: 240,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [drawerOpen, slideAnim]);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setDrawerOpen]);

  const isWideViewport = width > 430;

  return (
    <SafeAreaView style={styles.outerViewport}>
      <View style={[styles.mobileFrame, isWideViewport && styles.mobileFrameShadow]}>
        {/* Sticky Mobile Top App Bar */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open navigation menu"
              accessibilityState={{ expanded: drawerOpen }}
              onPress={() => setDrawerOpen(true)}
              style={({ pressed }) => [styles.menuBtn, pressed && styles.btnPressed]}
            >
              <Text style={styles.menuGlyph}>☰</Text>
            </Pressable>

            <View style={styles.brandRow}>
              <BrandLogo size={32} />
              <View style={styles.titleStack}>
                <Text numberOfLines={1} style={[TYPO.titleMd, styles.headerTitle]}>
                  {title}
                </Text>
                <Text numberOfLines={1} style={[TYPO.labelSm, styles.headerSubtitle]}>
                  VKLA Staff Portal
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.headerRight}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open notifications"
              onPress={() => navigate('notifications')}
              style={({ pressed }) => [styles.notifBtn, pressed && styles.btnPressed]}
            >
              <AppIcon name="notifications" size={20} color={COLORS.brand} />
              {unreadCount > 0 ? <View style={styles.unreadDot} /> : null}
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open staff profile"
              onPress={() => navigate('profile')}
              style={({ pressed }) => [styles.avatarBtn, pressed && styles.avatarPressed]}
            >
              {avatarPhoto ? (
                <Image
                  source={{ uri: avatarPhoto }}
                  alt={profile.name}
                  resizeMode="cover"
                  style={styles.avatarImg}
                />
              ) : (
                <Text style={[TYPO.labelMd, styles.avatarInitials]}>{profile.initials}</Text>
              )}
            </Pressable>
          </View>
        </View>

        {/* Scrollable Mobile Content */}
        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>

        {/* Fixed Mobile Bottom Tab Navigation */}
        <View style={styles.bottomBar}>
          {NAV_ITEMS.map((item) => {
            const active = item.id === activeTab;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => navigate(item.id)}
                style={({ pressed }) => [styles.tabItem, pressed && styles.tabPressed]}
              >
                <AppIcon
                  name={item.icon}
                  size={22}
                  filled={active}
                  color={active ? COLORS.brand : COLORS.onSurfaceVariant}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.tabLabel,
                    active ? styles.tabLabelActive : styles.tabLabelInactive,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Slide-Out Drawer Modal Scoped to Mobile Frame */}
      <Modal
        visible={drawerOpen}
        transparent
        animationType="none"
        onRequestClose={() => setDrawerOpen(false)}
      >
        <View style={styles.modalOuter}>
          <View style={styles.modalFrame}>
            <Pressable
              style={styles.drawerBackdrop}
              onPress={() => setDrawerOpen(false)}
              accessibilityLabel="Close navigation menu"
            />

            <Animated.View
              style={[
                styles.drawerPanel,
                { transform: [{ translateX: slideAnim }] },
              ]}
            >
              <ScrollView style={styles.drawerTopScroll} showsVerticalScrollIndicator={false}>
                <View style={styles.drawerHeader}>
                  <View style={styles.drawerBrandRow}>
                    <BrandLogo size={40} />
                    <View style={styles.titleStack}>
                      <Text numberOfLines={1} style={[TYPO.titleMd, styles.headerTitle]}>
                        VKLA Academy
                      </Text>
                      <Text numberOfLines={1} style={[TYPO.labelSm, styles.headerSubtitle]}>
                        Staff Portal
                      </Text>
                    </View>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close navigation menu"
                    onPress={() => setDrawerOpen(false)}
                    style={({ pressed }) => [styles.drawerCloseBtn, pressed && styles.btnPressed]}
                  >
                    <AppIcon name="close" size={20} color={COLORS.brand} />
                  </Pressable>
                </View>

                <View style={styles.drawerNavList}>
                  {NAV_ITEMS.map((item) => {
                    const active = item.id === activeTab;
                    return (
                      <Pressable
                        key={item.id}
                        accessibilityRole="button"
                        onPress={() => navigate(item.id)}
                        style={({ pressed }) => [
                          styles.drawerItem,
                          active && styles.drawerItemActive,
                          pressed && !active && styles.drawerItemPressed,
                        ]}
                      >
                        <AppIcon
                          name={item.icon}
                          size={20}
                          filled={active}
                          color={active ? COLORS.onBrand : COLORS.onSurface}
                        />
                        <Text
                          style={[
                            TYPO.labelLg,
                            active ? styles.drawerItemTextActive : styles.drawerItemText,
                          ]}
                        >
                          {item.label}
                        </Text>
                      </Pressable>
                    );
                  })}

                  <View style={styles.drawerDivider} />

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => navigate('regularization')}
                    style={({ pressed }) => [
                      styles.drawerItem,
                      pressed && styles.drawerItemPressed,
                    ]}
                  >
                    <AppIcon name="edit_calendar" size={20} color={COLORS.onSurface} />
                    <Text style={[TYPO.labelMd, styles.drawerItemText]}>Regularization</Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => navigate('face-registration')}
                    style={({ pressed }) => [
                      styles.drawerItem,
                      pressed && styles.drawerItemPressed,
                    ]}
                  >
                    <AppIcon name="face" size={20} color={COLORS.onSurface} />
                    <Text style={[TYPO.labelMd, styles.drawerItemText]}>Face Enrollment</Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => navigate('camera-settings')}
                    style={({ pressed }) => [
                      styles.drawerItem,
                      pressed && styles.drawerItemPressed,
                    ]}
                  >
                    <AppIcon name="photo_camera" size={20} color={COLORS.onSurface} />
                    <Text style={[TYPO.labelMd, styles.drawerItemText]}>Camera Settings</Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => navigate('permissions')}
                    style={({ pressed }) => [
                      styles.drawerItem,
                      pressed && styles.drawerItemPressed,
                    ]}
                  >
                    <AppIcon name="my_location" size={20} color={COLORS.onSurface} />
                    <Text style={[TYPO.labelMd, styles.drawerItemText]}>Device Permissions</Text>
                  </Pressable>
                </View>
              </ScrollView>

              <View style={styles.drawerFooter}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => navigate('profile')}
                  style={({ pressed }) => [
                    styles.drawerProfileBtn,
                    pressed && styles.drawerItemPressed,
                  ]}
                >
                  {avatarPhoto ? (
                    <Image
                      source={{ uri: avatarPhoto }}
                      alt={profile.name}
                      resizeMode="cover"
                      style={styles.drawerAvatarImg}
                    />
                  ) : (
                    <View style={styles.drawerAvatarFallback}>
                      <Text style={[TYPO.labelMd, styles.avatarInitials]}>{profile.initials}</Text>
                    </View>
                  )}
                  <View style={styles.drawerProfileMeta}>
                    <Text numberOfLines={1} style={[TYPO.labelMd, styles.drawerProfileName]}>
                      {profile.name}
                    </Text>
                    <Text numberOfLines={1} style={[TYPO.bodySm, styles.drawerProfileRole]}>
                      Associate Professor • {profile.facultyCode}
                    </Text>
                  </View>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  onPress={signOut}
                  style={({ pressed }) => [styles.signOutBtn, pressed && { opacity: 0.85 }]}
                >
                  <AppIcon name="logout" size={16} color={COLORS.onDangerContainer} />
                  <Text style={[TYPO.labelSm, styles.signOutText]}>Sign Out</Text>
                </Pressable>
              </View>
            </Animated.View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  outerViewport: {
    flex: 1,
    width: '100%',
    backgroundColor: COLORS.outerCanvas,
    alignItems: 'center',
  },
  mobileFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
  },
  mobileFrameShadow: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(199, 212, 250, 0.75)',
    ...SHADOWS.md,
  },
  header: {
    backgroundColor: COLORS.surfaceCardGlass,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.brandBorder,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  menuBtn: {
    width: 44,
    height: 44,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuGlyph: {
    fontSize: 20,
    lineHeight: 22,
    fontWeight: '700',
    color: COLORS.brand,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  titleStack: {
    flex: 1,
    minWidth: 0,
  },
  headerTitle: {
    color: COLORS.brand,
  },
  headerSubtitle: {
    color: COLORS.onSurfaceVariant,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadDot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 8,
    height: 8,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.danger,
    borderWidth: 1.5,
    borderColor: COLORS.surfaceCard,
  },
  avatarBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.brand,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarPressed: {
    transform: [{ scale: 0.96 }],
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  avatarInitials: {
    color: COLORS.onBrand,
    fontFamily: FONTS.title,
  },
  btnPressed: {
    backgroundColor: COLORS.brandContainerSoft,
    transform: [{ scale: 0.97 }],
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
    gap: 16,
  },
  bottomBar: {
    height: 64,
    backgroundColor: COLORS.surfaceCardGlass,
    borderTopWidth: 1,
    borderTopColor: COLORS.brandBorder,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  tabItem: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: RADII.default,
  },
  tabPressed: {
    transform: [{ scale: 0.95 }],
  },
  tabLabel: {
    fontFamily: FONTS.label,
    fontSize: 10,
    lineHeight: 13,
    letterSpacing: -0.1,
  },
  tabLabelActive: {
    fontWeight: '700',
    color: COLORS.brand,
  },
  tabLabelInactive: {
    fontWeight: '500',
    color: COLORS.onSurfaceVariant,
  },
  modalOuter: {
    flex: 1,
    alignItems: 'center',
  },
  modalFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
    overflow: 'hidden',
  },
  drawerBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.backdrop,
  },
  drawerPanel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 288,
    maxWidth: '82%',
    backgroundColor: COLORS.surfaceCard,
    borderRightWidth: 1,
    borderRightColor: COLORS.brandBorder,
    justifyContent: 'space-between',
    ...SHADOWS.md,
  },
  drawerTopScroll: {
    flex: 1,
  },
  drawerHeader: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.brandBorder,
    backgroundColor: COLORS.brandContainerSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  drawerBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  drawerCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerNavList: {
    padding: 12,
    gap: 6,
  },
  drawerItem: {
    width: '100%',
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.default,
  },
  drawerItemActive: {
    backgroundColor: COLORS.brand,
  },
  drawerItemPressed: {
    backgroundColor: COLORS.brandContainer,
  },
  drawerItemText: {
    color: COLORS.onSurface,
  },
  drawerItemTextActive: {
    color: COLORS.onBrand,
  },
  drawerDivider: {
    height: 1,
    backgroundColor: COLORS.outlineVariant,
    marginVertical: 6,
  },
  drawerFooter: {
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineVariant,
    backgroundColor: COLORS.surfaceLow,
  },
  drawerProfileBtn: {
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  drawerAvatarImg: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.brand,
  },
  drawerAvatarFallback: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  drawerProfileMeta: {
    flex: 1,
    minWidth: 0,
  },
  drawerProfileName: {
    color: COLORS.onSurface,
  },
  drawerProfileRole: {
    color: COLORS.onSurfaceVariant,
  },
  signOutBtn: {
    marginHorizontal: 12,
    marginBottom: 12,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: RADII.default,
    backgroundColor: COLORS.dangerContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  signOutText: {
    color: COLORS.onDangerContainer,
  },
});
