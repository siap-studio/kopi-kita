import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { space } from '../lib/theme';
import { Txt } from './ui';

export function ScreenHeader({ eyebrow, title, right }: { eyebrow?: string; title: string; right?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrap, { paddingTop: insets.top + space.lg }]}>
      <View style={{ flex: 1 }}>
        {eyebrow && <Txt variant="eyebrow">{eyebrow}</Txt>}
        <Txt variant="display" style={{ marginTop: eyebrow ? 6 : 0 }}>{title}</Txt>
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: space.xl, paddingBottom: space.md, flexDirection: 'row', alignItems: 'flex-end' },
});
