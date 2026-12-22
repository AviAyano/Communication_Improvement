import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { Face, faces, theme } from '../theme/colors';
import Icon, { IconName } from './Icon';
import T from './T';

const EDGE = 5;

type Props = {
  icon?: IconName;
  label?: string; // shown under or beside the icon
  a11y?: string; // spoken name, when it differs from the label
  face?: Face;
  size?: number; // height of the button face, 56 or more for children
  row?: boolean; // label beside the icon
  selected?: boolean;
  disabled?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};

// A chunky button with a thick lower edge that sinks when pressed, like a toy.
// The movement is the feedback, so no sound or flash is needed.
export default function ToyButton({
  icon,
  label,
  a11y,
  face = 'paper',
  size = 60,
  row,
  selected,
  disabled,
  onPress,
  style,
  children,
}: Props) {
  const c = faces[face];
  const below = label && !row;
  return (
    <View style={[{ alignItems: 'center', opacity: disabled ? 0.4 : 1 }, style]}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={a11y ?? label}
        accessibilityState={{ selected: !!selected, disabled: !!disabled }}
        style={{ alignItems: 'center', alignSelf: row ? 'stretch' : 'center' }}
      >
        {({ pressed }) => (
          <>
            <View
              style={{
                height: size + EDGE,
                alignSelf: 'stretch',
                minWidth: size,
                borderRadius: size * 0.32,
                backgroundColor: c.edge,
              }}
            >
              <View
                style={[
                  styles.face,
                  {
                    height: size,
                    borderRadius: size * 0.32,
                    backgroundColor: c.face,
                    transform: [{ translateY: pressed || selected ? EDGE - 1 : 0 }],
                  },
                  row && styles.row,
                  selected && styles.selected,
                ]}
              >
                {icon ? <Icon name={icon} size={row ? size * 0.55 : size * 0.64} /> : null}
                {children}
                {row && label ? (
                  <T weight="bold" style={{ fontSize: 19 }}>
                    {label}
                  </T>
                ) : null}
              </View>
            </View>
            {below ? (
              <T weight="medium" center style={styles.below}>
                {label}
              </T>
            ) : null}
          </>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  face: { alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'transparent' },
  row: { flexDirection: 'row-reverse', gap: 10, paddingHorizontal: 18 },
  selected: { borderColor: theme.text },
  below: { fontSize: 14, marginTop: 3, lineHeight: 18 },
});
