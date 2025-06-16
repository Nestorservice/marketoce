import * as React from 'react';
import { TextInput, TextInputProps, StyleSheet } from 'react-native';

const cn = (...args: any[]) => Object.assign({}, ...args);

const Input = React.forwardRef<TextInput, TextInputProps>(
  ({ style, ...props }, ref) => {
    return (
      <TextInput
        style={[
          styles.input,
          props.disabled && styles.disabled,
          style,
        ]}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

const styles = StyleSheet.create({
  input: {
    height: 40,
    width: '100%',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    color: '#1f2937',
    shadowColor: '#ffffff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
  },
  disabled: {
    opacity: 0.5,
  },
});

export { Input };