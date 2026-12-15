import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { SubPageShell } from '../components/SubPageShell';
import { usePortal } from '../context/PortalContext';
import { COLORS, COMMON, RADII, TYPO } from '../theme/rnTheme';
import {
  acquireSharedCameraStream,
  stopSharedCameraStream,
  subscribeBrowserCameraPermission,
} from '../utils/camera';

export function PermissionsScreen() {
  const { permissions, setPermission, navigate, cameraSettings } = usePortal();
  const [settingsNote, setSettingsNote] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [requestingCamera, setRequestingCamera] = useState(false);
  const [browserCamState, setBrowserCamState] = useState<
    'granted' | 'denied' | 'prompt' | 'unknown'
  >('unknown');

  useEffect(() => {
    return subscribeBrowserCameraPermission((state) => {
      setBrowserCamState(state);
      if (state === 'granted') {
        setCameraError(null);
      }
    });
  }, []);

  const handleToggleCamera = async () => {
    if (permissions.camera) {
      stopSharedCameraStream();
      setPermission('camera', false);
      setCameraError(null);
      return;
    }
    setRequestingCamera(true);
    setCameraError(null);
    const result = await acquireSharedCameraStream({
      facingMode: cameraSettings.facingMode,
      deviceId: cameraSettings.deviceId,
    });
    setRequestingCamera(false);
    if (result.errorType === 'denied') {
      setCameraError(result.errorMessage);
      setPermission('camera', false);
      return;
    }
    setPermission('camera', true);
  };

  return (
    <SubPageShell title="Device Permissions" subtitle="Camera & Location Access" backLabel="Back">
      <View style={COMMON.cardLg}>
        <Text style={[TYPO.headlineMd, styles.brandText]}>Required for Check-In</Text>
        <Text style={[TYPO.bodySm, styles.mutedText]}>
          VKLA Staff Portal uses Camera for face verification and Precise Location to confirm you
          are inside the Medavakkam campus geofence.
        </Text>
      </View>

      {/* Camera Permission Card */}
      <View style={COMMON.cardLg}>
        <View style={styles.cardTopRow}>
          <View style={styles.cardTopLeft}>
            <View style={styles.iconBox}>
              <AppIcon name="photo_camera" size={22} color={COLORS.brand} />
            </View>
            <View style={styles.titleCol}>
              <Text style={[TYPO.titleMd, styles.onSurfaceText]}>Camera Access</Text>
              <Text style={[TYPO.bodySm, styles.mutedText]}>
                Browser site: {browserCamState === 'unknown' ? 'Ready' : browserCamState}
              </Text>
            </View>
          </View>
          <View
            style={[
              COMMON.badge,
              browserCamState === 'denied'
                ? styles.badgeDanger
                : permissions.camera
                  ? styles.badgeSuccess
                  : styles.badgeWarning,
            ]}
          >
            <Text
              style={[
                TYPO.labelSm,
                browserCamState === 'denied'
                  ? styles.dangerText
                  : permissions.camera
                    ? styles.successText
                    : styles.warningText,
              ]}
            >
              {browserCamState === 'denied'
                ? 'Browser Blocked'
                : permissions.camera
                  ? 'Allowed'
                  : 'Not Approved'}
            </Text>
          </View>
        </View>

        {cameraError ? (
          <View style={styles.errorBox}>
            <View style={COMMON.rowCenter}>
              <AppIcon name="error" size={18} color={COLORS.onDangerContainer} />
              <Text style={[TYPO.bodySm, styles.dangerText]}>{cameraError}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigate('camera-settings')}
              style={styles.fixBtn}
            >
              <Text style={[TYPO.labelSm, styles.onDangerText]}>Fix in Browser Site Settings</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.twoCol}>
          <Pressable
            accessibilityRole="button"
            disabled={requestingCamera}
            onPress={() => void handleToggleCamera()}
            style={({ pressed }) => [
              styles.primaryHalfBtn,
              requestingCamera && styles.disabledBtn,
              pressed && !requestingCamera && { opacity: 0.9 },
            ]}
          >
            <Text style={[TYPO.labelMd, styles.onBrandText]}>
              {requestingCamera
                ? 'Requesting...'
                : permissions.camera
                  ? 'Revoke Camera'
                  : 'Allow Camera'}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigate('camera-settings')}
            style={({ pressed }) => [styles.secondaryHalfBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={[TYPO.labelMd, styles.brandText]}>Camera Settings</Text>
          </Pressable>
        </View>
      </View>

      {/* Location Permission Card */}
      <View style={COMMON.cardLg}>
        <View style={styles.cardTopRow}>
          <View style={styles.cardTopLeft}>
            <View style={styles.iconBox}>
              <AppIcon name="location_on" size={22} color={COLORS.brand} />
            </View>
            <View style={styles.titleCol}>
              <Text style={[TYPO.titleMd, styles.onSurfaceText]}>Precise Location (GPS)</Text>
              <Text style={[TYPO.bodySm, styles.mutedText]}>50m Medavakkam campus geofence</Text>
            </View>
          </View>
          <View
            style={[
              COMMON.badge,
              permissions.gps ? styles.badgeSuccess : styles.badgeDanger,
            ]}
          >
            <Text
              style={[
                TYPO.labelSm,
                permissions.gps ? styles.successText : styles.dangerText,
              ]}
            >
              {permissions.gps ? 'Allowed' : 'Denied'}
            </Text>
          </View>
        </View>

        {!permissions.gps ? (
          <View style={styles.warningBanner}>
            <AppIcon name="warning" size={18} color={COLORS.onWarningContainer} />
            <Text style={[TYPO.bodySm, styles.warningText]}>
              Enable &quot;While Using the App&quot; &amp; &quot;Precise&quot; in OS Settings.
            </Text>
          </View>
        ) : null}

        <View style={styles.twoCol}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setPermission('gps', !permissions.gps);
              setSettingsNote(false);
            }}
            style={({ pressed }) => [styles.primaryHalfBtn, pressed && { opacity: 0.9 }]}
          >
            <Text style={[TYPO.labelMd, styles.onBrandText]}>
              {permissions.gps ? 'Revoke GPS' : 'Grant GPS'}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setSettingsNote((v) => !v)}
            style={({ pressed }) => [styles.secondaryHalfBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={[TYPO.labelMd, styles.brandText]}>Open Settings</Text>
          </Pressable>
        </View>

        {settingsNote ? (
          <View style={styles.infoBanner}>
            <AppIcon name="info" size={18} color={COLORS.onInfoContainer} />
            <Text style={[TYPO.bodySm, styles.infoText]}>
              Browser site settings control live Camera and Location prompts for VKLA Portal.
            </Text>
          </View>
        ) : null}
      </View>
    </SubPageShell>
  );
}

