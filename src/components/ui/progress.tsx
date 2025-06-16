import * as React from 'react';
import { View, StyleSheet, Animated, ViewProps } from 'react-native';

const cn = (...args: any[]) => Object.assign({}, ...args);

interface ProgressProps extends ViewProps {
  value?: number;
}

const Progress = React.forwardRef<View, ProgressProps>(
  ({ style, value = 0, ...props }, ref) => {
    const translateX = React.useRef(new Animated.Value(-100 + value)).current;

    React.useEffect(() => {
      Animated.timing(translateX, {
        toValue: -100 + (value || 0),
        duration: 300,
        useNativeDriver: true,
      }).start();
    }, [value]);

    return (
      <View
        ref={ref}
        style={[styles.root, style]}
        {...props}
      >
        <Animated.View
          style={[
            styles.indicator,
            { transform: [{ translateX: translateX.interpolate({ inputRange: [-100, 0], outputRange: ['-100%', '0%'] }) }] },
          ]}
        />
      </View>
    );
  }
);
Progress.displayName = 'Progress';

const styles = StyleSheet.create({
  root: {
    height: 16,
    width: '100%',
    overflow: 'hidden',
    borderRadius: 9999, // rounded-full
    backgroundColor: '#e5e7eb', // bg-secondary
  },
  indicator: {
    height: '100%',
    width: '100%',
    backgroundColor: '#3b82f6', // bg-primary
    flex: 1,
  },
});

export { Progress };