import * as React from 'react';
import {
  View,
  TouchableOpacity,
  ViewProps,
  StyleSheet,
  Animated,
  Dimensions,
  Pressable,
  TouchableOpacityProps,
} from 'react-native';

const cn = (...args: any[]) => Object.assign({}, ...args);

interface PopoverProps {
  children: React.ReactNode;
}

const Popover: React.FC<PopoverProps> = ({ children }) => {
  const [isVisible, setVisible] = React.useState(false);
  return (
    <PopoverContext.Provider value={{ isVisible, setVisible }}>
      {children}
    </PopoverContext.Provider>
  );
};

interface PopoverContextType {
  isVisible: boolean;
  setVisible: (visible: boolean) => void;
}

const PopoverContext = React.createContext<PopoverContextType>({
  isVisible: false,
  setVisible: () => {},
});

const PopoverTrigger = React.forwardRef<TouchableOpacity, TouchableOpacityProps>(
  ({ children, onPress, ...props }, ref) => {
    const { setVisible } = React.useContext(PopoverContext);
    return (
      <TouchableOpacity
        ref={ref}
        onPress={(e) => {
          setVisible(true);
          onPress?.(e);
        }}
        activeOpacity={0.7}
        {...props}
      >
        {children}
      </TouchableOpacity>
    );
  }
);
PopoverTrigger.displayName = 'PopoverTrigger';

interface PopoverContentProps extends ViewProps {
  align?: 'center' | 'start' | 'end';
  sideOffset?: number;
}

const PopoverContent = React.forwardRef<View, PopoverContentProps>(
  ({ style, children, align = 'center', sideOffset = 4, ...props }, ref) => {
    const { isVisible, setVisible } = React.useContext(PopoverContext);
    const fadeAnim = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
      Animated.timing(fadeAnim, {
        toValue: isVisible ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }, [isVisible, fadeAnim]);

    if (!isVisible) return null;

    const alignStyles = {
      start: { left: 0 },
      center: { left: Dimensions.get('window').width / 2 - 144 }, // w-72 = 288px, so half is 144
      end: { right: 0 },
    };

    return (
      <Animated.View
        ref={ref}
        style={[styles.content, { opacity: fadeAnim, marginTop: sideOffset }, alignStyles[align], style]}
        {...props}
      >
        <Pressable onPress={() => setVisible(false)}>
          {children}
        </Pressable>
      </Animated.View>
    );
  }
);
PopoverContent.displayName = 'PopoverContent';

const styles = StyleSheet.create({
  content: {
    width: 288, // w-72
    padding: 16, // p-4
    backgroundColor: '#ffffff', // bg-popover
    borderWidth: 1, // border
    borderColor: '#d1d5db', // border color
    borderRadius: 6, // rounded-md
    shadowColor: '#000', // shadow-md
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5, // Android shadow
    position: 'absolute',
    zIndex: 50,
  },
});

export { Popover, PopoverTrigger, PopoverContent };