const styles = StyleSheet.create({
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTopLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCol: {
    flex: 1,
    minWidth: 0,
  },
  badgeSuccess: {
    backgroundColor: COLORS.successContainer,
  },
  badgeWarning: {
    backgroundColor: COLORS.warningContainer,
  },
  badgeDanger: {
    backgroundColor: COLORS.dangerContainer,
  },
  errorBox: {
    backgroundColor: COLORS.dangerContainer,
    borderRadius: RADII.default,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 6,
  },
  fixBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.default,
    backgroundColor: COLORS.danger,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  primaryHalfBtn: {
    flex: 1,
    minHeight: 42,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryHalfBtn: {
    flex: 1,
    minHeight: 42,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: {
    opacity: 0.6,
  },
  warningBanner: {
    backgroundColor: COLORS.warningContainer,
    borderRadius: RADII.default,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoBanner: {
    backgroundColor: COLORS.infoContainer,
    borderRadius: RADII.default,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
    color: COLORS.onSuccessContainer,
  },
  warningText: {
    flex: 1,
    color: COLORS.onWarningContainer,
  },
  dangerText: {
    flex: 1,
    color: COLORS.onDangerContainer,
  },
  onDangerText: {
    color: COLORS.onDanger,
  },
  infoText: {
    flex: 1,
    color: COLORS.onInfoContainer,
  },
});
