import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { CameraVideoView } from '../components/CameraVideoView';
import { SubPageShell } from '../components/SubPageShell';
import { usePortal } from '../context/PortalContext';
import { useRealTimeClock } from '../hooks/useRealTimeClock';
import { COLORS, COMMON, RADII, TYPO } from '../theme/rnTheme';
import {
  acquireSharedCameraStream,
  attachStreamToVideo,
  captureVideoFrame,
  hasActiveSharedCameraStream,
  pauseSharedCameraPreview,
  queryBrowserCameraPermission,
} from '../utils/camera';
import { compareFaceImages, type FaceMatchResult } from '../utils/faceMatch';
import {
  formatElapsedDuration,
  formatFullDate,
  formatShortDate,
  formatTime12h,
} from '../utils/time';

interface FaceCheckScreenProps {
  mode: 'checkin' | 'checkout';
}

export function FaceCheckScreen({ mode }: FaceCheckScreenProps) {
  const {
    navigate,
    performCheckIn,
    performCheckOut,
    shift,
    profile,
    permissions,
    setPermission,
    cameraSettings,
  } = usePortal();
  const now = useRealTimeClock(1000);
  const shouldMirror = cameraSettings.facingMode === 'user' && cameraSettings.mirrorPreview;

  const [completedCheckOut, setCompletedCheckOut] = useState<{
    time: string;
    duration: string;
  } | null>(null);
  const [livePhotoSnapshot, setLivePhotoSnapshot] = useState<string | null>(null);
  const [matchResult, setMatchResult] = useState<FaceMatchResult | null>(null);
  const [verifying, setVerifying] = useState(false);

  const isCheckIn = mode === 'checkin';
  const isCompleted = isCheckIn ? shift.checkedIn : Boolean(completedCheckOut);
  const isFaceReady = Boolean(
    profile.faceEnrolled && profile.registeredFaceDataUrl && permissions.camera,
  );

  const [hasLiveVideo, setHasLiveVideo] = useState(false);
  const [cameraBlockedInBrowser, setCameraBlockedInBrowser] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const liveTimeExact = formatTime12h(now, true);
  const liveTimeShort = formatTime12h(now, false);
  const todayShort = formatShortDate(now);
  const todayFull = formatFullDate(now);
  const recordedTime =
    (isCheckIn ? shift.checkInTime : completedCheckOut?.time) ?? liveTimeExact;
  const recordedDuration = completedCheckOut?.duration ?? shift.durationLabel;

  const pauseActiveCamera = useCallback(() => {
    pauseSharedCameraPreview(videoRef.current);
    streamRef.current = null;
    setHasLiveVideo(false);
  }, []);

  const connectLiveCamera = useCallback(
    async (userInitiated = false) => {
      if (streamRef.current) return;
      const camOpts = {
        facingMode: cameraSettings.facingMode,
        deviceId: cameraSettings.deviceId,
      };
      if (!userInitiated && !hasActiveSharedCameraStream(camOpts)) {
        const browserState = await queryBrowserCameraPermission();
        if (browserState === 'denied') {
          setCameraBlockedInBrowser(true);
          return;
        }
        if (browserState !== 'granted') {
          setCameraBlockedInBrowser(false);
          setHasLiveVideo(false);
          return;
        }
      }

      const result = await acquireSharedCameraStream(camOpts);
      if (result.stream) {
        setCameraBlockedInBrowser(false);
        streamRef.current = result.stream;
        const ok = await attachStreamToVideo(videoRef.current, result.stream);
        if (ok) {
          setHasLiveVideo(true);
        }
      } else if (result.errorType === 'denied') {
        setCameraBlockedInBrowser(true);
        setHasLiveVideo(false);
      } else {
        setCameraBlockedInBrowser(false);
        setHasLiveVideo(false);
      }
    },
    [cameraSettings.facingMode, cameraSettings.deviceId],
  );

  useEffect(() => {
    if (!isFaceReady || isCompleted) {
      pauseActiveCamera();
      return;
    }
    void connectLiveCamera(false);
    return () => {
      pauseActiveCamera();
    };
  }, [isFaceReady, isCompleted, connectLiveCamera, pauseActiveCamera]);

  useEffect(() => {
    if (isCheckIn || !completedCheckOut) return;
    const timer = setTimeout(() => {
      navigate('checkin');
    }, 1500);
    return () => clearTimeout(timer);
  }, [isCheckIn, completedCheckOut, navigate]);

  const handleRetakeLivePhoto = () => {
    setLivePhotoSnapshot(null);
    setMatchResult(null);
    void connectLiveCamera(true);
  };

  const handleConfirmLivePunch = async () => {
    if (!profile.registeredFaceDataUrl) return;

    if (hasLiveVideo && videoRef.current) {
      const liveFrame = captureVideoFrame(videoRef.current, shouldMirror);
      if (liveFrame) {
        setVerifying(true);
        const referenceFaces =
          profile.registeredFaceAngles && profile.registeredFaceAngles.length > 0
            ? profile.registeredFaceAngles
            : [profile.registeredFaceDataUrl];
        const check = await compareFaceImages(referenceFaces, liveFrame);
        setVerifying(false);
        setMatchResult(check);
        if (!check.valid) {
          setLivePhotoSnapshot(liveFrame);
          return;
        }
      }
    }

    pauseActiveCamera();
    if (isCheckIn) {
      performCheckIn();
    } else {
      const endMs = Date.now();
      const startMs = shift.checkInTimestamp ?? endMs;
      const summary = {
        time: formatTime12h(new Date(endMs), true),
        duration: `${formatElapsedDuration(startMs, endMs, true)} total`,
      };
      performCheckOut();
      setCompletedCheckOut(summary);
    }
  };

  const isInvalidFace = Boolean(matchResult && !matchResult.valid);

  return (
    <SubPageShell
      title={isCheckIn ? 'Face & Location Check-In' : 'Face & Location Check-Out'}
      subtitle="VKLA Medavakkam Campus"
      backLabel="Back to Staff Home"
    >
      {/* Medavakkam Geofence Status Card */}
      <View style={[COMMON.cardMd, styles.geofenceCard]}>
        <View style={styles.geoLeft}>
          <View style={styles.geoIconCircle}>
            <AppIcon name="location_on" size={20} color={COLORS.brand} />
          </View>
          <View style={styles.geoTextCol}>
            <Text numberOfLines={1} style={[TYPO.labelMd, styles.onSurfaceText]}>
              {isCompleted
                ? isCheckIn
                  ? 'Checked In • Medavakkam Campus'
                  : 'Checked Out • Medavakkam Campus'
                : permissions.gps
                  ? 'Within 50m Geofence • Medavakkam'
                  : 'Location Permission Paused'}
            </Text>
            <Text numberOfLines={1} style={[TYPO.monoSm, styles.mutedText]}>
              {isCompleted
                ? `12.9171° N, 80.1923° E • Verified ${recordedTime}`
                : permissions.gps
                  ? '12.9171° N, 80.1923° E • 18m from centre'
                  : 'Enable GPS to confirm Medavakkam campus'}
            </Text>
          </View>
        </View>

        {permissions.gps ? (
          <View
            style={[
              COMMON.badge,
              isCompleted ? styles.gpsCompletedPill : styles.gpsActivePill,
            ]}
          >
            <Text
              style={[
                TYPO.labelSm,
                isCompleted ? styles.onSuccessText : styles.onSuccessContainerText,
              ]}
            >
              {isCompleted ? (isCheckIn ? 'Verified' : 'Completed') : 'GPS OK'}
            </Text>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={() => setPermission('gps', true)}
            style={styles.enableGpsBtn}
          >
            <Text style={[TYPO.labelSm, styles.warningText]}>Enable GPS</Text>
          </Pressable>
        )}
      </View>

      {/* Live Camera Viewfinder / Registration Gate / Completed State */}
      <View
        style={[
          styles.viewfinderCard,
          isInvalidFace ? styles.viewfinderDanger : styles.viewfinderBrand,
        ]}
      >
        {isCompleted ? (
          <View style={styles.centerState}>
            {profile.registeredFaceDataUrl ? (
              <View style={styles.circleWrap}>
                <Image
                  source={{ uri: profile.registeredFaceDataUrl }}
                  alt={`Verified registered face for ${profile.name}`}
                  resizeMode="cover"
                  style={styles.completedImg}
                />
                <View style={styles.checkBadge}>
                  <AppIcon name="check" size={18} color={COLORS.onSuccess} />
                </View>
              </View>
            ) : (
              <View style={styles.completedIconCircle}>
                <AppIcon name="check_circle" size={32} color={COLORS.onSuccessContainer} />
              </View>
            )}
            <Text style={[TYPO.titleLg, styles.onBrandText]}>
              {isCheckIn ? 'Check-In Recorded' : 'Check-Out Recorded'}
            </Text>
            <Text style={[TYPO.monoMd, styles.brandContainerText]}>
              {recordedTime} • {todayFull}
            </Text>
            <Text style={[TYPO.bodySm, styles.centerBodyText]}>
              {isCheckIn
                ? 'Live face verified at Medavakkam Campus.'
                : `Duration: ${recordedDuration} • Returning to Check-In stage...`}
            </Text>
          </View>
        ) : !isFaceReady ? (
          <View style={styles.centerState}>
            <View style={styles.gateIconCircle}>
              <AppIcon
                name="face_retouching_natural"
                size={30}
                color={COLORS.onWarningContainer}
              />
            </View>
            <Text style={[TYPO.titleMd, styles.onBrandText]}>
              Face Registration Required First
            </Text>
            <Text style={[TYPO.bodySm, styles.centerBodyText]}>
              Allow camera access and capture your live face once in Face Registration. Then
              Check-In and Check-Out will verify your live face automatically without re-asking.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigate('face-registration')}
              style={styles.openRegBtn}
            >
              <Text style={[TYPO.labelMd, styles.brandText]}>Open Face Registration</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <CameraVideoView
              ref={videoRef}
              visible={hasLiveVideo && !isInvalidFace}
              mirrored={shouldMirror}
              onReady={() => setHasLiveVideo(true)}
            />
            {hasLiveVideo && !isInvalidFace ? (
              <View pointerEvents="none" style={styles.scrim} />
            ) : null}

            <View style={styles.liveOverlay}>
              {isInvalidFace && livePhotoSnapshot ? (
                <View style={styles.circleWrap}>
                  <Image
                    source={{ uri: livePhotoSnapshot }}
                    alt="Unmatched live face capture"
                    resizeMode="cover"
                    style={styles.invalidImg}
                  />
                  <View style={styles.invalidBadge}>
                    <AppIcon name="close" size={18} color={COLORS.onDanger} />
                  </View>
                </View>
              ) : hasLiveVideo ? (
                <View style={styles.liveOval}>
                  <View style={styles.alignPill}>
                    <Text style={[TYPO.labelSm, styles.onBrandText]}>Align Live Face</Text>
                  </View>
                </View>
              ) : (
                <View style={styles.circleWrap}>
                  <Image
                    source={{ uri: profile.registeredFaceDataUrl! }}
                    alt={`Registered face for ${profile.name}`}
                    resizeMode="cover"
                    style={styles.standbyImg}
                  />
                  <View style={styles.camReadyBadge}>
                    <AppIcon name="photo_camera" size={18} color={COLORS.onBrand} />
                  </View>
                </View>
              )}

              <View style={[styles.statusPill, isInvalidFace && styles.statusPillDanger]}>
                <Text
                  style={[
                    TYPO.bodySm,
                    TYPO.tabular,
                    isInvalidFace ? styles.onDangerText : styles.brandContainerText,
                  ]}
                >
                  {verifying
                    ? 'Verifying live photo...'
                    : isInvalidFace
                      ? `Invalid Face • ${matchResult?.scorePct ?? 0}% Match`
                      : hasLiveVideo
                        ? `Live camera ready • ${liveTimeExact}`
                        : cameraBlockedInBrowser
                          ? 'Camera blocked in browser • Check Camera Settings'
                          : `Saved face ready • ${liveTimeExact}`}
                </Text>
              </View>
            </View>
          </>
        )}
      </View>

      {/* Registered Reference Strip */}
      {isFaceReady && profile.registeredFaceDataUrl && !isCompleted ? (
        <View style={[COMMON.cardMd, styles.refStrip]}>
          <View style={styles.refLeft}>
            <Image
              source={{ uri: profile.registeredFaceDataUrl }}
              alt={`Registered Face ID for ${profile.name}`}
              resizeMode="cover"
              style={styles.refAvatar}
            />
            <View style={styles.refTextCol}>
              <Text numberOfLines={1} style={[TYPO.labelMd, styles.onSurfaceText]}>
                Registered Face • {profile.name}
              </Text>
              <Text numberOfLines={1} style={[TYPO.bodySm, styles.mutedText]}>
                Matches face only (any pose, place, dress, lighting)
              </Text>
            </View>
          </View>
          {!hasLiveVideo && !isInvalidFace ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => void connectLiveCamera(true)}
              style={styles.startCamChip}
            >
              <Text style={[TYPO.labelSm, styles.brandText]}>Start Camera</Text>
            </Pressable>
          ) : (
            <View
              style={[
                COMMON.badge,
                isInvalidFace ? styles.badgeDanger : styles.gpsActivePill,
              ]}
            >
              <Text
                style={[
                  TYPO.labelSm,
                  isInvalidFace ? styles.dangerText : styles.onSuccessContainerText,
                ]}
              >
                {isInvalidFace ? 'Invalid' : 'Live Active'}
              </Text>
            </View>
          )}
        </View>
      ) : null}

      {/* Status Banner */}
      <View
        style={[
          styles.bannerCard,
          isCompleted
            ? styles.bannerSuccess
            : isInvalidFace
              ? styles.bannerDanger
              : !isFaceReady
                ? styles.bannerWarning
                : styles.bannerDefault,
        ]}
      >
        <AppIcon
          name={
            isCompleted
              ? 'task_alt'
              : isInvalidFace
                ? 'gpp_bad'
                : !isFaceReady
                  ? 'warning'
                  : 'verified_user'
          }
          size={20}
          color={
            isCompleted
              ? COLORS.success
              : isInvalidFace
                ? COLORS.danger
                : !isFaceReady
                  ? COLORS.warning
                  : COLORS.success
          }
        />
        <View style={styles.bannerTextCol}>
          <Text
            style={[
              TYPO.labelMd,
              isInvalidFace ? styles.dangerTitle : styles.onSurfaceText,
            ]}
          >
            {isCompleted
              ? isCheckIn
                ? `Attendance Marked for ${todayShort}`
                : `Shift Completed for ${todayShort}`
              : isInvalidFace
                ? 'Invalid Face • Does Not Match Registered Staff'
                : !isFaceReady
                  ? 'One-Time Face Registration Needed'
                  : isCheckIn
                    ? 'Live Photo Ready • Check-In Enabled'
                    : 'Live Photo Ready • Shift End Check-Out'}
          </Text>
          <Text style={[TYPO.bodySm, styles.mutedText]}>
            {isCompleted
              ? isCheckIn
                ? `Live face & GPS verified at ${recordedTime}.`
                : `Live face & GPS verified (${recordedDuration}). Switching to Check-In...`
              : isInvalidFace
                ? matchResult?.reason
                : !isFaceReady
                  ? 'Complete one-time live Face Registration first.'
                  : isCheckIn
                    ? `Tap Capture Live Photo & Check-In at ${liveTimeExact}.`
                    : `Tap Capture Live Photo & Check-Out (in at ${shift.checkInTime ?? liveTimeShort}).`}
          </Text>
        </View>
      </View>

      {/* Primary Action Button */}
      {isCompleted ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => navigate(isCheckIn ? 'home' : 'checkin')}
          style={({ pressed }) => [COMMON.primaryBtn, pressed && { opacity: 0.9 }]}
        >
          <AppIcon name={isCheckIn ? 'home' : 'face'} size={20} color={COLORS.onBrand} />
          <Text style={[TYPO.labelLg, styles.onBrandText]}>
            {isCheckIn ? 'Back to Staff Home' : 'Go to Check-In Now'}
          </Text>
        </Pressable>
      ) : !isFaceReady ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => navigate('face-registration')}
          style={({ pressed }) => [COMMON.primaryBtn, pressed && { opacity: 0.9 }]}
        >
          <AppIcon name="photo_camera" size={20} color={COLORS.onBrand} />
          <Text style={[TYPO.labelLg, styles.onBrandText]}>Open Live Face Registration</Text>
        </Pressable>
      ) : isInvalidFace ? (
        <Pressable
          accessibilityRole="button"
          onPress={handleRetakeLivePhoto}
          style={({ pressed }) => [styles.dangerActionBtn, pressed && { opacity: 0.9 }]}
        >
          <AppIcon name="refresh" size={20} color={COLORS.onDanger} />
          <Text style={[TYPO.labelLg, styles.onDangerText]}>
            Invalid Face — Retake Live Photo
          </Text>
        </Pressable>
      ) : (
        <Pressable
          accessibilityRole="button"
          disabled={verifying}
          onPress={() => void handleConfirmLivePunch()}
          style={({ pressed }) => [
            COMMON.primaryBtn,
            verifying && styles.disabledBtn,
            pressed && !verifying && { opacity: 0.9 },
          ]}
        >
          <AppIcon
            name={isCheckIn ? 'photo_camera' : 'logout'}
            size={20}
            color={COLORS.onBrand}
          />
          <Text style={[TYPO.labelLg, styles.onBrandText]}>
            {verifying
              ? 'Verifying Live Photo...'
              : isCheckIn
                ? 'Capture Live Photo & Check-In'
                : 'Capture Live Photo & Check-Out'}
          </Text>
        </Pressable>
      )}

      {/* Manual Regularization & Camera Settings Fallback */}
      <View style={styles.fallbackStrip}>
        <View style={styles.fallbackLeft}>
          <AppIcon name="edit_calendar" size={18} color={COLORS.brand} />
          <Text style={[TYPO.bodySm, styles.mutedText]}>GPS or camera issue?</Text>
        </View>
        <View style={styles.fallbackActions}>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigate('camera-settings')}
            style={styles.fallbackOutlineBtn}
          >
            <Text style={[TYPO.labelSm, styles.brandText]}>Camera Settings</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigate('regularization')}
            style={styles.startCamChip}
          >
            <Text style={[TYPO.labelSm, styles.brandText]}>Request</Text>
          </Pressable>
        </View>
      </View>
    </SubPageShell>
  );
}

