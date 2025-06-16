import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { cn } from '@/lib/utils';

const toggleVariants = ({ variant = 'default', size = 'default' } = {}) => {
  const baseStyles = {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  };

  const variantStyles = {
    default: {
      backgroundColor: 'transparent',
    },
    outline: {
      borderWidth: 1,
      borderColor: '#d1d5db',
      backgroundColor: 'transparent',
    },
  };

  const sizeStyles = {
    default: { height: 40, paddingHorizontal: 12 },
    sm: { height: 36, paddingHorizontal: 10 },
    lg: { height: 44, paddingHorizontal: 20 },
  };

  return {
    ...baseStyles,
    ...variantStyles[variant],
    ...sizeStyles[size],
  };
};

const Toggle = React.forwardRef(
  ({ className, variant, size, pressed, onPressedChange, disabled, ...props }, ref) => {
    return (
      <TouchableOpacity
        ref={ref}
        style={cn(
          toggleVariants({ variant, size }),
          pressed && styles.toggleActive,
          disabled && styles.toggleDisabled,
          className
        )}
        onPress={() => onPressedChange?.(!pressed)}
        disabled={disabled}
        {...props}
      />
    );
  }
);

Toggle.displayName = 'Toggle';

const styles = StyleSheet.create({
  toggleActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  toggleDisabled: {
    opacity: 0.5,
  },
});

export { Toggle, toggleVariants };