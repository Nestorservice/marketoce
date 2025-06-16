import * as React from 'react';
import { View, TouchableOpacity, StyleSheet, Animated, ViewProps, TouchableOpacityProps } from 'react-native';

const cn = (...args: any[]) => Object.assign({}, ...args);

interface SwitchProps extends TouchableOpacityProps {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

const Switch = React.forwardRef<View, SwitchProps>(
  ({ style, checked = false, onCheckedChange, disabled, ...props }, ref) => {
    const [isChecked, setIsChecked] = React.useState(checked);
    const translateX = React.useRef(new Animated.Value(checked ? 20 : 0)).current;

    React.useEffect(() => {
      setIsChecked(checked);
      Animated.timing(translateX, {
        toValue: checked ? 20 : 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }, [checked]);

    const handlePress = () => {
      const newChecked = !isChecked;
      setIsChecked(newChecked);
      onCheckedChange?.(newChecked);
      Animated.timing(translateX, {
        toValue: newChecked ? 20 : 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    };

    return (
      <TouchableOpacity
        ref={ref}
        style={[
          styles.root,
          isChecked ? styles.checked : styles.unchecked,
          disabled && styles.disabled,
          style,
        ]}
        activeOpacity={1}
        disabled={disabled}
        onPress={handlePress}
        accessibilityRole="switch"
        accessibilityState={{ checked: isChecked, disabled }}
        {...props}
      >
        <Animated.View style={[styles.thumb, { transform: [{ translateX }] }]} />
      </TouchableOpacity>
    );
  }
);
Switch.displayName = 'Switch';

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 44, // w-11
    height: 24, // h-6
    borderRadius: 9999, // rounded-full
    borderWidth: 2,
    borderColor: 'transparent',
    padding: 1,
  },
  checked: {
    backgroundColor: '#3b82f6', // bg-primary
  },
  unchecked: {
    backgroundColor: '#d1d5db', // bg-input
  },
  disabled: {
    opacity: 0.5,
  },
  thumb: {
    width: 20, // w-5
    height: 20, // h-5
    borderRadius: 9999, // rounded-full
    backgroundColor: '#ffffff', // bg-background
    shadowColor: '#000', // shadow-lg
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});

export { Switch };