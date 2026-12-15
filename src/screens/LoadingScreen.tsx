import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { BrandLogo } from '../components/BrandLogo';
import { usePortal } from '../context/PortalContext';
import { COLORS, RADII, SHADOWS, TYPO } from '../theme/rnTheme';

export function LoadingScreen() {
  const { navigate } = usePortal();
  const { width } = useWindowDimensions();
  const barTranslate = useRef(new Animated.Value(-100)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('login');
    }, 1100);
    return () => clearTimeout(timer);
  }, [navigate]);

  useEffect(() => {
    const anim = Animated.loop(
      Animated.timing(barTranslate, {
        toValue: 260,
        duration: 1500,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    anim.start();
    return () => anim.stop();
  }, [barTranslate]);

  const isWideViewport = width > 430;

  return (
    <SafeAreaView style={styles.outerViewport}>
      <View style={[styles.frame, isWideViewport && styles.frameShadow]}>
        {/* Top Portal Tag */}
        <View style={styles.topSpacer}>
          <View style={styles.tagPill}>
            <Text style={[TYPO.labelSm, styles.tagText]}>VKLA Staff Portal</Text>
          </View>
        </View>

        {/* Center Academy Logo & Name */}
        <View style={styles.centerBlock}>
          <View style={styles.logoCard}>
            <BrandLogo size={88} style={styles.logoInner} />
          </View>

          <View style={styles.titleBlock}>
            <Text style={[TYPO.displayLg, styles.academyTitle]}>
              Victory Kalaimagal Academy
            </Text>
            <Text style={[TYPO.bodyMd, styles.academySub]}>
              Tuition &amp; Coaching Centre • Medavakkam, Chennai
            </Text>
          </View>
        </View>

        {/* Bottom Loading Progress & Footer */}
        <View style={styles.footer}>
          <View style={styles.progressTrack}>
            <Animated.View
              style={[
                styles.progressBar,
                { transform: [{ translateX: barTranslate }] },
              ]}
            />
          </View>
          <Text style={[TYPO.labelMd, styles.loadingLabel]}>Loading Staff Portal…</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigate('login')}
            style={({ pressed }) => [pressed && { opacity: 0.7 }]}
          >
            <Text style={[TYPO.labelSm, styles.continueText]}>Continue</Text>
          </Pressable>
        </View>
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
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
    backgroundColor: COLORS.surfaceCard,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  frameShadow: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(199, 212, 250, 0.75)',
    ...SHADOWS.md,
  },
  topSpacer: {
    paddingTop: 12,
  },
  tagPill: {
    backgroundColor: COLORS.brandContainer,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  tagText: {
    color: COLORS.brand,
  },
  centerBlock: {
    alignItems: 'center',
    gap: 20,
  },
  logoCard: {
    width: 112,
    height: 112,
    borderRadius: RADII.xl,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 2,
    borderColor: COLORS.brand,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  logoInner: {
    borderWidth: 0,
    padding: 0,
  },
  titleBlock: {
    alignItems: 'center',
    gap: 6,
    maxWidth: 300,
  },
  academyTitle: {
    color: COLORS.brand,
    textAlign: 'center',
  },
  academySub: {
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  },
  footer: {
    width: '100%',
    maxWidth: 300,
    alignItems: 'center',
    gap: 12,
    paddingBottom: 8,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.brandContainer,
    overflow: 'hidden',
  },
  progressBar: {
    width: '40%',
    height: '100%',
    borderRadius: RADII.pill,
    backgroundColor: COLORS.brand,
  },
  loadingLabel: {
    color: COLORS.brand,
  },
  continueText: {
    color: COLORS.onSurfaceVariant,
    textDecorationLine: 'underline',
  },
});
