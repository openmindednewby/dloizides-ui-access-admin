/**
 * The state + write orchestration behind {@link UserManagementPanel}.
 *
 * Owns the list (load / reload / loading / failed), and turns each injected write
 * into a settled outcome: on success it reloads the list and emits a success
 * toast; on rejection it emits a failure toast and reports the write did NOT land,
 * so the modal stays open with the operator's input intact. The toast pipeline is
 * `@dloizides/ui-feedback`'s own bus — the panel renders its `<ToastHost>`.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { createToastBus, type ToastBus } from '@dloizides/ui-feedback';

import { ACCESS_ADMIN_I18N } from '../constants';
import type {
  UserManagementApi,
  UserManagementPatch,
  UserManagementTranslate,
  UserManagementUser,
} from './userManagementTypes';

export interface UserManagementController {
  users: readonly UserManagementUser[];
  loading: boolean;
  /** True when the LOAD failed — kept distinct from "loaded, and there are none". */
  loadFailed: boolean;
  reload: () => void;
  /** Each resolves `true` when the write landed, `false` when it was rejected. */
  create: (input: {
    email: string;
    password: string;
    displayName: string;
    role: string;
    tenantId: string | null;
  }) => Promise<boolean>;
  update: (
    id: string,
    patch: UserManagementPatch,
  ) => Promise<boolean>;
  resetPassword: (id: string, password: string) => Promise<boolean>;
  /** The `<ToastHost>` `subscribe` port for this panel's toasts. */
  toastSubscribe: ToastBus['subscribe'];
}

const MISSING_CREATE = 'createUser is not provided';
const MISSING_RESET = 'resetPassword is not provided';

export function useUserManagement(
  api: UserManagementApi,
  t: UserManagementTranslate,
): UserManagementController {
  const [users, setUsers] = useState<readonly UserManagementUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const bus = useMemo(() => createToastBus(), []);

  // Guards a resolved fetch from setting state after unmount (React 18 dev warning).
  const mountedRef = useRef(true);
  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const reload = useCallback((): void => {
    setLoading(true);
    setLoadFailed(false);
    void api
      .listUsers()
      .then((next) => {
        if (!mountedRef.current) return;
        setUsers(next);
        setLoading(false);
      })
      .catch(() => {
        if (!mountedRef.current) return;
        setLoadFailed(true);
        setLoading(false);
      });
  }, [api]);

  useEffect(() => reload(), [reload]);

  const runWrite = useCallback(
    async (write: () => Promise<void>, successKey: string, failureKey: string): Promise<boolean> => {
      try {
        await write();
        bus.success(t(successKey));
        reload();
        return true;
      } catch {
        bus.error(t(failureKey));
        return false;
      }
    },
    [bus, reload, t],
  );

  const create = useCallback<UserManagementController['create']>(
    (input) =>
      runWrite(
        () => (api.createUser ? api.createUser(input) : Promise.reject(new Error(MISSING_CREATE))),
        ACCESS_ADMIN_I18N.usersCreateSuccess,
        ACCESS_ADMIN_I18N.usersCreateFailed,
      ),
    [api, runWrite],
  );

  const update = useCallback<UserManagementController['update']>(
    (id, patch) =>
      runWrite(
        () => api.updateUser(id, patch),
        ACCESS_ADMIN_I18N.usersUpdateSuccess,
        ACCESS_ADMIN_I18N.usersUpdateFailed,
      ),
    [api, runWrite],
  );

  const resetPassword = useCallback<UserManagementController['resetPassword']>(
    (id, password) =>
      runWrite(
        () =>
          api.resetPassword ? api.resetPassword(id, password) : Promise.reject(new Error(MISSING_RESET)),
        ACCESS_ADMIN_I18N.usersResetSuccess,
        ACCESS_ADMIN_I18N.usersResetFailed,
      ),
    [api, runWrite],
  );

  return {
    users,
    loading,
    loadFailed,
    reload,
    create,
    update,
    resetPassword,
    toastSubscribe: bus.subscribe,
  };
}
