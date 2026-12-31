import React, { useState } from 'react';
import { View } from 'react-native';

import { CardLineLayout, DataTable, type DataTableRowAction } from '@dloizides/ui-tables';

import { buildUsersColumns } from './userColumns';
import { firstRole } from './usersFacets';

import type { AdminUserRow, UsersTableProps } from './types';

const NO_KEYS: readonly string[] = [];
const BAR_GAP = 8;

function useOpenRow(): { openKeys: readonly string[]; toggle: (key: string) => void } {
  const [open, setOpen] = useState<string | null>(null);
  const toggle = (key: string): void => setOpen((current) => (current === key ? null : key));
  return { openKeys: open === null ? NO_KEYS : [open], toggle };
}

/** The users as a dense table: email, name, role select, status and host columns; the bulk bar sits over it, a row press opens its record. */
export function UsersTable<T extends AdminUserRow>(props: UsersTableProps<T>): React.ReactElement {
  const { users, labels, renderRowDetail, selection, bulkBar, searching = false, testID } = props;
  const columns = buildUsersColumns({ ...props, primaryRole: props.primaryRole ?? firstRole });
  const { openKeys, toggle } = useOpenRow();
  const rowAction: DataTableRowAction<T> = renderRowDetail !== undefined ? { onRowPress: (user) => toggle(user.id) } : { rowAction: { none: 'users-table' } };
  return (
    <View style={{ gap: BAR_GAP }}>
      {bulkBar}
      <DataTable
        {...rowAction}
        cardLineLayout={CardLineLayout.Inline}
        columns={columns}
        emptyLabel={searching ? labels.noMatch : labels.empty}
        expandedRowKeys={openKeys}
        getRowAccessibilityLabel={(user) => user.email}
        keyExtractor={(user) => user.id}
        loading={users === null}
        renderRowDetail={renderRowDetail}
        rows={users ?? []}
        selectedRowKeys={selection?.selectedKeys}
        testID={testID}
        onSelectionChange={selection?.onChange}
      />
    </View>
  );
}