const styles = StyleSheet.create({
  geofenceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  geoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  geoIconCircle: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.brandContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  geoTextCol: {
    flex: 1,
    minWidth: 0,
  },
  gpsActivePill: {
    backgroundColor: COLORS.successContainer,
  },
  gpsCompletedPill: {
    backgroundColor: COLORS.success,
  },
  enableGpsBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.default,
    backgroundColor: COLORS.warningContainer,
  },
  viewfinderCard: {
    width: '100%',
    aspectRatio: 1,
    maxHeight: 360,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    borderWidth: 2,
    backgroundColor: COLORS.onBrandContainer,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    position: 'relative',
  },
  viewfinderBrand: {
    borderColor: COLORS.brand,
  },
  viewfinderDanger: {
    borderColor: COLORS.danger,
  },
  centerState: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    maxWidth: 300,
  },
  circleWrap: {
    position: 'relative',
  },
  completedImg: {
    width: 112,
    height: 112,
    borderRadius: RADII.pill,
    borderWidth: 4,
    borderColor: COLORS.successContainer,
  },
  checkBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 32,
    height: 32,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: COLORS.onBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedIconCircle: {
    width: 64,
    height: 64,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.successContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gateIconCircle: {
    width: 64,
    height: 64,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.warningContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBodyText: {
    color: COLORS.brandContainer,
    textAlign: 'center',
  },
  openRegBtn: {
    marginTop: 4,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADII.default,
    backgroundColor: COLORS.onBrand,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(16, 38, 115, 0.25)',
  },
  liveOverlay: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  invalidImg: {
    width: 160,
    height: 160,
    borderRadius: RADII.pill,
    borderWidth: 4,
    borderColor: COLORS.danger,
  },
  invalidBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.danger,
    borderWidth: 2,
    borderColor: COLORS.onBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveOval: {
    width: 160,
    height: 208,
    borderRadius: RADII.pill,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.successContainer,
    backgroundColor: 'rgba(26, 62, 179, 0.15)',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 12,
    paddingHorizontal: 8,
  },
  alignPill: {
    backgroundColor: 'rgba(16, 38, 115, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  standbyImg: {
    width: 160,
    height: 160,
    borderRadius: RADII.pill,
    borderWidth: 4,
    borderColor: COLORS.brandBorder,
  },
  camReadyBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.brand,
    borderWidth: 2,
    borderColor: COLORS.onBrand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPill: {
    backgroundColor: 'rgba(16, 38, 115, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  statusPillDanger: {
    backgroundColor: COLORS.danger,
  },
  refStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  refLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  refAvatar: {
    width: 44,
    height: 44,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.brand,
  },
  refTextCol: {
    flex: 1,
    minWidth: 0,
  },
  startCamChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
  },
  badgeDanger: {
    backgroundColor: COLORS.dangerContainer,
  },
  bannerCard: {
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bannerDefault: {
    borderColor: COLORS.brandBorder,
  },
  bannerSuccess: {
    borderColor: COLORS.success,
  },
  bannerWarning: {
    borderColor: COLORS.warning,
  },
  bannerDanger: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.dangerContainerSoft,
  },
  bannerTextCol: {
    flex: 1,
    gap: 2,
  },
  dangerActionBtn: {
    width: '100%',
    minHeight: 48,
    borderRadius: RADII.default,
    backgroundColor: COLORS.danger,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  fallbackStrip: {
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.md,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  fallbackLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  fallbackActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fallbackOutlineBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.default,
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
  },
  brandText: {
    color: COLORS.brand,
  },
  onBrandText: {
    color: COLORS.onBrand,
  },
  brandContainerText: {
    color: COLORS.brandContainer,
  },
  onSurfaceText: {
    color: COLORS.onSurface,
  },
  mutedText: {
    color: COLORS.onSurfaceVariant,
  },
  onSuccessText: {
    color: COLORS.onSuccess,
  },
  onSuccessContainerText: {
    color: COLORS.onSuccessContainer,
  },
  warningText: {
    color: COLORS.onWarningContainer,
  },
  dangerText: {
    color: COLORS.onDangerContainer,
  },
  dangerTitle: {
    color: COLORS.danger,
  },
  onDangerText: {
    color: COLORS.onDanger,
  },
});
