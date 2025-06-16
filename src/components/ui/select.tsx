import * as React from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  ScrollView,
  FlatList,
  Pressable,
  ViewProps,
  TouchableOpacityProps,
  TextProps,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'; // Using MaterialIcons instead of lucide-react

const cn = (...args: any[]) => Object.assign({}, ...args);

interface SelectProps {
  children: React.ReactNode;
  value?: string;
  onValueChange?: (value: string) => void;
}

const Select: React.FC<SelectProps> = ({ children, value, onValueChange }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  return (
    <SelectContext.Provider value={{ isOpen, setIsOpen, value, onValueChange }}>
      {children}
    </SelectContext.Provider>
  );
};

interface SelectContextType {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  value?: string;
  onValueChange?: (value: string) => void;
}

const SelectContext = React.createContext<SelectContextType>({
  isOpen: false,
  setIsOpen: () => {},
  value: undefined,
  onValueChange: undefined,
});

const SelectGroup: React.FC<ViewProps> = ({ children, ...props }) => (
  <View {...props}>{children}</View>
);

const SelectValue: React.FC<TextProps> = ({ children, style, ...props }) => (
  <Text style={[styles.valueText, style]} {...props}>
    {children}
  </Text>
);

const SelectTrigger = React.forwardRef<TouchableOpacity, TouchableOpacityProps>(
  ({ style, children, ...props }, ref) => {
    const { setIsOpen } = React.useContext(SelectContext);
    return (
      <TouchableOpacity
        ref={ref}
        style={[styles.trigger, style]}
        activeOpacity={0.7}
        onPress={() => setIsOpen(true)}
        {...props}
      >
        {children}
        <MaterialIcons name="keyboard-arrow-down" size={16} color="#6b7280" style={styles.icon} />
      </TouchableOpacity>
    );
  }
);
SelectTrigger.displayName = 'SelectTrigger';

interface SelectScrollButtonProps extends ViewProps {
  direction: 'up' | 'down';
}

const SelectScrollUpButton = React.forwardRef<View, SelectScrollButtonProps>(
  ({ style, direction = 'up', ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.scrollButton, style]}
      {...props}
    >
      <MaterialIcons name="keyboard-arrow-up" size={16} color="#1f2937" />
    </View>
  )
);
SelectScrollUpButton.displayName = 'SelectScrollUpButton';

const SelectScrollDownButton = React.forwardRef<View, SelectScrollButtonProps>(
  ({ style, direction = 'down', ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.scrollButton, style]}
      {...props}
    >
      <MaterialIcons name="keyboard-arrow-down" size={16} color="#1f2937" />
    </View>
  )
);
SelectScrollDownButton.displayName = 'SelectScrollDownButton';

interface SelectContentProps extends ViewProps {
  position?: 'popper' | 'item-aligned';
}

const SelectContent = React.forwardRef<View, SelectContentProps>(
  ({ style, children, position = 'popper', ...props }, ref) => {
    const { isOpen, setIsOpen } = React.useContext(SelectContext);
    const fadeAnim = React.useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
      Animated.timing(fadeAnim, {
        toValue: isOpen ? 1 : 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }, [isOpen]);

    if (!isOpen) return null;

    return (
      <Animated.View
        ref={ref}
        style={[styles.content, position === 'popper' && styles.popper, { opacity: fadeAnim }, style]}
        {...props}
      >
        <SelectScrollUpButton />
        <ScrollView style={styles.viewport}>
          <Pressable onPress={() => setIsOpen(false)}>
            {children}
          </Pressable>
        </ScrollView>
        <SelectScrollDownButton />
      </Animated.View>
    );
  }
);
SelectContent.displayName = 'SelectContent';

const SelectLabel = React.forwardRef<Text, TextProps>(
  ({ style, ...props }, ref) => (
    <Text
      ref={ref}
      style={[styles.label, style]}
      {...props}
    />
  )
);
SelectLabel.displayName = 'SelectLabel';

interface SelectItemProps extends TouchableOpacityProps {
  value: string;
}

const SelectItem = React.forwardRef<TouchableOpacity, SelectItemProps>(
  ({ style, children, value, ...props }, ref) => {
    const { value: selectedValue, onValueChange } = React.useContext(SelectContext);
    const isSelected = selectedValue === value;

    return (
      <TouchableOpacity
        ref={ref}
        style={[styles.item, style]}
        activeOpacity={0.7}
        onPress={() => onValueChange?.(value)}
        {...props}
      >
        <View style={styles.itemIndicator}>
          {isSelected && <MaterialIcons name="check" size={16} color="#1f2937" />}
        </View>
        <Text style={styles.itemText}>{children}</Text>
      </TouchableOpacity>
    );
  }
);
SelectItem.displayName = 'SelectItem';

const SelectSeparator = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View
      ref={ref}
      style={[styles.separator, style]}
      {...props}
    />
  )
);
SelectSeparator.displayName = 'SelectSeparator';

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    height: 40,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#d1d5db', // border-input
    backgroundColor: '#ffffff', // bg-background
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  icon: {
    opacity: 0.5,
  },
  valueText: {
    fontSize: 14,
    color: '#6b7280', // placeholder:text-muted-foreground
  },
  scrollButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  content: {
    zIndex: 50,
    maxHeight: 384, // max-h-96
    minWidth: 128, // min-w-[8rem]
    backgroundColor: '#ffffff', // bg-popover
    borderWidth: 1,
    borderColor: '#d1d5db', // border
    borderRadius: 6,
    shadowColor: '#000', // shadow-md
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  popper: {
    position: 'absolute',
    top: 4, // translate-y-1
  },
  viewport: {
    padding: 4,
  },
  label: {
    paddingVertical: 6,
    paddingLeft: 32,
    paddingRight: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937', // text-popover-foreground
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingLeft: 32,
    paddingRight: 8,
    borderRadius: 4,
  },
  itemIndicator: {
    position: 'absolute',
    left: 8,
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemText: {
    fontSize: 14,
    color: '#1f2937', // text-popover-foreground
  },
  separator: {
    marginHorizontal: -4,
    marginVertical: 4,
    height: 1,
    backgroundColor: '#e5e7eb', // bg-muted
  },
});

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
};