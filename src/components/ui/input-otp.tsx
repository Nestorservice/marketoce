import * as React from 'react';
import {
  View,
  TextInput,
  TextInputProps,
  ViewProps,
  StyleSheet,
  Animated,
  Text,
} from 'react-native';

// Simulating input-otp context for React Native
interface OTPInputContextType {
  slots: Array<{ char: string | null; hasFakeCaret: boolean; isActive: boolean }>;
}
const OTPInputContext = React.createContext<OTPInputContextType>({
  slots: [],
});

// Utility function to merge styles
const cn = (...args: any[]) => Object.assign({}, ...args);

interface InputOTPProps extends TextInputProps {
  containerClassName?: string;
}

const InputOTP = React.forwardRef<TextInput, InputOTPProps>(
  ({ containerClassName, style, ...props }, ref) => {
    const [value, setValue] = React.useState('');
    const [slots, setSlots] = React.useState<
      Array<{ char: string | null; hasFakeCaret: boolean; isActive: boolean }>
    >(
      Array(props.maxLength || 6).fill({
        char: null,
        hasFakeCaret: false,
        isActive: false,
      })
    );

    React.useEffect(() => {
      const newSlots = Array(props.maxLength || 6)
        .fill(null)
        .map((_, index) => ({
          char: value[index] || null,
          hasFakeCaret: index === value.length && !props.disabled,
          isActive: index === value.length && !props.disabled,
        }));
      setSlots(newSlots);
    }, [value, props.disabled, props.maxLength]);

    return (
      <OTPInputContext.Provider value={{ slots }}>
        <View style={cn(styles.container, containerClassName)}>
          <TextInput
            ref={ref}
            style={[styles.input, props.disabled && styles.disabled, style]}
            onChangeText={setValue}
            keyboardType="numeric"
            maxLength={props.maxLength || 6}
            {...props}
          />
        </View>
      </OTPInputContext.Provider>
    );
  }
);
InputOTP.displayName = 'InputOTP';

const InputOTPGroup = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View ref={ref} style={[styles.group, style]} {...props} />
  )
);
InputOTPGroup.displayName = 'InputOTPGroup';

interface InputOTPSlotProps extends ViewProps {
  index: number;
}

const InputOTPSlot = React.forwardRef<View, InputOTPSlotProps>(
  ({ index, style, ...props }, ref) => {
    const { slots } = React.useContext(OTPInputContext);
    const { char, hasFakeCaret, isActive } = slots[index] || {
      char: null,
      hasFakeCaret: false,
      isActive: false,
    };
    const blinkAnim = React.useRef(new Animated.Value(1)).current;

    React.useEffect(() => {
      if (hasFakeCaret) {
        Animated.loop(
          Animated.sequence([
            Animated.timing(blinkAnim, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }),
            Animated.timing(blinkAnim, {
              toValue: 1,
              duration: 500,
              useNativeDriver: true,
            }),
          ])
        ).start();
      }
    }, [hasFakeCaret]);

    return (
      <View
        ref={ref}
        style={[
          styles.slot,
          isActive && styles.active,
          index === 0 && styles.first,
          index === (slots.length - 1) && styles.last,
          style,
        ]}
        {...props}
      >
        <Text style={styles.slotText}>{char}</Text>
        {hasFakeCaret && (
          <Animated.View
            style={[styles.caret, { opacity: blinkAnim }]}
          />
        )}
      </View>
    );
  }
);
InputOTPSlot.displayName = 'InputOTPSlot';

const InputOTPSeparator = React.forwardRef<View, ViewProps>(
  ({ style, ...props }, ref) => (
    <View ref={ref} style={[styles.separator, style]} {...props}>
      <Text style={styles.separatorText}>•</Text>
    </View>
  )
);
InputOTPSeparator.displayName = 'InputOTPSeparator';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    opacity: 1,
  },
  input: {
    position: 'absolute',
    opacity: 0,
    width: '100%',
    height: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slot: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRightWidth: 1,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    fontSize: 16,
  },
  first: {
    borderLeftWidth: 1,
    borderTopLeftRadius: 6,
    borderBottomLeftRadius: 6,
  },
  last: {
    borderTopRightRadius: 6,
    borderBottomRightRadius: 6,
  },
  active: {
    zIndex: 10,
    borderColor: '#3b82f6',
    borderWidth: 2,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3,
  },
  slotText: {
    fontSize: 16,
    color: '#1f2937',
  },
  caret: {
    position: 'absolute',
    width: 1,
    height: 16,
    backgroundColor: '#1f2937',
  },
  separator: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  separatorText: {
    fontSize: 16,
    color: '#1f2937',
  },
});

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator };