/**
 * Layout-only styles shared by the panel's modals. No colours here on purpose —
 * every field/button the modals render carries its own themed colours from the kit,
 * so these hold nothing the `no-raw-color-literal` gate could catch.
 */
import { StyleSheet } from 'react-native';

const SPACE_SM = 8;
const SPACE_MD = 12;

export const modalFormStyles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE_SM, marginTop: SPACE_SM },
  body: { gap: SPACE_MD, padding: SPACE_MD },
});
