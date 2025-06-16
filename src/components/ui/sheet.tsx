import * as React from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Modal,
  Pressable,
  ViewProps,
  TouchableOpacityProps,
  TextProps,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'; // Using MaterialIcons instead of lucide-react

const cn = (...args: any[]) => Object.assign({}, ...args);

const sheetVariants = {
  top: {
    top: 0,
    left: 0,
    right: 0,
    borderBottomWidth: 1,
    borderColor: '#d1d5db',
    transform: [{ translateY: -Dimensions.get('window').height }],
    openTransform: [{ translateY: 0 }],
    closeTransform: [{ translateY: -Dimensions.get('window').height }],
  },
  bottom: {
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderColor: '#d1d5db',
    transform: [{ translateY: Dimensions.get('window').height }],
    openTransform: [{ translateY: 0 }],
    closeTransform: [{ translateY: Dimensions.get('window').height }],
  },
  left: {
    top: 0,
    bottom: 0,
    left: 0,
    width: Dimensions.get('window').width * 0.75,
    maxWidth: 384, // sm:max-w-sm
    borderRightWidth: 1,
    borderColor: '#d1d5db',
    transform: [{ translateX: -Dimensions.get('window').width }],
    openTransform: [{ translateX: 0 }],
    closeTransform: [{ translateX: -Dimensions.get('window').width }],
  },
  right: {
    top: 0,
    bottom: 0,
    right: 0,
    width: Dimensions.get('window').width * 0.75,
    maxWidth: 384, // sm:max-w-sm
    borderLeftWidth: 1,
    borderColor: '#d1d5db',
    transform: [{ translateX: Dimensions.get('window').width }],
    openTransform: [{ translateX: 0 }],
    closeTransform: [{ translateX: Dimensions.get('window').width }],
  },
};

interface SheetProps {
  children: React.ReactNode;
}

const Sheet: React.FC<SheetProps> = ({ children }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  return (
    <SheetContext.Provider value={{ isOpen, setIsOpen }}>
      {children}
    </SheetContext.Provider>
  );
};

interface SheetContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const SheetContext = React.createContext<SheetContextType>({
  isOpen: false,
  setIsOpen: () => {},
});

const SheetTrigger = React.forwardRef<TouchableOpacity, TouchableOpacityProps>(
  ({ children, onPress, ...props }, ref) => {
    const { setIsOpen } = React.useContext(SheetContext);
    return (
      <TouchableOpacity
        ref={ref}
        onPress={(e) => {
          setIsOpen(true);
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
SheetTrigger.displayName = 'SheetTrigger';

const SheetClose = React.forwardRef<TouchableOpacity, TouchableOpacityProps>(
  ({ children, onPress, ...props }, ref) => {
    const { setIsOpen } = React.useContext(SheetContext);
    return (
      <TouchableOpacity
        ref={ref}
        onPress={(e) => {
          setIsOpen(false);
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
SheetClose.displayName = 'SheetClose';

const SheetPortal: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>;

const SheetOverlay = React.forwardRef/View, ViewProps>(
  ({ style, ...props }, ref) => {
    const { isOpen } = React.useContext(SheetContext);
    const fadeAnim = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
      Animated.timing(fadeAnim, {
        toValue: isOpen ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }, [isOpen]);

    if (!isOpen) return null;

    return (
      <Animated.View
        ref={ref}
        style={[styles.overlay, { opacity: fadeAnim }, style]}
        {...props}
      />
    );
  }
);
SheetOverlay.displayName = 'SheetOverlay';

interface SheetContentProps extends ViewProps {
  side?: 'top' | 'bottom' | 'left' | 'right';
}

const SheetContent = React.forwardRef<View, SheetContentProps>(
  ({ side = 'right', style, children, ...props }, ref) => {
    const { isOpen, setIsOpen } = React.useContext(SheetContext);
    const translateAnim = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
      Animated.timing(translateAnim, {
        toValue: isOpen ? 1 : 0,
        duration: isOpen ? 500 : 300,
        useNativeDriver: true,
      }).start();
    }, [isOpen]);

    if (!isOpen) return null;

    const variantStyles = sheetVariants[side];
    const transform = [
      {
        [side === 'top' || side === 'bottom' ? 'translateY' : 'translateX']: translateAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [
            side === 'top' || side === 'left' ? -Dimensions.get('window')[side === 'top' ? 'height' : 'width'] : Dimensions.get('window')[side === 'bottom' ? 'height' : 'width'],
            0,
          ],
        }),
      },
    ];

    return (
      <Modal visible={isOpen} transparent animationType="none">
        <SheetOverlay />
        <Animated.View
          ref={ref}
          style={[styles.content, variantStyles, { transform }, style]}
          {...props}
        >
          {children}
          <SheetClose style={styles.closeButton}>
            <MaterialIcons name="close" size={16} color="#1f2937" />
            <Text style={styles.srOnly}>Close</Text>
          </SheetClose>
        </Animated.View>
      </Modal>
    );
  }
);
SheetContent.displayName = 'SheetContent';

const SheetHeader = ({ style, ...props }: ViewProps) => (
  <View style={[styles.header, style]} {...props} />
);
SheetHeader.displayName = 'SheetHeader';

const SheetFooter = ({ style, ...props }: ViewProps) => (
  <View style={[styles.footer, style]} {...props} />
);
SheetFooter.displayName = 'SheetFooter';

const SheetTitle = React.forwardRef<Text, TextProps>(
  ({ style, ...props }, ref) => (
    <Text ref={ref} style={[styles.title, style]} {...props} />
  )
);
SheetTitle.displayName = 'SheetTitle';

const SheetDescription = React.forwardRef<Text, TextProps>(
  ({ style, ...props }, ref) => (
    <Text ref={ref} style={[styles.description, style]} {...props} />
  )
);
SheetDescription.displayName = 'SheetDescription';

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)', // bg-black/80
    zIndex: 50,
  },
  content: {
    position: 'absolute',
    zIndex: 50,
    padding: 24, // p-6
    backgroundColor: '#ffffff', // bg-background
    shadowColor: '#000', // shadow-lg
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    top: 16,
    borderRadius: 4,
    opacity: 0.7,
    padding: 4,
    backgroundColor: '#e5e7eb', // data-[state=open]:bg-secondary
  },
  header: {
    flexDirection: 'column',
    gap: 8,
    alignItems: 'center',
  },
  footer: {
    flexDirection: 'column-reverse',
    gap: 8,
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937', // text-foreground
  },
  description: {
    fontSize: 14,
    color: '#6b7280', // text-muted-foreground
  },
  srOnly: {
    position: 'absolute',
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: 'hidden',
  },
});

export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
};