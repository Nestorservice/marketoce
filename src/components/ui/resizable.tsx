import * as React from 'react';
import { View, PanResponder, StyleSheet, ViewProps } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons'; // Using MaterialIcons instead of lucide-react

const cn = (...args: any[]) => Object.assign({}, ...args);

// Context to manage panel sizes and direction
interface ResizableContextType {
  direction: 'horizontal' | 'vertical';
  setPanelSize: (id: string, size: number) => void;
}

const ResizableContext = React.createContext<ResizableContextType>({
  direction: 'horizontal',
  setPanelSize: () => {},
});

interface ResizablePanelGroupProps extends ViewProps {
  direction?: 'horizontal' | 'vertical';
}

const ResizablePanelGroup = ({ direction = 'horizontal', style, children, ...props }: ResizablePanelGroupProps) => {
  const [panelSizes, setPanelSizes] = React.useState<{ [key: string]: number }>({});

  const setPanelSize = (id: string, size: number) => {
    setPanelSizes((prev) => ({ ...prev, [id]: size }));
  };

  return (
    <ResizableContext.Provider value={{ direction, setPanelSize }}>
      <View
        style={[styles.group, direction === 'vertical' && styles.groupVertical, style]}
        {...props}
      >
        {children}
      </View>
    </ResizableContext.Provider>
  );
};

interface ResizablePanelProps extends ViewProps {
  id: string;
  defaultSize?: number;
  minSize?: number;
}

const ResizablePanel = React.forwardRef<View, ResizablePanelProps>(
  ({ id, defaultSize = 100, minSize = 50, style, children, ...props }, ref) => {
    const { direction } = React.useContext(ResizableContext);
    const [size, setSize] = React.useState(defaultSize);

    React.useEffect(() => {
      setSize(defaultSize);
    }, [defaultSize]);

    return (
      <View
        ref={ref}
        style={[
          styles.panel,
          direction === 'vertical'
            ? { height: size, minHeight: minSize }
            : { width: size, minWidth: minSize },
          style,
        ]}
        {...props}
      >
        {children}
      </View>
    );
  }
);
ResizablePanel.displayName = 'ResizablePanel';

interface ResizableHandleProps extends ViewProps {
  withHandle?: boolean;
  panelId?: string;
}

const ResizableHandle = React.forwardRef<View, ResizableHandleProps>(
  ({ withHandle, panelId, style, ...props }, ref) => {
    const { direction, setPanelSize } = React.useContext(ResizableContext);
    const [isDragging, setIsDragging] = React.useState(false);

    const panResponder = React.useRef(
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderMove: (evt, gestureState) => {
          if (panelId) {
            const newSize = direction === 'vertical' ? gestureState.dy : gestureState.dx;
            setPanelSize(panelId, newSize);
          }
        },
        onPanResponderRelease: () => {
          setIsDragging(false);
        },
        onPanResponderGrant: () => {
          setIsDragging(true);
        },
      })
    ).current;

    return (
      <View
        ref={ref}
        style={[
          styles.handle,
          direction === 'vertical' ? styles.handleVertical : styles.handleHorizontal,
          isDragging && styles.handleActive,
          style,
        ]}
        {...panResponder.panHandlers}
        {...props}
      >
        {withHandle && (
          <View style={styles.handleIconContainer}>
            <MaterialIcons name="drag-indicator" size={10} color="#1f2937" style={direction === 'vertical' ? styles.iconVertical : {}} />
          </View>
        )}
      </View>
    );
  }
);
ResizableHandle.displayName = 'ResizableHandle';

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    width: '100%',
    height: '100%',
  },
  groupVertical: {
    flexDirection: 'column',
  },
  panel: {
    flex: 1,
  },
  handle: {
    backgroundColor: '#d1d5db', // bg-border
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  handleHorizontal: {
    width: 1,
    height: '100%',
  },
  handleVertical: {
    height: 1,
    width: '100%',
  },
  handleActive: {
    backgroundColor: '#3b82f6', // ring-ring
  },
  handleIconContainer: {
    width: 12,
    height: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#d1d5db', // bg-border
    backgroundColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  iconVertical: {
    transform: [{ rotate: '90deg' }],
  },
});

export { ResizablePanelGroup, ResizablePanel, ResizableHandle };