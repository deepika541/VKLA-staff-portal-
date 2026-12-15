import { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { VKLA_LOGO_URL } from '../data/initialData';
import { COLORS, FONTS, RADII } from '../theme/rnTheme';

interface BrandLogoProps {
  size?: number;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  alt?: string;
}

export function BrandLogo({
  size = 32,
  style,
  imageStyle,
  alt = 'VKLA Academy Logo',
}: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <View
        accessibilityRole="image"
        accessibilityLabel={alt}
        style={[
          styles.fallback,
          { width: size, height: size },
          style,
        ]}
      >
        <Text style={styles.fallbackText}>VKLA</Text>
      </View>
    );
  }

  return (
    <View style={[styles.frame, { width: size, height: size }, style]}>
      <Image
        source={{ uri: VKLA_LOGO_URL }}
        alt={alt}
        accessibilityLabel={alt}
        resizeMode="contain"
        onError={() => setFailed(true)}
        style={[styles.image, imageStyle]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    borderRadius: RADII.default,
    backgroundColor: COLORS.surfaceCard,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    borderRadius: RADII.default,
    backgroundColor: COLORS.brandContainer,
    borderWidth: 1,
    borderColor: COLORS.brandBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    fontFamily: FONTS.display,
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: -0.3,
    color: COLORS.brand,
  },
});
