import React from 'react';
import { View } from 'react-native';

import type { UsersTableCellMarks } from './types';

export interface MarkedCellProps {
  marks: UsersTableCellMarks | undefined;
  children: React.ReactNode;
}

/** Wraps a cell in a view carrying the host's testID and data attributes; without marks renders the cell unchanged. */
export const MarkedCell = ({ marks, children }: MarkedCellProps): React.ReactElement => {
  if (marks === undefined) return <>{children}</>;
  return (
    <View testID={marks.testID} {...{ dataSet: marks.dataSet }}>
      {children}
    </View>
  );
};
