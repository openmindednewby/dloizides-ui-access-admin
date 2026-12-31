import React, { useMemo } from 'react';

import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { LAYOUT_COLLAPSE_BREAKPOINT } from '@dloizides/ui-layout';

import { ACCESS_ADMIN_I18N, ACCESS_ADMIN_TEST_IDS } from '../constants';
import { useAccessAdminPalette, type AccessAdminPalette } from '../theme/useAccessAdminPalette';
import { buildPermissionMatrix, cellAccessibilityLabel, grantStatusLabel } from './permissionMatrixModel';
import type {
  PermissionMatrixColumn,
  PermissionMatrixPermission,
  PermissionMatrixProps,
  PermissionMatrixTranslate,
} from './permissionMatrixTypes';

const SPACE_XS = 4;
const SPACE_SM = 8;
const SPACE_MD = 12;
const RADIUS = 8;
const MAX_WIDTH = 1200;
const LABEL_COLUMN_WIDTH = 280;
const ROLE_COLUMN_WIDTH = 140;
const HEADING_SIZE = 18;
const BODY_SIZE = 14;
const LINE_HEIGHT = 20;

const styles = StyleSheet.create({
  root: { alignSelf: 'center', gap: SPACE_MD, maxWidth: MAX_WIDTH, width: '100%' },
  heading: { fontSize: HEADING_SIZE, fontWeight: '600', lineHeight: LINE_HEIGHT + SPACE_XS },
  body: { fontSize: BODY_SIZE, lineHeight: LINE_HEIGHT },
  strong: { fontSize: BODY_SIZE, fontWeight: '600', lineHeight: LINE_HEIGHT },
  list: { gap: SPACE_MD },
  card: { borderRadius: RADIUS, borderWidth: StyleSheet.hairlineWidth, gap: SPACE_SM, padding: SPACE_MD },
  stackRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE_SM, justifyContent: 'space-between' },
  stackLabel: { flexBasis: 0, flexGrow: 1, minWidth: 0 },
  tableRow: { borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row' },
  labelCell: { padding: SPACE_SM, width: LABEL_COLUMN_WIDTH },
  roleCell: { padding: SPACE_SM, width: ROLE_COLUMN_WIDTH },
});

interface PartProps {
  readonly columns: readonly PermissionMatrixColumn[];
  readonly permissions: readonly PermissionMatrixPermission[];
  readonly palette: AccessAdminPalette;
  readonly t: PermissionMatrixTranslate;
  readonly testID: string;
}

const statusColor = (granted: boolean, palette: AccessAdminPalette): string =>
  granted ? palette.textPrimary : palette.textSecondary;

const StackedMatrix = ({ columns, palette, t, testID }: PartProps): React.ReactElement => (
  <View style={styles.list}>
    {columns.map(({ role, cells, grantedCount }) => (
      <View
        key={role.id}
        style={[styles.card, { backgroundColor: palette.panelSurface, borderColor: palette.border }]}
        testID={`${testID}-role-${role.id}`}
      >
        <Text style={[styles.strong, { color: palette.textPrimary }]}>{role.label}</Text>
        <Text style={[styles.body, { color: palette.textSecondary }]}>
          {t(ACCESS_ADMIN_I18N.permissionsRoleCount, String(grantedCount), String(cells.length))}
        </Text>
        {cells.map(({ permission, granted }) => (
          <View
            accessibilityHint={t(ACCESS_ADMIN_I18N.permissionsReadOnlyHint)}
            accessibilityLabel={cellAccessibilityLabel(role, permission, granted, t)}
            accessible
            key={permission.id}
            style={styles.stackRow}
            testID={`${testID}-cell-${role.id}-${permission.id}`}
          >
            <Text style={[styles.body, styles.stackLabel, { color: palette.textPrimary }]}>{permission.label}</Text>
            <Text style={[granted ? styles.strong : styles.body, { color: statusColor(granted, palette) }]}>
              {grantStatusLabel(granted, t)}
            </Text>
          </View>
        ))}
      </View>
    ))}
  </View>
);

const TableMatrix = ({ columns, permissions, palette, t, testID }: PartProps): React.ReactElement => (
  <ScrollView horizontal testID={`${testID}-table`}>
    <View style={[styles.card, { backgroundColor: palette.panelSurface, borderColor: palette.border }]}>
      <View style={[styles.tableRow, { borderColor: palette.border }]}>
        <Text style={[styles.strong, styles.labelCell, { color: palette.textPrimary }]}>
          {t(ACCESS_ADMIN_I18N.permissionsColPermission)}
        </Text>
        {columns.map(({ role }) => (
          <Text key={role.id} style={[styles.strong, styles.roleCell, { color: palette.textPrimary }]}>
            {role.label}
          </Text>
        ))}
      </View>
      {permissions.map((permission, index) => (
        <View key={permission.id} style={[styles.tableRow, { borderColor: palette.border }]}>
          <Text style={[styles.body, styles.labelCell, { color: palette.textPrimary }]}>{permission.label}</Text>
          {columns.map(({ role, cells }) => {
            const granted = cells[index]?.granted === true;
            return (
              <Text
                accessibilityHint={t(ACCESS_ADMIN_I18N.permissionsReadOnlyHint)}
                accessibilityLabel={cellAccessibilityLabel(role, permission, granted, t)}
                key={role.id}
                style={[granted ? styles.strong : styles.body, styles.roleCell, { color: statusColor(granted, palette) }]}
                testID={`${testID}-cell-${role.id}-${permission.id}`}
              >
                {grantStatusLabel(granted, t)}
              </Text>
            );
          })}
        </View>
      ))}
    </View>
  </ScrollView>
);

export const PermissionMatrix = ({
  roles,
  permissions,
  grants,
  t,
  testID = ACCESS_ADMIN_TEST_IDS.permissionMatrix,
}: PermissionMatrixProps): React.ReactElement => {
  const palette = useAccessAdminPalette();
  const { width } = useWindowDimensions();
  const columns = useMemo(() => buildPermissionMatrix(roles, permissions, grants), [roles, permissions, grants]);
  const isWide = width >= LAYOUT_COLLAPSE_BREAKPOINT;
  const isEmpty = roles.length === 0 || permissions.length === 0;
  const partProps: PartProps = { columns, permissions, palette, t, testID };

  return (
    <View style={styles.root} testID={testID}>
      <Text accessibilityRole="header" style={[styles.heading, { color: palette.textPrimary }]}>
        {t(ACCESS_ADMIN_I18N.permissionsHeading)}
      </Text>
      <Text style={[styles.body, { color: palette.textSecondary }]}>{t(ACCESS_ADMIN_I18N.permissionsNote)}</Text>
      {isEmpty ? (
        <Text style={[styles.body, { color: palette.textSecondary }]} testID={`${testID}-empty`}>
          {t(ACCESS_ADMIN_I18N.permissionsEmpty)}
        </Text>
      ) : null}
      {!isEmpty && isWide ? <TableMatrix {...partProps} /> : null}
      {!isEmpty && !isWide ? <StackedMatrix {...partProps} /> : null}
    </View>
  );
};
