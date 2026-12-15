import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { CameraVideoView } from '../components/CameraVideoView';
import { SubPageShell } from '../components/SubPageShell';
import { usePortal } from '../context/PortalContext';
import { COLORS, COMMON, RADII, TYPO } from '../theme/rnTheme';
import {
  acquireSharedCameraStream,
  attachStreamToVideo,
  captureVideoFrame,
  createFallbackFaceSnapshot,
  hasActiveSharedCameraStream,
  pauseSharedCameraPreview,
  queryBrowserCameraPermission,
  stopSharedCameraStream,
  subscribeBrowserCameraPermission,
} from '../utils/camera';
import { formatFullDate, formatTime12h } from '../utils/time';

export function FaceRegistrationScreen() {
  const {
    profile,
    updateProfile,
    navigate,
    permissions,
    setPermission,
    shift,
    cameraSettings,
  } = usePortal();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(() =>
    profile.faceEnrolled && profile.registeredFaceDataUrl ? 4 : 1,
  );
  const [requestingCamera, setRequestingCamera] = useState(false);
  const [deniedInPrompt, setDeniedInPrompt] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraHardwareUnavailable, setCameraHardwareUnavailable] = useState(false);
  const [hasLiveVideo, setHasLiveVideo] = useState(false);
  const [capturedPreview, setCapturedPreview] = useState<string | null>(
    profile.registeredFaceDataUrl,
  );

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const angleSnapshotsRef = useRef<{
    front: string | null;
    left: string | null;
    right: string | null;
  }>({ front: null, left: null, right: null });

  const attachStream = useCallback((stream: MediaStream | null) => {
    streamRef.current = stream;
    if (videoRef.current && stream) {
      void attachStreamToVideo(videoRef.current, stream).then((ok) => {
        if (ok) setHasLiveVideo(true);
      });
    } else {
      setHasLiveVideo(false);
    }
  }, []);

  const pauseActiveCamera = useCallback(() => {
    pauseSharedCameraPreview(videoRef.current);
    streamRef.current = null;
    setHasLiveVideo(false);
  }, []);

  const startCameraSilently = useCallback(
    async (userInitiated = false) => {
      if (streamRef.current) {
        if (videoRef.current && videoRef.current.srcObject !== streamRef.current) {
          attachStream(streamRef.current);
        }
        return;
      }
      const camOpts = {
        facingMode: cameraSettings.facingMode,
        deviceId: cameraSettings.deviceId,
      };
      if (!userInitiated && !hasActiveSharedCameraStream(camOpts)) {
        const browserState = await queryBrowserCameraPermission();
        if (browserState === 'denied') {
          setCameraError(
            'Camera permission was denied by the browser. Allow Camera in your browser site settings and retry.',
          );
          setPermission('camera', false);
          return;
        }
        if (browserState !== 'granted') {
          return;
        }
      }

      setCameraError(null);
      const result = await acquireSharedCameraStream(camOpts);
      if (result.stream) {
        setCameraHardwareUnavailable(false);
        attachStream(result.stream);
        return;
      }
      if (result.errorType === 'denied') {
        setCameraError(result.errorMessage);
        setPermission('camera', false);
        return;
      }
      setCameraHardwareUnavailable(true);
      setHasLiveVideo(false);
    },
    [attachStream, setPermission, cameraSettings.facingMode, cameraSettings.deviceId],
  );

  useEffect(() => {
    return subscribeBrowserCameraPermission((perm) => {
      if (perm === 'granted') {
        setCameraError(null);
      }
    });
  }, []);

  useEffect(() => {
    if (!permissions.camera || step === 4) {
      pauseActiveCamera();
      return;
    }
    void startCameraSilently(false);
  }, [permissions.camera, step, startCameraSilently, pauseActiveCamera]);

  useEffect(() => {
    return () => {
      pauseSharedCameraPreview(videoRef.current);
      streamRef.current = null;
    };
  }, []);

  const handleApproveCamera = async () => {
    setDeniedInPrompt(false);
    setRequestingCamera(true);
    setCameraError(null);
    const result = await acquireSharedCameraStream({
      facingMode: cameraSettings.facingMode,
      deviceId: cameraSettings.deviceId,
    });
    setRequestingCamera(false);

    if (result.errorType === 'denied') {
      setPermission('camera', false);
      setCameraError(result.errorMessage);
      return;
    }

    setPermission('camera', true);
    setStep(1);

    if (result.stream) {
      setCameraHardwareUnavailable(false);
      attachStream(result.stream);
    } else {
      setCameraHardwareUnavailable(true);
      setHasLiveVideo(false);
    }
  };

  const handleDenyCamera = () => {
    stopSharedCameraStream(videoRef.current);
    streamRef.current = null;
    setHasLiveVideo(false);
    setPermission('camera', false);
    setCameraError(null);
    setDeniedInPrompt(true);
  };

  const shouldMirror = cameraSettings.facingMode === 'user' && cameraSettings.mirrorPreview;

  const handleCaptureStep = () => {
    const liveFrame = captureVideoFrame(videoRef.current, shouldMirror);

    if (step === 1) {
      if (liveFrame) {
        angleSnapshotsRef.current.front = liveFrame;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (liveFrame) {
        angleSnapshotsRef.current.left = liveFrame;
      }
      setStep(3);
      return;
    }

    if (step === 3) {
      if (liveFrame) {
        angleSnapshotsRef.current.right = liveFrame;
      }
      const capturedAngles = [
        angleSnapshotsRef.current.front,
        angleSnapshotsRef.current.left,
        angleSnapshotsRef.current.right,
      ].filter((frame): frame is string => Boolean(frame));

      const finalFaceUrl =
        capturedAngles[0] ||
        createFallbackFaceSnapshot(profile.initials, profile.name, profile.staffId);

      const now = new Date();
      pauseActiveCamera();
      setCapturedPreview(finalFaceUrl);
      updateProfile({
        registeredFaceDataUrl: finalFaceUrl,
        registeredFaceAngles: capturedAngles.length > 0 ? capturedAngles : [finalFaceUrl],
        faceEnrolled: true,
        faceRegisteredAt: `Registered ${formatFullDate(now)} • ${formatTime12h(now, false)}`,
      });
      setStep(4);
      return;
    }

    angleSnapshotsRef.current = { front: null, left: null, right: null };
    setStep(1);
  };

  const stepMeta = {
    1: {
      icon: 'face',
      prompt: 'Look straight ahead',
      sub: 'Step 1 of 3 • Keep face centered inside the oval',
      btnLabel: 'Capture Front Angle',
    },
    2: {
      icon: 'face',
      prompt: 'Turn slightly left',
      sub: 'Step 2 of 3 • Hold steady for 1 second',
      btnLabel: 'Capture Left Angle',
    },
    3: {
      icon: 'face',
      prompt: 'Turn slightly right',
      sub: 'Step 3 of 3 • Save biometric face template',
      btnLabel: 'Complete & Save Face',
    },
    4: {
      icon: 'verified',
      prompt: 'Face Registered & Saved',
      sub: `Same saved face will be used for Check-In & Check-Out (${profile.staffId})`,
      btnLabel: 'Re-register Face',
    },
  }[step];

  return (
    <SubPageShell
      title="Face Registration"
      subtitle="One-Time Biometric Enrollment"
      backLabel="Back to Profile"
      backTo="profile"
    >
      {!permissions.camera ? (
        <>
          <View style={[COMMON.cardLg, styles.promptCard]}>
            <View style={styles.promptIconCircle}>
              <AppIcon name="photo_camera" size={32} color={COLORS.brand} />
            </View>
            <View style={styles.promptTextBlock}>
              <Text style={[TYPO.headlineMd, styles.brandCenter]}>Allow Camera Access?</Text>
              <Text style={[TYPO.bodyMd, styles.mutedCenter]}>
                VKLA Staff Portal asks to use your camera once for Face Registration. Once allowed
                and saved, daily Check-In and Check-Out will reuse your registered face without
                asking again.
              </Text>
            </View>

            {deniedInPrompt && !cameraError ? (
              <View style={styles.warningBox}>
                <AppIcon name="block" size={18} color={COLORS.onWarningContainer} />
                <Text style={[TYPO.bodySm, styles.warningText]}>
                  Camera permission was denied. Tap Allow below to continue Face Registration, or
                  return to Staff Profile.
                </Text>
              </View>
            ) : null}

            {cameraError ? (
              <View accessibilityRole="alert" style={styles.errorBox}>
                <View style={styles.errorTopRow}>
                  <AppIcon name="error" size={18} color={COLORS.onDangerContainer} />
                  <Text style={[TYPO.bodySm, styles.errorText]}>{cameraError}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => navigate('camera-settings')}
                  style={styles.errorGuideBtn}
                >
                  <Text style={[TYPO.labelSm, styles.onDangerText]}>
                    Open Browser Site Camera Guide
                  </Text>
                </Pressable>
              </View>
            ) : null}

            <View style={styles.twoCol}>
              <Pressable
                accessibilityRole="button"
                disabled={requestingCamera}
                onPress={handleDenyCamera}
                style={({ pressed }) => [
                  styles.denyBtn,
                  requestingCamera && styles.disabledBtn,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <AppIcon name="close" size={20} color={COLORS.onDangerContainer} />
                <Text style={[TYPO.labelLg, styles.errorText]}>Deny</Text>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                disabled={requestingCamera}
                onPress={() => void handleApproveCamera()}
                style={({ pressed }) => [
                  styles.allowBtn,
                  requestingCamera && styles.disabledBtn,
                  pressed && { opacity: 0.9 },
                ]}
              >
                <AppIcon name="check" size={20} color={COLORS.onBrand} />
                <Text style={[TYPO.labelLg, styles.onBrandText]}>
                  {requestingCamera ? 'Requesting...' : 'Allow'}
                </Text>
              </Pressable>
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={() => navigate('camera-settings')}
              style={({ pressed }) => [COMMON.secondaryBtn, pressed && { opacity: 0.9 }]}
            >
              <AppIcon name="tune" size={18} color={COLORS.brand} />
              <Text style={[TYPO.labelMd, styles.brandText]}>Open Camera Settings</Text>
            </Pressable>
          </View>

          <View style={COMMON.cardLg}>
            <Text style={[TYPO.titleMd, styles.brandText]}>How One-Time Approval Works</Text>
            <View style={styles.guidelineRow}>
              <AppIcon name="check_circle" size={18} color={COLORS.brand} />
              <Text style={[TYPO.bodySm, styles.guidelineText]}>
                Approve camera once right here during Face Registration.
              </Text>
            </View>
            <View style={styles.guidelineRow}>
              <AppIcon name="face_retouching_natural" size={18} color={COLORS.brand} />
              <Text style={[TYPO.bodySm, styles.guidelineText]}>
                Your face snapshot is saved locally to your staff profile ({profile.staffId}).
              </Text>
            </View>
            <View style={styles.guidelineRow}>
              <AppIcon name="bolt" size={18} color={COLORS.brand} />
              <Text style={[TYPO.bodySm, styles.guidelineText]}>
                Check-In and Check-Out reuse your saved face without re-asking permission.
              </Text>
            </View>
          </View>
        </>
      ) : (
        <>
          {/* 3-Step Angle Progress */}
          <View style={styles.stepsGrid}>
            {(
              [
                { id: 1 as const, title: '1. Front', sub: 'Look straight' },
                { id: 2 as const, title: '2. Left', sub: 'Turn slightly' },
                { id: 3 as const, title: '3. Right', sub: 'Turn slightly' },
              ] as const
            ).map((item) => {
              const active = step === item.id;
              const completed = step > item.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  onPress={() => {
                    if (step !== 4) setStep(item.id);
                  }}
                  style={[
                    styles.stepBox,
                    active
                      ? styles.stepActive
                      : completed
                        ? styles.stepDone
                        : styles.stepIdle,
                  ]}
                >
                  <Text
                    style={[
                      TYPO.labelSm,
                      active
                        ? styles.onBrandText
                        : completed
                          ? styles.successText
                          : styles.onSurfaceText,
                    ]}
                  >
                    {item.title}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[
                      TYPO.bodySm,
                      active
                        ? styles.stepSubActive
                        : completed
                          ? styles.successText
                          : styles.mutedText,
                    ]}
                  >
                    {completed ? 'Captured' : item.sub}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Live Camera Enrollment Frame or Saved Registered Face */}
          <View style={styles.viewfinderCard}>
            {step < 4 ? (
              <>
                <CameraVideoView
                  ref={videoRef}
                  visible={hasLiveVideo}
                  mirrored={shouldMirror}
                  onReady={() => setHasLiveVideo(true)}
                />
                {hasLiveVideo ? <View pointerEvents="none" style={styles.scrim} /> : null}

                <View style={styles.overlayCenter}>
                  <View style={styles.faceOval}>
                    {!hasLiveVideo ? (
                      <AppIcon name={stepMeta.icon} size={48} color={COLORS.onBrand} />
                    ) : null}
                    <View style={styles.promptPill}>
                      <Text style={[TYPO.labelMd, styles.onBrandText]}>{stepMeta.prompt}</Text>
                    </View>
                  </View>
                  <View style={styles.subPill}>
                    <Text style={[TYPO.bodySm, styles.subPillText]}>
                      {cameraHardwareUnavailable
                        ? 'Camera approved • Preview capture mode ready'
                        : stepMeta.sub}
                    </Text>
                  </View>
                </View>
              </>
            ) : (
              <View style={styles.overlayCenter}>
                {capturedPreview ? (
                  <View style={styles.savedPreviewWrap}>
                    <Image
                      source={{ uri: capturedPreview }}
                      alt={`Registered face for ${profile.name}`}
                      resizeMode="cover"
                      style={styles.savedPreviewImg}
                    />
                    <View style={styles.verifiedCheckBadge}>
                      <AppIcon name="verified" size={20} color={COLORS.onSuccess} />
                    </View>
                  </View>
                ) : (
                  <View style={styles.savedFallbackCircle}>
                    <AppIcon name="verified" size={48} color={COLORS.onBrand} />
                  </View>
                )}
                <View style={styles.savedTextCol}>
                  <Text style={[TYPO.titleLg, styles.onBrandCenter]}>{stepMeta.prompt}</Text>
                  <Text style={[TYPO.bodySm, styles.savedSubText]}>{stepMeta.sub}</Text>
                </View>
              </View>
            )}
          </View>

          {/* Status / Guidelines Card */}
          <View style={COMMON.cardLg}>
            <View style={COMMON.rowBetween}>
              <Text style={[TYPO.titleMd, styles.brandText]}>
                {step === 4 ? 'Saved Biometric Profile' : 'Enrollment Guidelines'}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigate('camera-settings')}
                style={styles.camChipBtn}
              >
                <Text style={[TYPO.labelSm, styles.brandText]}>Camera Settings</Text>
              </Pressable>
            </View>

            {step === 4 ? (
              <Text style={[TYPO.bodySm, styles.mutedText]}>
                {profile.faceRegisteredAt}. Check-In and Check-Out verify your facial identity only —
                working across any place, position, dress, or weather/lighting without re-asking
                camera permission.
              </Text>
            ) : (
              <>
                <View style={styles.guidelineRow}>
                  <AppIcon name="wb_sunny" size={18} color={COLORS.brand} />
                  <Text style={[TYPO.bodySm, styles.guidelineText]}>
                    Stand in even indoor lighting without strong backlight.
                  </Text>
                </View>
                <View style={styles.guidelineRow}>
                  <AppIcon name="visibility" size={18} color={COLORS.brand} />
                  <Text style={[TYPO.bodySm, styles.guidelineText]}>
                    Keep your face clearly visible inside the guide oval.
                  </Text>
                </View>
              </>
            )}
          </View>

          <View style={styles.actionsCol}>
            {step === 4 ? (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  navigate(!shift.checkedIn ? 'checkin' : !shift.checkedOut ? 'checkout' : 'home')
                }
                style={({ pressed }) => [COMMON.primaryBtn, pressed && { opacity: 0.9 }]}
              >
                <AppIcon
                  name={!shift.checkedIn ? 'face' : !shift.checkedOut ? 'logout' : 'home'}
                  size={20}
                  color={COLORS.onBrand}
                />
                <Text style={[TYPO.labelLg, styles.onBrandText]}>
                  {!shift.checkedIn
                    ? 'Proceed to Face Check-In'
                    : !shift.checkedOut
                      ? 'Proceed to Face Check-Out'
                      : 'Back to Staff Home'}
                </Text>
              </Pressable>
            ) : null}

            <Pressable
              accessibilityRole="button"
              onPress={handleCaptureStep}
              style={({ pressed }) => [
                step === 4 ? COMMON.secondaryBtn : COMMON.primaryBtn,
                pressed && { opacity: 0.9 },
              ]}
            >
              <AppIcon
                name={step === 4 ? 'refresh' : 'photo_camera'}
                size={20}
                color={step === 4 ? COLORS.brand : COLORS.onBrand}
              />
              <Text style={[TYPO.labelLg, step === 4 ? styles.brandText : styles.onBrandText]}>
                {stepMeta.btnLabel}
              </Text>
            </Pressable>

            {step < 4 && !hasLiveVideo ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => void startCameraSilently(true)}
                style={({ pressed }) => [COMMON.secondaryBtn, pressed && { opacity: 0.9 }]}
              >
                <AppIcon name="videocam" size={18} color={COLORS.brand} />
                <Text style={[TYPO.labelMd, styles.brandText]}>Start Live Camera</Text>
              </Pressable>
            ) : null}

            {step === 4 ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => navigate('profile')}
                style={({ pressed }) => [styles.returnBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={[TYPO.labelMd, styles.brandText]}>Return to Staff Profile</Text>
              </Pressable>
            ) : null}
          </View>
        </>
      )}
    </SubPageShell>
  );
}

