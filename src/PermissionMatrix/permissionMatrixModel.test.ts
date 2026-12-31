import { ACCESS_ADMIN_I18N } from '../constants';
import { testTranslate } from '../__testing__/renderWithUi';

import { buildPermissionMatrix, cellAccessibilityLabel, grantStatusLabel } from './permissionMatrixModel';

const ADMIN = { id: 'admin', label: 'Admin' };
const VIEWER = { id: 'viewer', label: 'Viewer' };
const READ = { id: 'funds.read', label: 'Read funds' };
const HOLD = { id: 'funds.hold', label: 'Hold funds' };

describe('buildPermissionMatrix', () => {
  it('with grants per role, marks each permission granted or not in permission order', () => {
    const grants = { admin: ['funds.hold', 'funds.read'], viewer: ['funds.read'] };

    const columns = buildPermissionMatrix([ADMIN, VIEWER], [READ, HOLD], grants);

    expect(columns.map((c) => c.cells.map((cell) => cell.granted))).toEqual([
      [true, true],
      [true, false],
    ]);
  });

  it('with a role missing from grants, grants it nothing and counts zero', () => {
    const grants = { admin: ['funds.read'] };

    const columns = buildPermissionMatrix([VIEWER], [READ, HOLD], grants);

    expect(columns[0].grantedCount).toBe(0);
  });

  it('with a granted id that is not a listed permission, ignores it in the count', () => {
    const grants = { admin: ['funds.read', 'unknown.perm'] };

    const columns = buildPermissionMatrix([ADMIN], [READ, HOLD], grants);

    expect(columns[0].grantedCount).toBe(1);
  });
});

describe('grantStatusLabel', () => {
  it('with granted false, returns the not-granted key', () => {
    const granted = false;

    const label = grantStatusLabel(granted, testTranslate);

    expect(label).toBe(ACCESS_ADMIN_I18N.permissionsNotGranted);
  });
});

describe('cellAccessibilityLabel', () => {
  it('with a granted cell, passes role, permission and status as parameters', () => {
    const granted = true;

    const label = cellAccessibilityLabel(ADMIN, HOLD, granted, testTranslate);

    expect(label).toBe(
      `${ACCESS_ADMIN_I18N.permissionsCellLabel}|Admin|Hold funds|${ACCESS_ADMIN_I18N.permissionsGranted}`,
    );
  });
});
