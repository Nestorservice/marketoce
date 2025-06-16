import * as React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';

const cn = (...args: any[]) => Object.assign({}, ...args);

const labelVariants = {
  base: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 16,
  },
};

const Label = React.forwardRef<Text, TextProps>(
  ({ style, ...props }, ref) => {
    return (
      <Text
        ref={ref}
        style={[styles.label, props.disabled && styles.disabled, style]}
        {...props}
      />
    );
  }
);
Label.displayName = 'Label';

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 16,
    color: '#1f2937',
  },
  disabled: {
    opacity: 0.7,
  },
});

export { Label };