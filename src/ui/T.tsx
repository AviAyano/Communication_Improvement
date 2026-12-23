import React from 'react';
import { StyleSheet, Text, TextProps } from 'react-native';
import { theme } from '../theme/colors';

// Fredoka: a rounded typeface with full Hebrew letters, bundled in the app (works offline).
export const fonts = { regular: 'Fredoka_400Regular', medium: 'Fredoka_500Medium', bold: 'Fredoka_600SemiBold' };

/** Text in the app's typeface. Hebrew, so it aligns right unless centred. */
export default function T({
  weight = 'regular',
  center,
  style,
  ...rest
}: TextProps & { weight?: keyof typeof fonts; center?: boolean }) {
  return <Text {...rest} style={[styles.base, { fontFamily: fonts[weight] }, center && { textAlign: 'center' }, style]} />;
}

const styles = StyleSheet.create({ base: { color: theme.text, textAlign: 'right', fontSize: 17, writingDirection: 'rtl' } });
