import { useEffect, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { BrandLogo } from '../components/BrandLogo';
import { usePortal } from '../context/PortalContext';
import { useRealTimeClock } from '../hooks/useRealTimeClock';
import { COLORS, COMMON, RADII, SHADOWS, TYPO } from '../theme/rnTheme';

type AlertState = {
  type: 'error' | 'success' | 'info';
  message: string;
} | null;

const VALID_STAFF_IDS = new Set(['ananya.rao@vkla.in', 'vkla-1042', 'fac-1042']);
const VALID_PASSWORD = 'vkla2026';
const MAX_ATTEMPTS = 3;
const LOCK_DURATION_MS = 30_000;

export function LoginScreen() {
  const { signIn, navigate } = usePortal();
  const { width } = useWindowDimensions();
  const now = useRealTimeClock(1000);

  const [staffId, setStaffId] = useState('ananya.rao@vkla.in');
  const [password, setPassword] = useState('vkla2026');
  const [showPassword, setShowPassword] = useState(false);
  const [staffIdError, setStaffIdError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_ATTEMPTS);
  const [lockUntil, setLockUntil] = useState<number | null>(null);
  const [alert, setAlert] = useState<AlertState>(null);

  const lockSecondsLeft = lockUntil
    ? Math.max(0, Math.ceil((lockUntil - now.getTime()) / 1000))
    : 0;
  const isLocked = lockUntil !== null && lockSecondsLeft > 0;

  useEffect(() => {
    if (lockUntil !== null && lockSecondsLeft === 0) {
      setLockUntil(null);
      setAttemptsLeft(MAX_ATTEMPTS);
      setAlert(null);
    }
  }, [lockUntil, lockSecondsLeft]);

  const handleSignIn = () => {
    if (isLocked) {
      setAlert({
        type: 'error',
        message: `Too many invalid login attempts. Try again in ${lockSecondsLeft}s.`,
      });
      return;
    }

    const idTrimmed = staffId.trim();
    const pwTrimmed = password.trim();
    let hasMissing = false;

    if (!idTrimmed) {
      setStaffIdError('Enter your VKLA Staff ID or @vkla.in email.');
      hasMissing = true;
    }
    if (!pwTrimmed) {
      setPasswordError('Enter your password.');
      hasMissing = true;
    }
    if (hasMissing) {
      setAlert({ type: 'error', message: 'Please enter both Staff ID/Email and password.' });
      return;
    }

    const idValid = VALID_STAFF_IDS.has(idTrimmed.toLowerCase());
    const passwordValid = password === VALID_PASSWORD;

    if (!idValid || !passwordValid) {
      const nextAttempts = attemptsLeft - 1;
      setStaffIdError(!idValid ? 'Unrecognized Staff ID or email address.' : null);
      setPasswordError(!passwordValid ? 'Incorrect password.' : null);

      if (nextAttempts <= 0) {
        const until = Date.now() + LOCK_DURATION_MS;
        setAttemptsLeft(0);
        setLockUntil(until);
        setAlert({
          type: 'error',
          message: 'Invalid login. Maximum attempts exceeded — sign-in locked for 30s.',
        });
      } else {
        setAttemptsLeft(nextAttempts);
        setAlert({
          type: 'error',
          message: `Invalid login: wrong email/Staff ID or password. ${nextAttempts} ${
            nextAttempts === 1 ? 'attempt' : 'attempts'
          } remaining.`,
        });
      }
      return;
    }

    setStaffIdError(null);
    setPasswordError(null);
    setAttemptsLeft(MAX_ATTEMPTS);
    setAlert({ type: 'success', message: 'Signed in as Dr. Ananya Rao (VKLA-1042).' });
    setTimeout(() => {
      signIn();
    }, 350);
  };

  const triggerBiometric = () => {
    if (isLocked) return;
    setStaffIdError(null);
    setPasswordError(null);
    setAlert({
      type: 'success',
      message: 'Device biometric verified. Signing in to VKLA Staff Portal...',
    });
    setTimeout(() => {
      signIn();
    }, 450);
  };

  const triggerSSO = () => {
    if (isLocked) return;
    setStaffIdError(null);
    setPasswordError(null);
    setAlert({ type: 'info', message: 'Connecting to VKLA Workspace SSO (vkla.in)...' });
    setTimeout(() => {
      signIn();
    }, 550);
  };

  const showForgotNote = () => {
    setAlert({
      type: 'info',
      message: 'Password reset links are issued by VKLA Admin (Medavakkam).',
    });
  };

  const alertBoxStyle =
    alert?.type === 'error'
      ? styles.alertError
      : alert?.type === 'success'
        ? styles.alertSuccess
        : styles.alertInfo;
  const alertTextColor =
    alert?.type === 'error'
      ? COLORS.onDangerContainer
      : alert?.type === 'success'
        ? COLORS.onSuccessContainer
        : COLORS.onInfoContainer;
  const alertIcon =
    alert?.type === 'error' ? 'error' : alert?.type === 'success' ? 'check_circle' : 'info';

  const isWideViewport = width > 430;

  return (
    <SafeAreaView style={styles.outerViewport}>
      <ScrollView
        style={[styles.mobileFrame, isWideViewport && styles.mobileFrameShadow]}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Branding Header */}
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Replay Loading Screen"
            onPress={() => navigate('loading')}
            style={({ pressed }) => [styles.logoBtn, pressed && { opacity: 0.85 }]}
          >
            <BrandLogo size={64} style={styles.logoInner} />
          </Pressable>
          <View style={styles.headerText}>
            <Text style={[TYPO.headlineMd, styles.academyTitle]}>
              Victory Kalaimagal Academy
            </Text>
            <Text style={[TYPO.bodySm, styles.academySub]}>
              Staff Portal • Medavakkam, Chennai
            </Text>
          </View>
        </View>

        {/* Login Card */}
        <View style={COMMON.cardLg}>
          <View style={styles.cardHeader}>
            <Text style={[TYPO.titleLg, styles.cardTitle]}>Staff Sign In</Text>
            <Text style={[TYPO.bodySm, styles.cardSubtitle]}>
              Use your VKLA Staff ID, Biometric, or Campus SSO.
            </Text>
          </View>

          {alert ? (
            <View accessibilityRole="alert" style={[styles.alertBox, alertBoxStyle]}>
              <AppIcon name={alertIcon} size={18} color={alertTextColor} />
              <Text style={[TYPO.bodySm, styles.alertText, { color: alertTextColor }]}>
                {alert.message}
              </Text>
            </View>
          ) : null}

          <View style={styles.formGap}>
            {/* Staff ID */}
            <View style={styles.fieldGroup}>
              <Text style={[TYPO.labelMd, styles.fieldLabel]}>Staff ID or VKLA Email</Text>
              <TextInput
                value={staffId}
                onChangeText={(text) => {
                  setStaffId(text);
                  setStaffIdError(null);
                }}
                placeholder="e.g. VKLA-1042 or name@vkla.in"
                placeholderTextColor={COLORS.onSurfaceVariant}
                autoCapitalize="none"
                autoCorrect={false}
                style={[COMMON.input, staffIdError ? styles.inputError : null]}
              />
              {staffIdError ? (
                <Text style={[TYPO.bodySm, styles.errorMsg]}>{staffIdError}</Text>
              ) : null}
            </View>

            {/* Password */}
            <View style={styles.fieldGroup}>
              <View style={COMMON.rowBetween}>
                <Text style={[TYPO.labelMd, styles.fieldLabel]}>Password</Text>
                <Pressable accessibilityRole="button" onPress={showForgotNote}>
                  <Text style={[TYPO.labelSm, styles.forgotLink]}>Forgot password?</Text>
                </Pressable>
              </View>

              <View style={styles.passwordRow}>
                <TextInput
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    setPasswordError(null);
                  }}
                  placeholder="Enter password"
                  placeholderTextColor={COLORS.onSurfaceVariant}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  onSubmitEditing={handleSignIn}
                  style={[
                    COMMON.input,
                    styles.passwordInput,
                    passwordError ? styles.inputError : null,
                  ]}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Toggle password visibility"
                  onPress={() => setShowPassword((v) => !v)}
                  style={styles.eyeBtn}
                >
                  <AppIcon
                    name={showPassword ? 'visibility_off' : 'visibility'}
                    size={20}
                    color={COLORS.brand}
                  />
                </Pressable>
              </View>
              {passwordError ? (
                <Text style={[TYPO.bodySm, styles.errorMsg]}>{passwordError}</Text>
              ) : null}
            </View>

            <Pressable
              accessibilityRole="button"
              disabled={isLocked}
              onPress={handleSignIn}
              style={({ pressed }) => [
                COMMON.primaryBtn,
                styles.signInBtn,
                isLocked && styles.disabledBtn,
                pressed && !isLocked && { opacity: 0.9 },
              ]}
            >
              <Text style={[TYPO.labelLg, styles.signInBtnText]}>
                {isLocked ? `Locked (${lockSecondsLeft}s)` : 'Sign In'}
              </Text>
            </Pressable>
          </View>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={[TYPO.labelSm, styles.dividerLabel]}>OR QUICK ACCESS</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Biometric & Campus SSO */}
          <View style={styles.quickGrid}>
            <Pressable
              accessibilityRole="button"
              disabled={isLocked}
              onPress={triggerBiometric}
              style={({ pressed }) => [
                styles.quickBtn,
                isLocked && styles.disabledBtn,
                pressed && !isLocked && { backgroundColor: COLORS.brandBorder },
              ]}
            >
              <AppIcon name="fingerprint" size={20} color={COLORS.brand} />
              <Text style={[TYPO.labelMd, styles.quickBtnText]}>Biometric</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              disabled={isLocked}
              onPress={triggerSSO}
              style={({ pressed }) => [
                styles.quickBtn,
                isLocked && styles.disabledBtn,
                pressed && !isLocked && { backgroundColor: COLORS.brandBorder },
              ]}
            >
              <AppIcon name="verified_user" size={20} color={COLORS.brand} />
              <Text style={[TYPO.labelMd, styles.quickBtnText]}>Campus SSO</Text>
            </Pressable>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[TYPO.bodySm, styles.footerNote]}>
            Need access? Contact Medavakkam Admin Office
          </Text>
          <Text style={[TYPO.labelSm, styles.footerCopy]}>
            © Copyrighted by VKLA Academy | All Rights Reserved.
          </Text>
        </View>
      </ScrollView>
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
  },
  mobileFrameShadow: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(199, 212, 250, 0.75)',
    ...SHADOWS.md,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 24,
    gap: 20,
  },
  header: {
    alignItems: 'center',
    gap: 12,
    paddingTop: 8,
  },
  logoBtn: {
    width: 80,
    height: 80,
    borderRadius: RADII.xl,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 2,
    borderColor: COLORS.brand,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  logoInner: {
    borderWidth: 0,
    padding: 0,
  },
  headerText: {
    alignItems: 'center',
    gap: 2,
  },
  academyTitle: {
    color: COLORS.brand,
    textAlign: 'center',
  },
  academySub: {
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  },
  cardHeader: {
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant,
    gap: 2,
  },
  cardTitle: {
    color: COLORS.brand,
  },
  cardSubtitle: {
    color: COLORS.onSurfaceVariant,
  },
  alertBox: {
    borderRadius: RADII.default,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  alertError: {
    backgroundColor: COLORS.dangerContainer,
    borderColor: COLORS.danger,
  },
  alertSuccess: {
    backgroundColor: COLORS.successContainer,
    borderColor: COLORS.success,
  },
  alertInfo: {
    backgroundColor: COLORS.infoContainer,
    borderColor: COLORS.info,
  },
  alertText: {
    flex: 1,
  },
  formGap: {
    gap: 14,
  },
  fieldGroup: {
    gap: 4,
  },
  fieldLabel: {
    color: COLORS.onSurface,
  },
  forgotLink: {
    color: COLORS.brand,
    textDecorationLine: 'underline',
  },
  inputError: {
    borderColor: COLORS.danger,
  },
  errorMsg: {
    color: COLORS.danger,
  },
  passwordRow: {
    position: 'relative',
    justifyContent: 'center',
  },
  passwordInput: {
    paddingRight: 44,
  },
  eyeBtn: {
    position: 'absolute',
    right: 8,
    width: 32,
    height: 32,
    borderRadius: RADII.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInBtn: {
    minHeight: 44,
    paddingVertical: 10,
  },
  signInBtnText: {
    color: COLORS.onBrand,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.outlineVariant,
  },
  dividerLabel: {
    color: COLORS.onSurfaceVariant,
  },
  quickGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  quickBtn: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  quickBtnText: {
    color: COLORS.brand,
  },
  footer: {
    alignItems: 'center',
    gap: 4,
    paddingBottom: 8,
  },
  footerNote: {
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  },
  footerCopy: {
    color: COLORS.brand,
    textAlign: 'center',
  },
});
