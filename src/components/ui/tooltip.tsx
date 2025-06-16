import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { cn } from '@/lib/utils';

const TooltipContext = React.createContext(null);

const TooltipProvider = ({ children, delayDuration = 400, skipDelayDuration = 300, disableHoverableContent = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [content, setContent] = useState(null);
  const [triggerRect, setTriggerRect] = useState(null);

  return (
    <TooltipContext.Provider
      value={{
        isOpen,
        setIsOpen,
        content,
        setContent,
        triggerRect,
        setTriggerRect,
        delayDuration,
        skipDelayDuration,
        disableHoverableContent,
      }}
    >
      {children}
    </TooltipContext.Provider>
  );
};

const Tooltip = ({ children }) => {
  return <View>{children}</View>;
};

const TooltipTrigger = ({ children, asChild, ...props }) => {
  const { setIsOpen, setContent, setTriggerRect, delayDuration } = useContext(TooltipContext);
  const timeoutRef = React.useRef(null);

  const handlePressIn = (event) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setIsOpen(true);
      event.target.measure((x, y, width, height, pageX, pageY) => {
        setTriggerRect({ x, y, width, height, pageX, pageY });
      });
    }, delayDuration);
  };

  const handlePressOut = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsOpen(false);
  };

  return (
    <TouchableOpacity
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      {...props}
    >
      {children}
    </TouchableOpacity>
  );
};

const TooltipContent = React.forwardRef(
  ({ className, sideOffset = 4, side = 'top', children, ...props }, ref) => {
    const { isOpen, triggerRect } = useContext(TooltipContext);
    const [fadeAnim] = useState(new Animated.Value(0));
    const [translateAnim] = useState(new Animated.Value(side === 'top' || side === 'bottom' ? 10 : 0));

    useEffect(() => {
      if (isOpen) {
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(translateAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start();
      } else {
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(translateAnim, {
            toValue: side === 'top' || side === 'bottom' ? 10 : 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start();
      }
    }, [isOpen]);

    if (!isOpen || !triggerRect) return null;

    const positionStyles = {
      top: {
        bottom: triggerRect.pageY + triggerRect.height + sideOffset,
        left: triggerRect.pageX + triggerRect.width / 2,
        transform: [{ translateX: -50 }],
      },
      bottom: {
        top: triggerRect.pageY + sideOffset,
        left: triggerRect.pageX + triggerRect.width / 2,
        transform: [{ translateX: -50 }],
      },
      left: {
        right: triggerRect.pageX + triggerRect.width + sideOffset,
        top: triggerRect.pageY + triggerRect.height / 2,
        transform: [{ translateY: -50 }],
      },
      right: {
        left: triggerRect.pageX + sideOffset,
        top: triggerRect.pageY + triggerRect.height / 2,
        transform: [{ translateY: -50 }],
      },
    };

    return (
      <Animated.View
        ref={ref}
        style={[
          cn(styles.content, className),
          positionStyles[side],
          { opacity: fadeAnim, transform: [{ translateY: translateAnim }] },
        ]}
        {...props}
      >
        <Text style={styles.contentText}>{children}</Text>
      </Animated.View>
    );
  }
);
TooltipContent.displayName = 'TooltipContent';

const styles = StyleSheet.create({
  content: {
    backgroundColor: '#1f2937',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
    zIndex: 50,
    position: 'absolute',
  },
  contentText: {
    fontSize: 14,
    color: '#ffffff',
  },
});

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };