import React, { forwardRef } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

interface CameraVideoViewProps {
  visible?: boolean;
  mirrored?: boolean;
  onReady?: () => void;
  style?: StyleProp<ViewStyle>;
}

export const CameraVideoView = forwardRef<HTMLVideoElement | null, CameraVideoViewProps>(
  function CameraVideoView({ visible = true, mirrored = false, onReady, style }, ref) {
    if (Platform.OS !== 'web') {
      return <View style={[styles.container, style]} />;
    }

    return (
      <View
        pointerEvents={visible ? 'auto' : 'none'}
        style={[styles.container, !visible && styles.hidden, style]}
      >
        {React.createElement('video', {
          ref,
          autoPlay: true,
          playsInline: true,
          muted: true,
          onLoadedMetadata: onReady,
          onPlaying: onReady,
          style: {
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            transform: mirrored ? 'scaleX(-1)' : 'none',
            opacity: visible ? 1 : 0,
            transition: 'opacity 200ms ease',
          },
        })}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  hidden: {
    opacity: 0,
  },
});