const styles = StyleSheet.create({
  promptCard: {
    padding: 20,
    alignItems: 'center',
    gap: 16,
  },
  promptIconCircle: {
    width: 64,
    height: 64,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.brandContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptTextBlock: {
    gap: 6,
    alignItems: 'center',
  },
  brandCenter: {
    color: COLORS.brand,
    textAlign: 'center',
  },
  mutedCenter: {
    color: COLORS.onSurfaceVariant,
    textAlign: 'center',
  },
  warningBox: {
    width: '100%',
    backgroundColor: COLORS.warningContainer,
    borderWidth: 1,
    borderColor: COLORS.warning,
    borderRadius: RADII.default,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  warningText: {
    flex: 1,
    color: COLORS.onWarningContainer,
  },
  errorBox: {
    width: '100%',
    backgroundColor: COLORS.dangerContainer,
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: RADII.default,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  errorTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  errorText: {
    flex: 1,
    color: COLORS.onDangerContainer,
  },
  errorGuideBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.default,
    backgroundColor: COLORS.danger,
  },
  onDangerText: {
    color: COLORS.onDanger,
  },
  twoCol: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
  },
  denyBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADII.default,
    backgroundColor: COLORS.dangerContainer,
    borderWidth: 1,
    borderColor: COLORS.danger,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  allowBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brand,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  guidelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  guidelineText: {
    flex: 1,
    color: COLORS.onSurfaceVariant,
  },
  stepsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  stepBox: {
    flex: 1,
    borderRadius: RADII.md,
    padding: 10,
    alignItems: 'center',
    gap: 3,
  },
  stepActive: {
    backgroundColor: COLORS.brand,
  },
  stepDone: {
    backgroundColor: COLORS.successContainer,
    borderWidth: 1,
    borderColor: COLORS.success,
  },
  stepIdle: {
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
  },
  stepSubActive: {
    color: COLORS.onBrand,
    opacity: 0.9,
  },
  viewfinderCard: {
    width: '100%',
    aspectRatio: 1,
    maxHeight: 360,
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
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(16, 38, 115, 0.25)',
  },
  overlayCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  faceOval: {
    width: 176,
    height: 224,
    borderRadius: RADII.pill,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.brandBorder,
    backgroundColor: 'rgba(26, 62, 179, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 12,
  },
  promptPill: {
    backgroundColor: 'rgba(16, 38, 115, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  subPill: {
    backgroundColor: 'rgba(16, 38, 115, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  subPillText: {
    color: COLORS.brandContainer,
    textAlign: 'center',
  },
  savedPreviewWrap: {
    position: 'relative',
  },
  savedPreviewImg: {
    width: 160,
    height: 160,
    borderRadius: RADII.pill,
    borderWidth: 4,
    borderColor: COLORS.successContainer,
  },
  verifiedCheckBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.onBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedFallbackCircle: {
    width: 144,
    height: 144,
    borderRadius: RADII.pill,
    borderWidth: 2,
    borderColor: COLORS.successContainer,
    backgroundColor: 'rgba(21, 128, 61, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedTextCol: {
    gap: 4,
    alignItems: 'center',
  },
  onBrandCenter: {
    color: COLORS.onBrand,
    textAlign: 'center',
  },
  savedSubText: {
    color: COLORS.brandContainer,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  camChipBtn: {
    backgroundColor: COLORS.brandContainer,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.default,
  },
  actionsCol: {
    gap: 8,
  },
  returnBtn: {
    width: '100%',
    minHeight: 44,
    borderRadius: RADII.default,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    alignItems: 'center',
    justifyContent: 'center',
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
});
