import * as React from 'react';
import { View, TouchableOpacity, StyleSheet, ViewProps, TouchableOpacityProps } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'; // Using MaterialIcons instead of lucide-react

const cn = (...args: any[]) => Object.assign({}, ...args);

interface RadioGroupProps extends ViewProps {
  value?: string;
  onValueChange?: (value: string) => void;
}

const RadioGroup = React.forwardRef<View, RadioGroupProps>(
  ({ style, children, ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.root, style]}
      {...props}
    >
      {children}
    </View>
  )
);
RadioGroup.displayName = 'RadioGroup';

interface RadioGroupItemProps extends TouchableOpacityProps {
  value: string;
}

const RadioGroupItem = React.forwardRef<TouchableOpacity, RadioGroupItemProps>(
  ({ style, value, disabled, onPress, ...props }, ref) => {
    const { value: groupValue, onValueChange } = props as RadioGroupProps;
    const isSelected = groupValue === value;

    return (
      <TouchableOpacity
        ref={ref}
        style={[styles.item, disabled && styles.disabled, style]}
        activeOpacity={0.7}
        disabled={disabled}
        onPress={(e) => {
          onValueChange?.(value);
          onPress?.(e);
        }}
        {...props}
      >
        <View style={[styles.indicator, isSelected && styles.indicatorSelected]}>
          {isSelected && <MaterialIcons name="circle" size={10} color="#3b82f6" />}
        </View>
      </TouchableOpacity>
    );
  }
);
RadioGroupItem.displayName = 'RadioGroupItem';

const styles = StyleSheet.create({
  root: {
    display: 'grid',
    gap: 8,
  },
  item: {
    width: 16,
    height: 16,
    borderRadius: 9999, // rounded-full
    borderWidth: 1,
    borderColor: '#3b82f6', // border-primary
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  indicator: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicatorSelected: {
    backgroundColor: 'transparent',
  },
});

export { RadioGroup, RadioGroupItem };