import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { CameraVideoView } from '../components/CameraVideoView';
import { SubPageShell } from '../components/SubPageShell';
import { usePortal } from '../context/PortalContext';
import { COLORS, COMMON, FONTS, RADII, TYPO } from '../theme/rnTheme';
import {
  acquireSharedCameraStream,
  attachStreamToVideo,
  captureVideoFrame,
  hasActiveSharedCameraStream,
  pauseSharedCameraPreview,
  queryBrowserCameraPermission,
} from '../utils/camera';

export function ProfileScreen() {
  const { profile, updateProfile, navigate, signOut, permissions, setPermission, cameraSettings } =
    usePortal();
  const [editOpen, setEditOpen] = useState(false);
  const [liveCameraOpen, setLiveCameraOpen] = useState(false);
  const [hasLiveVideo, setHasLiveVideo] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [connectingCamera, setConnectingCamera] = useState(false);
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [emergencyContact, setEmergencyContact] = useState(profile.emergencyContact);
  const [qualification, setQualification] = useState(profile.qualification);
  const [address, setAddress] = useState(profile.address);
  const [savedToast, setSavedToast] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const shouldMirror = cameraSettings.facingMode === 'user' && cameraSettings.mirrorPreview;

  const closeLiveCamera = useCallback(() => {
    pauseSharedCameraPreview(videoRef.current);
    setLiveCameraOpen(false);
    setHasLiveVideo(false);
    setCameraError(null);
  }, []);

  useEffect(() => {
    return () => {
      pauseSharedCameraPreview(videoRef.current);
    };
  }, []);

  const handleToggleEdit = () => {
    if (!editOpen) {
      setName(profile.name);
      setPhone(profile.phone);
      setEmergencyContact(profile.emergencyContact);
      setQualification(profile.qualification);
      setAddress(profile.address);
      setSavedToast(false);
      setEditOpen(true);
    } else {
      closeLiveCamera();
      setEditOpen(false);
    }
  };

  const avatarPhoto =
    profile.photoDataUrl || (profile.faceEnrolled ? profile.registeredFaceDataUrl : null);

  const handleOpenLiveCamera = async () => {
    setLiveCameraOpen(true);
    setCameraError(null);
    setConnectingCamera(true);
    const camOpts = {
      facingMode: cameraSettings.facingMode,
      deviceId: cameraSettings.deviceId,
    };

    if (!hasActiveSharedCameraStream(camOpts)) {
      const browserState = await queryBrowserCameraPermission();
      if (browserState === 'denied') {
        setConnectingCamera(false);
        setPermission('camera', false);
        setCameraError(
          'Camera permission was denied by the browser. Allow Camera in Camera Settings and retry.',
        );
        return;
      }
    }

    const result = await acquireSharedCameraStream(camOpts);
    setConnectingCamera(false);

    if (result.errorType === 'denied') {
      setPermission('camera', false);
      setCameraError(result.errorMessage);
      return;
    }

    setPermission('camera', true);
    if (result.stream) {
      const ok = await attachStreamToVideo(videoRef.current, result.stream);
      setHasLiveVideo(ok);
    } else {
      setHasLiveVideo(false);
      setCameraError(
        result.errorMessage ?? 'No live camera hardware detected in this browser.',
      );
    }
  };

  const handleCaptureLiveProfilePhoto = () => {
    const liveFrame = captureVideoFrame(videoRef.current, shouldMirror);
    if (!liveFrame) {
      setCameraError('Live camera frame is not ready yet. Please wait a second and try again.');
      return;
    }
    updateProfile({ photoDataUrl: liveFrame, photoCapturedLive: true });
    closeLiveCamera();
  };

  const handleDeleteProfilePhoto = () => {
    updateProfile({ photoDataUrl: null, photoCapturedLive: false });
  };

  const handleSave = () => {
    closeLiveCamera();
    updateProfile({
      name: name.trim() || profile.name,
      phone: phone.trim() || profile.phone,
      emergencyContact: emergencyContact.trim() || profile.emergencyContact,
      qualification: qualification.trim() || profile.qualification,
      address: address.trim() || profile.address,
    });
    setEditOpen(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <SubPageShell title="Staff Profile" subtitle="VKLA Staff Portal" backLabel="Back">
      {/* Identity Card */}
      <View style={[COMMON.cardLg, styles.identityCard]}>
        <View style={styles.identityLeft}>
          <View style={styles.avatarWrap}>
            {avatarPhoto ? (
              <Image
                source={{ uri: avatarPhoto }}
                alt="Staff Photo"
                resizeMode="cover"
                style={styles.avatarPhoto}
              />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={[TYPO.headlineMd, styles.onBrandText]}>{profile.initials}</Text>
              </View>
            )}
            {editOpen ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Capture live profile photo"
                onPress={() => void handleOpenLiveCamera()}
                style={({ pressed }) => [styles.camOverlayBtn, pressed && { opacity: 0.85 }]}
              >
                <AppIcon name="photo_camera" size={15} color={COLORS.brand} />
              </Pressable>
            ) : null}
          </View>

          <View style={styles.identityMeta}>
            <Text numberOfLines={1} style={[TYPO.headlineMd, styles.brandText]}>
              {profile.name}
            </Text>
            <Text numberOfLines={1} style={[TYPO.bodySm, styles.mutedText]}>
              {profile.role}
            </Text>
            <Text numberOfLines={1} style={[TYPO.monoSm, styles.brandText]}>
              ID: {profile.staffId} • Medavakkam Centre
            </Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={handleToggleEdit}
          style={({ pressed }) => [styles.editToggleBtn, pressed && { opacity: 0.85 }]}
        >
          <AppIcon name={editOpen ? 'close' : 'edit'} size={16} color={COLORS.brand} />
          <Text style={[TYPO.labelSm, styles.brandText]}>{editOpen ? 'Close' : 'Edit'}</Text>
        </Pressable>
      </View>

      {savedToast && !editOpen ? (
        <View style={styles.toastBox}>
          <AppIcon name="check_circle" size={18} color={COLORS.onSuccessContainer} />
          <Text style={[TYPO.bodySm, styles.toastText]}>
            Profile details updated successfully.
          </Text>
        </View>
      ) : null}

      {/* Edit Profile Information Form */}
      {editOpen ? (
        <View style={[COMMON.cardLg, styles.editCard]}>
          <View style={styles.editHeader}>
            <Text style={[TYPO.titleMd, styles.brandText]}>Edit Profile</Text>
            <View style={styles.editHeaderActions}>
              {profile.photoDataUrl ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={handleDeleteProfilePhoto}
                  style={({ pressed }) => [styles.deletePhotoBtn, pressed && { opacity: 0.85 }]}
                >
                  <AppIcon name="delete" size={15} color={COLORS.onDangerContainer} />
                  <Text style={[TYPO.labelSm, styles.deletePhotoText]}>Delete Photo</Text>
                </Pressable>
              ) : null}
              <Pressable
                accessibilityRole="button"
                onPress={() => void handleOpenLiveCamera()}
                style={({ pressed }) => [styles.livePhotoBtn, pressed && { opacity: 0.85 }]}
              >
                <AppIcon name="photo_camera" size={15} color={COLORS.brand} />
                <Text style={[TYPO.labelSm, styles.brandText]}>Live Photo</Text>
              </Pressable>
            </View>
          </View>

          {liveCameraOpen ? (
            <View style={styles.cameraPanel}>
              <View style={styles.cameraBox}>
                <CameraVideoView
                  ref={videoRef}
                  visible={hasLiveVideo}
                  mirrored={shouldMirror}
                  onReady={() => setHasLiveVideo(true)}
                />
                {!hasLiveVideo ? (
                  <View style={styles.cameraPlaceholder}>
                    <AppIcon name="photo_camera" size={30} color={COLORS.onBrand} />
                    <Text style={[TYPO.bodySm, styles.cameraPlaceholderText]}>
                      {connectingCamera
                        ? 'Starting live camera...'
                        : cameraError ?? 'Camera preview unavailable'}
                    </Text>
                  </View>
                ) : null}
              </View>

              {cameraError ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => navigate('camera-settings')}
                  style={styles.camSettingsLinkBtn}
                >
                  <Text style={[TYPO.labelSm, styles.brandText]}>Open Camera Settings</Text>
                </Pressable>
              ) : null}

              <View style={styles.twoCol}>
                <Pressable
                  accessibilityRole="button"
                  onPress={closeLiveCamera}
                  style={({ pressed }) => [styles.cancelCamBtn, pressed && { opacity: 0.85 }]}
                >
                  <Text style={[TYPO.labelMd, styles.onSurfaceText]}>Cancel</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={!hasLiveVideo}
                  onPress={handleCaptureLiveProfilePhoto}
                  style={({ pressed }) => [
                    styles.captureCamBtn,
                    !hasLiveVideo && styles.disabledBtn,
                    pressed && hasLiveVideo && { opacity: 0.9 },
                  ]}
                >
                  <Text style={[TYPO.labelMd, styles.onBrandText]}>Capture Live Photo</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          <View style={styles.formGap}>
            <View style={styles.fieldGroup}>
              <Text style={[TYPO.labelSm, styles.onSurfaceText]}>Full Name</Text>
              <TextInput value={name} onChangeText={setName} style={COMMON.input} />
            </View>

            <View style={styles.twoCol}>
              <View style={styles.colHalf}>
                <Text style={[TYPO.labelSm, styles.onSurfaceText]}>Contact Number</Text>
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  style={styles.monoInput}
                />
              </View>
              <View style={styles.colHalf}>
                <Text style={[TYPO.labelSm, styles.onSurfaceText]}>Emergency Contact</Text>
                <TextInput
                  value={emergencyContact}
                  onChangeText={setEmergencyContact}
                  keyboardType="phone-pad"
                  style={styles.monoInput}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[TYPO.labelSm, styles.onSurfaceText]}>Qualification</Text>
              <TextInput
                value={qualification}
                onChangeText={setQualification}
                style={COMMON.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[TYPO.labelSm, styles.onSurfaceText]}>Residential Address</Text>
              <TextInput value={address} onChangeText={setAddress} style={COMMON.input} />
            </View>

            <Pressable
              accessibilityRole="button"
              onPress={handleSave}
              style={({ pressed }) => [
                COMMON.primaryBtn,
                styles.saveBtn,
                pressed && { opacity: 0.9 },
              ]}
            >
              <AppIcon name="save" size={18} color={COLORS.onBrand} />
              <Text style={[TYPO.labelLg, styles.onBrandText]}>Save Changes</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* Biometric & Permissions Quick Links */}
      <View style={COMMON.cardLg}>
        <Text style={[TYPO.titleMd, styles.brandText]}>Attendance &amp; Verification</Text>

        <View style={[styles.settingRow, styles.rowDivider]}>
          <View style={styles.settingLeft}>
            {profile.faceEnrolled && profile.registeredFaceDataUrl ? (
              <Image
                source={{ uri: profile.registeredFaceDataUrl }}
                alt="Saved Face ID"
                resizeMode="cover"
                style={styles.faceThumb}
              />
            ) : (
              <AppIcon name="face" size={20} color={COLORS.brand} />
            )}
            <View style={styles.settingTextCol}>
              <Text style={[TYPO.labelLg, styles.onSurfaceText]}>Face ID Enrollment</Text>
              <Text numberOfLines={1} style={[TYPO.bodySm, styles.mutedText]}>
                {profile.faceRegisteredAt}
              </Text>
            </View>
          </View>

          <View style={styles.settingActions}>
            <View
              style={[
                COMMON.badge,
                profile.faceEnrolled ? styles.badgeSuccess : styles.badgeWarning,
              ]}
            >
              <Text
                style={[
                  TYPO.labelSm,
                  profile.faceEnrolled ? styles.badgeSuccessText : styles.badgeWarningText,
                ]}
              >
                {profile.faceEnrolled ? 'Saved' : 'Not Set'}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigate('face-registration')}
              style={({ pressed }) => [styles.actionChipBtn, pressed && { opacity: 0.85 }]}
            >
              <Text style={[TYPO.labelSm, styles.brandText]}>
                {profile.faceEnrolled ? 'Update' : 'Register'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={[styles.settingRow, styles.rowDivider]}>
          <View style={styles.settingLeft}>
            <AppIcon name="photo_camera" size={20} color={COLORS.brand} />
            <View style={styles.settingTextCol}>
              <Text style={[TYPO.labelLg, styles.onSurfaceText]}>Camera Settings</Text>
              <Text style={[TYPO.bodySm, styles.mutedText]}>
                Lens, live preview &amp;{' '}
                {permissions.camera ? 'Camera Approved' : 'Permission Needed'}
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigate('camera-settings')}
            style={({ pressed }) => [styles.actionChipBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={[TYPO.labelSm, styles.brandText]}>Settings</Text>
          </Pressable>
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingLeft}>
            <AppIcon name="my_location" size={20} color={COLORS.brand} />
            <View style={styles.settingTextCol}>
              <Text style={[TYPO.labelLg, styles.onSurfaceText]}>
                Camera &amp; GPS Permissions
              </Text>
              <Text style={[TYPO.bodySm, styles.mutedText]}>
                Medavakkam 50m geofence •{' '}
                {permissions.camera && permissions.gps ? 'All Allowed' : 'Needs Review'}
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigate('permissions')}
            style={({ pressed }) => [styles.actionChipBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={[TYPO.labelSm, styles.brandText]}>Manage</Text>
          </Pressable>
        </View>
      </View>

      {/* Assigned Batches & Additional Information */}
      <View style={COMMON.cardLg}>
        <Text style={[TYPO.titleMd, styles.brandText]}>Employment &amp; Additional Info</Text>
        <View style={[styles.infoRow, styles.infoDivider]}>
          <Text style={[TYPO.bodySm, styles.mutedText]}>Official Email</Text>
          <Text style={[TYPO.monoSm, styles.onSurfaceText]}>{profile.email}</Text>
        </View>
        <View style={[styles.infoRow, styles.infoDivider]}>
          <Text style={[TYPO.bodySm, styles.mutedText]}>Mobile</Text>
          <Text style={[TYPO.monoSm, styles.onSurfaceText]}>{profile.phone}</Text>
        </View>
        <View style={[styles.infoRow, styles.infoDivider]}>
          <Text style={[TYPO.bodySm, styles.mutedText]}>Emergency</Text>
          <Text style={[TYPO.monoSm, styles.onSurfaceText]}>{profile.emergencyContact}</Text>
        </View>
        <View style={[styles.infoRow, styles.infoDivider]}>
          <Text style={[TYPO.bodySm, styles.mutedText]}>Qualification</Text>
          <Text style={[TYPO.bodySm, styles.infoRightText]}>{profile.qualification}</Text>
        </View>
        <View style={[styles.infoRow, styles.infoDivider]}>
          <Text style={[TYPO.bodySm, styles.mutedText]}>Joined VKLA</Text>
          <Text style={[TYPO.monoSm, styles.onSurfaceText]}>{profile.joinedDate}</Text>
        </View>
        <View style={[styles.infoRow, styles.infoDivider]}>
          <Text style={[TYPO.bodySm, styles.mutedText]}>Assigned Batches</Text>
          <Text style={[TYPO.labelSm, styles.brandRightText]}>{profile.assignedBatches}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={[TYPO.bodySm, styles.mutedText]}>Payroll Account</Text>
          <Text style={[TYPO.monoSm, styles.onSurfaceText]}>{profile.payrollAccount}</Text>
        </View>
      </View>

      {/* Sign Out Button */}
      <Pressable
        accessibilityRole="button"
        onPress={signOut}
        style={({ pressed }) => [styles.signOutBtn, pressed && { opacity: 0.9 }]}
      >
        <AppIcon name="logout" size={20} color={COLORS.onDangerContainer} />
        <Text style={[TYPO.labelLg, styles.deletePhotoText]}>Sign Out</Text>
      </Pressable>
    </SubPageShell>
  );
}

