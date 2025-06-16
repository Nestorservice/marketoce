import * as React from 'react';
import { View, ScrollView, Text, StyleSheet, ViewProps, TextProps } from 'react-native';

const cn = (...args: any[]) => Object.assign({}, ...args);

interface TableProps extends ViewProps {
  children?: React.ReactNode;
}

const Table = React.forwardRef<View, TableProps>(
  ({ style, children, ...props }, ref) => (
    <ScrollView
      ref={ref}
      style={[styles.tableContainer, style]}
      {...props}
    >
      <View style={styles.table}>{children}</View>
    </ScrollView>
  )
);
Table.displayName = 'Table';

interface TableHeaderProps extends ViewProps {
  children?: React.ReactNode;
}

const TableHeader = React.forwardRef<View, TableHeaderProps>(
  ({ style, children, ...props }, ref) => (
    <View ref={ref} style={[styles.tableHeader, style]} {...props}>
      {children}
    </View>
  )
);
TableHeader.displayName = 'TableHeader';

interface TableBodyProps extends ViewProps {
  children?: React.ReactNode;
}

const TableBody = React.forwardRef<View, TableBodyProps>(
  ({ style, children, ...props }, ref) => (
    <View ref={ref} style={[styles.tableBody, style]} {...props}>
      {children}
    </View>
  )
);
TableBody.displayName = 'TableBody';

interface TableFooterProps extends ViewProps {
  children?: React.ReactNode;
}

const TableFooter = React.forwardRef<View, TableFooterProps>(
  ({ style, children, ...props }, ref) => (
    <View ref={ref} style={[styles.tableFooter, style]} {...props}>
      {children}
    </View>
  )
);
TableFooter.displayName = 'TableFooter';

interface TableRowProps extends ViewProps {
  children?: React.ReactNode;
}

const TableRow = React.forwardRef<View, TableRowProps>(
  ({ style, children, ...props }, ref) => (
    <View ref={ref} style={[styles.tableRow, style]} {...props}>
      {children}
    </View>
  )
);
TableRow.displayName = 'TableRow';

interface TableHeadProps extends ViewProps {
  children?: React.ReactNode;
}

const TableHead = React.forwardRef<View, TableHeadProps>(
  ({ style, children, ...props }, ref) => (
    <View ref={ref} style={[styles.tableHead, style]} {...props}>
      {children}
    </View>
  )
);
TableHead.displayName = 'TableHead';

interface TableCellProps extends ViewProps {
  children?: React.ReactNode;
}

const TableCell = React.forwardRef<View, TableCellProps>(
  ({ style, children, ...props }, ref) => (
    <View ref={ref} style={[styles.tableCell, style]} {...props}>
      {children}
    </View>
  )
);
TableCell.displayName = 'TableCell';

interface TableCaptionProps extends TextProps {
  children?: React.ReactNode;
}

const TableCaption = React.forwardRef<Text, TableCaptionProps>(
  ({ style, children, ...props }, ref) => (
    <Text ref={ref} style={[styles.tableCaption, style]} {...props}>
      {children}
    </Text>
  )
);
TableCaption.displayName = 'TableCaption';

const styles = StyleSheet.create({
  tableContainer: {
    width: '100%',
    overflow: 'scroll',
  },
  table: {
    width: '100%',
    flexDirection: 'column',
    fontSize: 14, // text-sm
  },
  tableHeader: {
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db', // border-b
  },
  tableBody: {
    // Last child border handled in TableRow
  },
  tableFooter: {
    borderTopWidth: 1,
    borderTopColor: '#d1d5db', // border-t
    backgroundColor: 'rgba(229,231,235,0.5)', // bg-muted/50
    fontWeight: '500', // font-medium
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#d1d5db', // border-b
    backgroundColor: 'transparent',
    // hover:bg-muted/50 simulated via touch feedback
  },
  tableHead: {
    height: 48, // h-12
    paddingHorizontal: 16, // px-4
    textAlign: 'left',
    alignItems: 'center',
    fontWeight: '500', // font-medium
    color: '#6b7280', // text-muted-foreground
  },
  tableCell: {
    padding: 16, // p-4
    alignItems: 'center',
  },
  tableCaption: {
    marginTop: 16, // mt-4
    fontSize: 14, // text-sm
    color: '#6b7280', // text-muted-foreground
  },
});

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
};