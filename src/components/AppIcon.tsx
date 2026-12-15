import React from 'react';
import { Platform, StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

interface AppIconProps {
  name: string;
  size?: number;
  color?: string;
  filled?: boolean;
  style?: StyleProp<TextStyle>;
}

export function AppIcon({
  name,
  size = 20,
  color = '#1A3EB3',
  filled = false,
  style,
}: AppIconProps) {
  const webFontSettings =
    Platform.OS === 'web'
      ? ({
          fontVariationSettings: filled
            ? '"FILL" 1, "wght" 600, "GRAD" 0, "opsz" 24'
            : '"FILL" 0, "wght" 400, "GRAD" 0, "opsz" 24',
        } as unknown as TextStyle)
      : undefined;

  return (
    <Text
      accessible={false}
      style={[
        styles.icon,
        {
          fontSize: size,
          lineHeight: size,
          width: size,
          height: size,
          color,
        },
        webFontSettings,
        style,
      ]}
    >
      {name}
    </Text>
  );
}

const styles = StyleSheet.create({
  icon: {
    fontFamily: '"Material Symbols Outlined"',
    fontWeight: '400',
    fontStyle: 'normal',
    textAlign: 'center',
    includeFontPadding: false,
    userSelect: 'none',
    overflow: 'hidden',
  },
});
