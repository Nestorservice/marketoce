import * as React from 'react';
import { View, StyleSheet, ViewProps } from 'react-native';

const cn = (...args: any[]) => Object.assign({}, ...args);

interface SeparatorProps extends ViewProps {
  orientation?: 'horizontal' | 'vertical';
  decorative?: boolean;
}

const Separator = React.forwardRef<View, SeparatorProps>(
  ({ style, orientation = 'horizontal', decorative = true, ...props }, ref) => (
    <View
      ref={ref}
      style={[
        styles.separator,
        orientation === 'horizontal' ? styles.horizontal : styles.vertical,
        style,
      ]}
      accessibilityElementsHidden={decorative}
      {...props}
    />
  )
);
Separator.displayName = 'Separator';

const styles = StyleSheet.create({
  separator: {
    backgroundColor: '#d1d5db', // bg-border
  },
  horizontal: {
    height: 1,
    width: '100%',
  },
  vertical: {
    width: 1,
    height: '100%',
  },
});

export { Separator };