const styles = StyleSheet.create({
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  identityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
    minWidth: 0,
  },
  avatarWrap: {
    position: 'relative',
  },
  avatarPhoto: {
    width: 64,
    height: 64,
    borderRadius: RADII.pill,
    borderWidth: 2,
    borderColor: COLORS.brand,
  },
  avatarFallback: {
    width: 64,
    height: 64,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.brand,
    borderWidth: 2,
    borderColor: COLORS.brandBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  camOverlayBtn: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 28,
    height: 28,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityMeta: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  editToggleBtn: {
    minHeight: 36,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  toastBox: {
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
  toastText: {
    color: COLORS.onSuccessContainer,
    flex: 1,
  },
  editCard: {
    borderColor: COLORS.brand,
  },
  editHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant,
  },
  editHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  deletePhotoBtn: {
    minHeight: 34,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.default,
    backgroundColor: COLORS.dangerContainer,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deletePhotoText: {
    color: COLORS.onDangerContainer,
  },
  livePhotoBtn: {
    minHeight: 34,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cameraPanel: {
    backgroundColor: COLORS.surfaceLow,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    borderRadius: RADII.md,
    padding: 12,
    gap: 10,
  },
  cameraBox: {
    width: '100%',
    aspectRatio: 1,
    maxHeight: 260,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    backgroundColor: COLORS.onBrandContainer,
    borderWidth: 1,
    borderColor: COLORS.brand,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cameraPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 8,
  },
  cameraPlaceholderText: {
    color: COLORS.brandContainer,
    textAlign: 'center',
  },
  camSettingsLinkBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  colHalf: {
    flex: 1,
    gap: 4,
  },
  cancelCamBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: RADII.default,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureCamBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: {
    opacity: 0.5,
  },
  formGap: {
    gap: 12,
  },
  fieldGroup: {
    gap: 4,
  },
  monoInput: {
    width: '100%',
    minHeight: 42,
    borderRadius: RADII.default,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontFamily: FONTS.mono,
    fontSize: 12,
    color: COLORS.onSurface,
  },
  saveBtn: {
    minHeight: 44,
    paddingVertical: 10,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 6,
  },
  rowDivider: {
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  settingTextCol: {
    flex: 1,
    minWidth: 0,
  },
  faceThumb: {
    width: 40,
    height: 40,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.brand,
  },
  settingActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionChipBtn: {
    minHeight: 32,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeSuccess: {
    backgroundColor: COLORS.successContainer,
  },
  badgeSuccessText: {
    color: COLORS.onSuccessContainer,
  },
  badgeWarning: {
    backgroundColor: COLORS.warningContainer,
  },
  badgeWarningText: {
    color: COLORS.onWarningContainer,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: 5,
  },
  infoDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.outlineVariant,
  },
  infoRightText: {
    color: COLORS.onSurface,
    textAlign: 'right',
    flexShrink: 1,
  },
  brandRightText: {
    color: COLORS.brand,
    textAlign: 'right',
    flexShrink: 1,
  },
  signOutBtn: {
    width: '100%',
    minHeight: 46,
    borderRadius: RADII.default,
    backgroundColor: COLORS.dangerContainer,
    borderWidth: 1,
    borderColor: COLORS.danger,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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
});
