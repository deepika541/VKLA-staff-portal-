import React from 'react';
import {
  Image,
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
import type { ScreenRoute } from '../types/portal';
import { AppIcon } from './AppIcon';
import { BrandLogo } from './BrandLogo';

interface SubPageHeaderProps {
  title: string;
  subtitle: string;
  backLabel?: string;
  backTo?: ScreenRoute;
  children: React.ReactNode;
}

export function SubPageShell({
  title,
  subtitle,
  backLabel = 'Back',
  backTo,
  children,
}: SubPageHeaderProps) {
  const { goBack, navigate, profile } = usePortal();
  const { width } = useWindowDimensions();
  const avatarPhoto =
    profile.photoDataUrl || (profile.faceEnrolled ? profile.registeredFaceDataUrl : null);

  const handleBack = () => {
    if (backTo) {
      navigate(backTo);
    } else {
      goBack('home');
    }
  };

  const isWideViewport = width > 430;

  return (
    <SafeAreaView style={styles.outerViewport}>
      <View style={[styles.mobileFrame, isWideViewport && styles.mobileFrameShadow]}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={backLabel}
              onPress={handleBack}
              style={({ pressed }) => [styles.backBtn, pressed && styles.btnPressed]}
            >
              <AppIcon name="arrow_back" size={20} color={COLORS.brand} />
            </Pressable>
            <View style={styles.titleStack}>
              <Text numberOfLines={1} style={[TYPO.titleMd, styles.headerTitle]}>
                {title}
              </Text>
              <Text numberOfLines={1} style={[TYPO.labelSm, styles.headerSubtitle]}>
                {subtitle}
              </Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go to Staff Home"
              onPress={() => navigate('home')}
              style={({ pressed }) => [styles.logoBtn, pressed && styles.avatarPressed]}
            >
              <BrandLogo size={32} />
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

        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </View>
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
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPressed: {
    backgroundColor: COLORS.brandContainerSoft,
    transform: [{ scale: 0.97 }],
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
  logoBtn: {
    width: 36,
    height: 36,
    borderRadius: RADII.default,
    alignItems: 'center',
    justifyContent: 'center',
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
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },
});
