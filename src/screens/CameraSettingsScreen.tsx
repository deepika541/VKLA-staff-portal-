import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { CameraVideoView } from '../components/CameraVideoView';
import { SelectModal } from '../components/SelectModal';
import { SubPageShell } from '../components/SubPageShell';
import { usePortal } from '../context/PortalContext';
import { COLORS, COMMON, RADII, TYPO } from '../theme/rnTheme';
import {
  acquireSharedCameraStream,
  attachStreamToVideo,
  listVideoDevices,
  pauseSharedCameraPreview,
  queryBrowserCameraPermission,
  stopSharedCameraStream,
  subscribeBrowserCameraPermission,
} from '../utils/camera';

export function CameraSettingsScreen() {
  const {
    permissions,
    setPermission,
    cameraSettings,
    updateCameraSettings,
    profile,
    navigate,
  } = usePortal();

  const [browserPerm, setBrowserPerm] = useState<'granted' | 'denied' | 'prompt' | 'unknown'>(
    'unknown',
  );
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [testing, setTesting] = useState(false);
  const [previewActive, setPreviewActive] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<'url' | 'chrome' | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const siteOrigin =
    Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : '';
  const siteUrl =
    Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.href : '';
  const isEmbeddedFrame =
    Platform.OS === 'web' && typeof window !== 'undefined' ? window.self !== window.top : false;

  const refreshCameraMeta = useCallback(async () => {
    const [permState, videoInputs] = await Promise.all([
      queryBrowserCameraPermission(),
      listVideoDevices(),
    ]);
    setBrowserPerm(permState);
    setDevices(videoInputs);
  }, []);

  const stopPreview = useCallback(() => {
    pauseSharedCameraPreview(videoRef.current);
    streamRef.current = null;
    setPreviewActive(false);
  }, []);

  useEffect(() => {
    void refreshCameraMeta();
    const unsubscribe = subscribeBrowserCameraPermission((nextState) => {
      setBrowserPerm(nextState);
      if (nextState === 'granted') {
        setErrorMessage(null);
        void listVideoDevices().then(setDevices);
      }
    });
    return () => {
      unsubscribe();
      pauseSharedCameraPreview(videoRef.current);
      streamRef.current = null;
    };
  }, [refreshCameraMeta]);

  const startOrTestCamera = async (
    override?: {
      facingMode?: 'user' | 'environment';
      deviceId?: string | null;
    },
    forceRestart = false,
  ) => {
    setTesting(true);
    setErrorMessage(null);
    setStatusMessage(null);

    const result = await acquireSharedCameraStream(
      {
        facingMode: override?.facingMode ?? cameraSettings.facingMode,
        deviceId: override !== undefined ? override.deviceId : cameraSettings.deviceId,
      },
      forceRestart,
    );
    setTesting(false);
    await refreshCameraMeta();

    if (result.errorType === 'denied') {
      setPermission('camera', false);
      setErrorMessage(result.errorMessage);
      return;
    }

    setPermission('camera', true);

    if (result.stream) {
      streamRef.current = result.stream;
      const attached = await attachStreamToVideo(videoRef.current, result.stream);
      setPreviewActive(attached || Boolean(result.stream));
      setStatusMessage('Camera connected and browser site permission is active.');
    } else {
      setPreviewActive(false);
      setStatusMessage(
        result.errorMessage ??
          'Camera approval saved. No physical webcam detected in this preview browser.',
      );
    }
  };

  const handleFacingChange = (nextFacing: 'user' | 'environment') => {
    updateCameraSettings({ facingMode: nextFacing, deviceId: null });
    if (previewActive) {
      void startOrTestCamera({ facingMode: nextFacing, deviceId: null }, true);
    }
  };

  const handleDeviceChange = (deviceId: string) => {
    const nextId = deviceId || null;
    updateCameraSettings({ deviceId: nextId });
    if (previewActive) {
      void startOrTestCamera({ deviceId: nextId }, true);
    }
  };

  const handleCopyText = async (key: 'url' | 'chrome', text: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2400);
      }
    } catch {
      setCopiedKey(null);
    }
  };

  const shouldMirror = cameraSettings.facingMode === 'user' && cameraSettings.mirrorPreview;

  const deviceOptions = [
    {
      label: `Auto Select (${cameraSettings.facingMode === 'user' ? 'Front' : 'Rear'})`,
      value: '',
    },
    ...devices.map((device, index) => ({
      label: device.label || `Camera ${index + 1}`,
      value: device.deviceId,
    })),
  ];

  return (
    <SubPageShell
      title="Camera Settings"
      subtitle="Browser Site Access, Lens & Preview"
      backLabel="Back"
    >
      {/* Camera Permission Status Card */}
      <View style={COMMON.cardLg}>
        <View style={styles.cardTopRow}>
          <View style={styles.cardTopLeft}>
            <View style={styles.iconBox}>
              <AppIcon name="photo_camera" size={22} color={COLORS.brand} />
            </View>
            <View style={styles.titleCol}>
              <Text style={[TYPO.titleMd, styles.onSurfaceText]}>
                Camera Access &amp; Browser Permission
              </Text>
              <Text style={[TYPO.bodySm, styles.mutedText]}>
                Used once for Face Registration, then reused for Check-In &amp; Check-Out
              </Text>
            </View>
          </View>
          <View
            style={[
              COMMON.badge,
              browserPerm === 'denied'
                ? styles.badgeDanger
                : permissions.camera
                  ? styles.badgeSuccess
                  : styles.badgeWarning,
            ]}
          >
            <Text
              style={[
                TYPO.labelSm,
                browserPerm === 'denied'
                  ? styles.dangerText
                  : permissions.camera
                    ? styles.successText
                    : styles.warningText,
              ]}
            >
              {browserPerm === 'denied'
                ? 'Browser Blocked'
                : permissions.camera
                  ? 'Approved'
                  : 'Not Approved'}
            </Text>
          </View>
        </View>

        <View style={styles.stateGrid}>
          <View style={styles.stateCell}>
            <Text style={[TYPO.labelSm, styles.mutedText]}>Portal Approval</Text>
            <Text style={[TYPO.labelMd, styles.onSurfaceText]}>
              {permissions.camera ? 'Enabled (Saved)' : 'Pending Approval'}
            </Text>
          </View>
          <View style={styles.stateCell}>
            <Text style={[TYPO.labelSm, styles.mutedText]}>Browser Site State</Text>
            <Text style={[TYPO.labelMd, styles.onSurfaceText, styles.capitalize]}>
              {browserPerm === 'unknown' ? 'Check via Test' : browserPerm}
            </Text>
          </View>
        </View>

        {errorMessage ? (
          <View accessibilityRole="alert" style={styles.errorBanner}>
            <View style={COMMON.rowCenter}>
              <AppIcon name="error" size={18} color={COLORS.onDangerContainer} />
              <Text style={[TYPO.labelSm, styles.dangerText]}>{errorMessage}</Text>
            </View>
            <Text style={[TYPO.bodySm, styles.dangerText]}>
              Use the Browser Site Camera Access card below to allow Camera for this site, then tap
              Test Camera.
            </Text>
          </View>
        ) : null}

        {statusMessage && !errorMessage ? (
          <View style={styles.successBanner}>
            <AppIcon name="check_circle" size={18} color={COLORS.onSuccessContainer} />
            <Text style={[TYPO.bodySm, styles.successText]}>{statusMessage}</Text>
          </View>
        ) : null}

        <View style={styles.twoCol}>
          <Pressable
            accessibilityRole="button"
            disabled={testing}
            onPress={() => (previewActive ? stopPreview() : void startOrTestCamera())}
            style={({ pressed }) => [
              styles.primaryHalfBtn,
              testing && styles.disabledBtn,
              pressed && !testing && { opacity: 0.9 },
            ]}
          >
            <AppIcon
              name={previewActive ? 'videocam_off' : 'videocam'}
              size={18}
              color={COLORS.onBrand}
            />
            <Text style={[TYPO.labelMd, styles.onBrandText]}>
              {testing
                ? 'Connecting...'
                : previewActive
                  ? 'Stop Preview'
                  : permissions.camera
                    ? 'Test Camera'
                    : 'Allow & Test'}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (permissions.camera) {
                stopSharedCameraStream(videoRef.current);
                streamRef.current = null;
                setPreviewActive(false);
                setPermission('camera', false);
                setStatusMessage('Camera approval revoked. Face Registration will ask again.');
                setErrorMessage(null);
              } else {
                void startOrTestCamera();
              }
            }}
            style={({ pressed }) => [styles.secondaryHalfBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={[TYPO.labelMd, styles.brandText]}>
              {permissions.camera ? 'Revoke Approval' : 'Approve Camera'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Browser Site Camera Access Card */}
      <View style={COMMON.cardLg}>
        <View style={COMMON.rowBetween}>
          <View style={styles.browserTitleRow}>
            <AppIcon name="language" size={20} color={COLORS.brand} />
            <View style={styles.titleCol}>
              <Text style={[TYPO.titleMd, styles.brandText]}>Browser Site Camera Access</Text>
              <Text numberOfLines={1} style={[TYPO.monoSm, styles.mutedText]}>
                {siteOrigin || 'Current Browser Site'}
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => void refreshCameraMeta()}
            style={styles.smallChipBtn}
          >
            <Text style={[TYPO.labelSm, styles.brandText]}>Recheck</Text>
          </Pressable>
        </View>

        <View style={styles.guideBox}>
          <Text style={[TYPO.labelSm, styles.onSurfaceText]}>
            How to allow Camera in your browser site settings:
          </Text>
          <Text style={[TYPO.bodySm, styles.mutedText]}>
            1. Tap the Site Settings / Lock / Tune icon on the left side of your browser address bar
            (or AA / Page Settings in Safari).
          </Text>
          <Text style={[TYPO.bodySm, styles.mutedText]}>2. Set Camera to Allow.</Text>
          <Text style={[TYPO.bodySm, styles.mutedText]}>
            3. Tap Request Browser Camera Prompt below (or open in a full browser tab if embedded
            preview blocks it).
          </Text>
        </View>

        {isEmbeddedFrame ? (
          <View style={styles.infoBanner}>
            <Text style={[TYPO.labelSm, styles.infoText]}>
              Running inside embedded preview frame
            </Text>
            <Text style={[TYPO.bodySm, styles.infoText]}>
              Browsers sometimes hide the site camera icon inside preview frames. Open the app in a
              new browser tab to allow Camera directly in your browser.
            </Text>
            {siteUrl ? (
              <Pressable
                accessibilityRole="link"
                onPress={() => void Linking.openURL(siteUrl)}
                style={styles.openTabBtn}
              >
                <AppIcon name="open_in_new" size={16} color={COLORS.onBrand} />
                <Text style={[TYPO.labelSm, styles.onBrandText]}>Open App in New Browser Tab</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        <View style={styles.actionsCol}>
          <Pressable
            accessibilityRole="button"
            disabled={testing}
            onPress={() => void startOrTestCamera()}
            style={({ pressed }) => [
              COMMON.primaryBtn,
              styles.minBtn,
              testing && styles.disabledBtn,
              pressed && !testing && { opacity: 0.9 },
            ]}
          >
            <AppIcon name="verified_user" size={18} color={COLORS.onBrand} />
            <Text style={[TYPO.labelMd, styles.onBrandText]}>Request Browser Camera Prompt</Text>
          </Pressable>

          {!isEmbeddedFrame && siteUrl ? (
            <Pressable
              accessibilityRole="link"
              onPress={() => void Linking.openURL(siteUrl)}
              style={COMMON.secondaryBtn}
            >
              <AppIcon name="open_in_new" size={16} color={COLORS.brand} />
              <Text style={[TYPO.labelSm, styles.brandText]}>Open App in New Browser Tab</Text>
            </Pressable>
          ) : null}

          <View style={styles.twoCol}>
            <Pressable
              accessibilityRole="button"
              onPress={() => void handleCopyText('url', siteUrl)}
              style={styles.copyBrandBtn}
            >
              <AppIcon
                name={copiedKey === 'url' ? 'check' : 'content_copy'}
                size={16}
                color={COLORS.brand}
              />
              <Text style={[TYPO.labelSm, styles.brandText]}>
                {copiedKey === 'url' ? 'App URL Copied' : 'Copy Site URL'}
              </Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => void handleCopyText('chrome', 'chrome://settings/content/camera')}
              style={styles.copyNeutralBtn}
            >
              <AppIcon
                name={copiedKey === 'chrome' ? 'check' : 'settings'}
                size={16}
                color={COLORS.brand}
              />
              <Text style={[TYPO.labelSm, styles.brandText]}>
                {copiedKey === 'chrome' ? 'Path Copied' : 'Chrome Camera Path'}
              </Text>
            </Pressable>
          </View>

          {copiedKey === 'chrome' ? (
            <Text style={[TYPO.bodySm, styles.mutedText]}>
              Copied chrome://settings/content/camera. Paste it into a new browser tab address bar
              to open Chrome site camera settings.
            </Text>
          ) : null}
        </View>
      </View>

      {/* Live Camera Preview Box */}
      <View style={styles.previewBox}>
        <CameraVideoView
          ref={videoRef}
          visible={previewActive}
          mirrored={shouldMirror}
          onReady={() => setPreviewActive(true)}
        />

        {!previewActive ? (
          <View style={styles.previewIdleOverlay}>
            <AppIcon name="photo_camera" size={36} color={COLORS.brandContainer} />
            <Text style={[TYPO.labelMd, styles.onBrandText]}>Camera Preview Idle</Text>
            <Text style={[TYPO.bodySm, styles.previewIdleBody]}>
              Tap Test Camera above to preview your active camera feed and verify lens settings.
            </Text>
          </View>
        ) : (
          <View style={styles.liveTag}>
            <Text style={[TYPO.labelSm, styles.onBrandText]}>
              Live Preview • {cameraSettings.facingMode === 'user' ? 'Front' : 'Rear'}
            </Text>
          </View>
        )}
      </View>

      {/* Lens & Device Configuration */}
      <View style={COMMON.cardLg}>
        <Text style={[TYPO.titleMd, styles.brandText]}>Camera Lens &amp; Device</Text>

        <View style={styles.fieldGroup}>
          <Text style={[TYPO.labelSm, styles.onSurfaceText]}>Preferred Camera Lens</Text>
          <View style={styles.twoCol}>
            {(
              [
                { id: 'user', label: 'Front (Selfie)', icon: 'face' },
                { id: 'environment', label: 'Rear Camera', icon: 'photo_camera_back' },
              ] as const
            ).map((opt) => {
              const active = cameraSettings.facingMode === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  accessibilityRole="button"
                  onPress={() => handleFacingChange(opt.id)}
                  style={[
                    styles.lensBtn,
                    active ? styles.lensActive : styles.lensIdle,
                  ]}
                >
                  <AppIcon
                    name={opt.icon}
                    size={18}
                    color={active ? COLORS.onBrand : COLORS.onSurface}
                  />
                  <Text style={[TYPO.labelMd, active ? styles.onBrandText : styles.onSurfaceText]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <SelectModal
          label={`Select Specific Camera Device (${devices.length} detected)`}
          title="Select Camera Device"
          value={cameraSettings.deviceId ?? ''}
          options={deviceOptions}
          onSelect={handleDeviceChange}
        />

        <View style={styles.mirrorRow}>
          <View style={styles.mirrorTextCol}>
            <Text style={[TYPO.labelMd, styles.onSurfaceText]}>
              Mirror Front Camera Preview
            </Text>
            <Text style={[TYPO.bodySm, styles.mutedText]}>
              Flip selfie feed horizontally like a mirror
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              updateCameraSettings({ mirrorPreview: !cameraSettings.mirrorPreview })
            }
            style={[
              styles.mirrorBtn,
              cameraSettings.mirrorPreview ? styles.mirrorOn : styles.mirrorOff,
            ]}
          >
            <Text
              style={[
                TYPO.labelSm,
                cameraSettings.mirrorPreview ? styles.onBrandText : styles.mutedText,
              ]}
            >
              {cameraSettings.mirrorPreview ? 'Enabled' : 'Disabled'}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Saved Face Shortcut */}
      <View style={[COMMON.cardLg, styles.shortcutCard]}>
        <View style={styles.shortcutLeft}>
          {profile.faceEnrolled && profile.registeredFaceDataUrl ? (
            <Image
              source={{ uri: profile.registeredFaceDataUrl }}
              alt="Registered Face"
              resizeMode="cover"
              style={styles.shortcutAvatar}
            />
          ) : (
            <View style={styles.shortcutIconCircle}>
              <AppIcon name="face" size={22} color={COLORS.brand} />
            </View>
          )}
          <View style={styles.titleCol}>
            <Text numberOfLines={1} style={[TYPO.labelMd, styles.onSurfaceText]}>
              {profile.faceEnrolled ? 'Registered Face Saved' : 'Face Not Registered Yet'}
            </Text>
            <Text numberOfLines={1} style={[TYPO.bodySm, styles.mutedText]}>
              {profile.faceRegisteredAt}
            </Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigate('face-registration')}
          style={styles.shortcutBtn}
        >
          <Text style={[TYPO.labelSm, styles.onBrandText]}>
            {profile.faceEnrolled ? 'Face ID' : 'Register'}
          </Text>
        </Pressable>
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
  stateGrid: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: COLORS.surfaceLow,
    borderRadius: RADII.default,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
  },
  stateCell: {
    flex: 1,
  },
  capitalize: {
    textTransform: 'capitalize',
  },
  errorBanner: {
    backgroundColor: COLORS.dangerContainer,
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: RADII.default,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  successBanner: {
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
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  primaryHalfBtn: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brand,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryHalfBtn: {
    flex: 1,
    minHeight: 44,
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
  browserTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  smallChipBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
  },
  guideBox: {
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant,
    borderRadius: RADII.default,
    padding: 12,
    gap: 6,
  },
  infoBanner: {
    backgroundColor: COLORS.infoContainer,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.default,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  infoText: {
    color: COLORS.onInfoContainer,
  },
  openTabBtn: {
    alignSelf: 'flex-start',
    minHeight: 38,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brand,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionsCol: {
    gap: 8,
  },
  minBtn: {
    minHeight: 44,
    paddingVertical: 10,
  },
  copyBrandBtn: {
    flex: 1,
    minHeight: 42,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  copyNeutralBtn: {
    flex: 1,
    minHeight: 42,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: RADII.default,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  previewBox: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.brand,
    backgroundColor: COLORS.onBrandContainer,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    position: 'relative',
  },
  previewIdleOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    maxWidth: 300,
  },
  previewIdleBody: {
    color: COLORS.brandContainer,
    textAlign: 'center',
  },
  liveTag: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: 'rgba(16, 38, 115, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  fieldGroup: {
    gap: 6,
  },
  lensBtn: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: RADII.default,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  lensActive: {
    backgroundColor: COLORS.brand,
    borderColor: COLORS.brand,
  },
  lensIdle: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.brandBorder,
  },
  mirrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.outlineVariant,
  },
  mirrorTextCol: {
    flex: 1,
  },
  mirrorBtn: {
    minHeight: 40,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADII.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mirrorOn: {
    backgroundColor: COLORS.brand,
  },
  mirrorOff: {
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
  },
  shortcutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  shortcutLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  shortcutAvatar: {
    width: 44,
    height: 44,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.brand,
  },
  shortcutIconCircle: {
    width: 44,
    height: 44,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.brandContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brand,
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
    color: COLORS.onWarningContainer,
  },
  dangerText: {
    color: COLORS.onDangerContainer,
  },
});
