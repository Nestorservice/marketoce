import React from 'react';
import { TextInput, StyleSheet } from 'react-native';

const cn = (...styles) => {
  return styles.reduce((acc, style) => {
    if (typeof style === 'object' && style !== null) {
      return { ...acc, ...style };
    }
    return acc;
  }, {});
};

export interface TextareaProps
  extends React.ComponentPropsWithoutRef<typeof TextInput> {}

const Textarea = React.forwardRef(
  ({ className, ...props }, ref) => {
    return (
      <TextInput
        style={cn(
          styles.textarea,
          className
        )}
        ref={ref}
        multiline
        textAlignVertical="top"
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';

const styles = StyleSheet.create({
  textarea: {
    minHeight: 80,
    width: '100%',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: '#111827',
    opacity: props => props.disabled ? 0.5 : 1,
  },
});

export { Textarea };