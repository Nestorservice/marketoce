import * as React from 'react';
import {
  View,
  TouchableOpacity,
  TouchableOpacityProps,
  ViewProps,
  StyleSheet,
  Animated,
  Pressable,
  Dimensions,
} from 'react-native';

const cn = (...args: any[]) => Object.assign({}, ...args);

const HoverCard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isVisible, setVisible] = React.useState(false);
  return (
    <HoverCardContext.Provider value={{ isVisible, setVisible }}>
      {children}
    </HoverCardContext.Provider>
  );
};

interface HoverCardContextType {
  isVisible: boolean;
  setVisible: (visible: boolean) => void;
}
const HoverCardContext = React.createContext<HoverCardContextType>({
  isVisible: false,
  setVisible: () => {},
});

const HoverCardTrigger = React.forwardRef<TouchableOpacity, TouchableOpacityProps>(
  ({ onPress, children, ...props }, ref) => {
    const { setVisible } = React.useContext(HoverCardContext);
    return (
      <TouchableOpacity
        ref={ref}
        onLongPress={() => setVisible(true)}
        activeOpacity={0.7}
        {...props}
      >
        {children}
      </TouchableOpacity>
    );
  }
);
HoverCardTrigger.displayName = 'HoverCardTrigger';

interface HoverCardContentProps extends ViewProps {
  align?: 'center' | 'start' | 'end';
  sideOffset?: number;
}

const HoverCardContent = React.forwardRef<View, HoverCardContentProps>(
  ({ style, children, align = 'center', sideOffset = 4, ...props }, ref) => {
    const { isVisible, setVisible } = React.useContext(HoverCardContext);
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
      center: { left: Dimensions.get('window').width / 2 - 128 },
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
HoverCardContent.displayName = 'HoverCardContent';

const styles = StyleSheet.create({
  content: {
    width: 256,
    padding: 16,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    position: 'absolute',
    zIndex: 50,
  },
});

export { HoverCard, HoverCardTrigger, HoverCardContent };