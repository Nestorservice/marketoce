import React, { useContext } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { cn } from '@/lib/utils';

const toggleVariants = (props) => {
  const { variant = 'default', size = 'default' } = props || {};

  const baseStyles = {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  };

  const variantStyles = {
    default: {
      borderColor: '#e5e7eb',
      backgroundColor: '#ffffff',
      color: '#111827',
    },
    outline: {
      borderColor: '#e5e7eb',
      backgroundColor: 'transparent',
      color: '#111827',
    },
  };

  const sizeStyles = {
    default: { height: 40, minWidth: 40 },
    sm: { height: 32, minWidth: 32 },
    lg: { height: 48, minWidth: 48 },
  };

  return {
    ...baseStyles,
    ...variantStyles[variant],
    ...sizeStyles[size],
  };
};

const ToggleGroupContext = React.createContext({
  size: 'default',
  variant: 'default',
});

const ToggleGroup = React.forwardRef(
  ({ className, variant, size, children, onValueChange, value, type = 'single', ...props }, ref) => {
    const [selectedValue, setSelectedValue] = React.useState(type === 'multiple' ? value || [] : value || '');

    const handleValueChange = (newValue) => {
      if (type === 'multiple') {
        const newValues = selectedValue.includes(newValue)
          ? selectedValue.filter((v) => v !== newValue)
          : [...selectedValue, newValue];
        setSelectedValue(newValues);
        onValueChange?.(newValues);
      } else {
        setSelectedValue(newValue);
        onValueChange?.(newValue);
      }
    };

    return (
      <View
        ref={ref}
        style={cn(styles.toggleGroup, className)}
        {...props}
      >
        <ToggleGroupContext.Provider value={{ variant, size, selectedValue, handleValueChange, type }}>
          {children}
        </ToggleGroupContext.Provider>
      </View>
    );
  }
);
ToggleGroup.displayName = 'ToggleGroup';

const ToggleGroupItem = React.forwardRef(
  ({ className, children, variant, size, value, ...props }, ref) => {
    const { variant: contextVariant, size: contextSize, selectedValue, handleValueChange, type } = useContext(ToggleGroupContext);
    const isSelected = type === 'multiple' ? selectedValue.includes(value) : selectedValue === value;

    return (
      <TouchableOpacity
        ref={ref}
        style={cn(
          toggleVariants({ variant: contextVariant || variant, size: contextSize || size }),
          isSelected && styles.toggleActive,
          className
        )}
        onPress={() => handleValueChange(value)}
        {...props}
      >
        <Text style={cn(styles.toggleText, isSelected && styles.toggleTextActive)}>
          {children}
        </Text>
      </TouchableOpacity>
    );
  }
);
ToggleGroupItem.displayName = 'ToggleGroupItem';

const styles = StyleSheet.create({
  toggleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  toggleActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
    color: '#ffffff',
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  toggleTextActive: {
    color: '#ffffff',
  },
});

export { ToggleGroup, ToggleGroupItem };