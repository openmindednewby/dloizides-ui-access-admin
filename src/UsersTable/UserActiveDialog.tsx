import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { useUi } from '@dloizides/ui-feedback';
import { BottomSheet, Modal } from '@dloizides/ui-layout';

import { isWideLayout } from './usersLayout';

/** The host passes its own reason form in `form`; the dialog only frames it. */
export interface UserActiveDialogProps {
  title: string;
  facts: readonly string[];
  form: React.ReactNode;
  error: string | null;
  initialFocusTestID: string;
  onClose: () => void;
  testID: string;
}

const styles = StyleSheet.create({
  body: { gap: 10 },
  line: { fontSize: 13, lineHeight: 20 },
});

/** Frames the required audit reason before a user is disabled or enabled: a centred modal when wide, a bottom sheet when narrow. */
export const UserActiveDialog = ({ title, facts, form, error, initialFocusTestID, onClose, testID }: UserActiveDialogProps): React.ReactElement => {
  const { colors, semantic } = useUi().theme;
  const wide = isWideLayout(useWindowDimensions().width);
  const content = (
    <View style={styles.body} testID={`${testID}-body`}>
      {facts.map((fact) => <Text key={fact} style={[styles.line, { color: colors.text }]}>{fact}</Text>)}
      {form}
      {error !== null ? <Text accessibilityLiveRegion="polite" style={[styles.line, { color: semantic.error['500'] }]} testID={`${testID}-error`}>{error}</Text> : null}
    </View>
  );
  return wide
    ? <Modal visible initialFocusTestID={initialFocusTestID} showClose={false} testID={testID} title={title} onClose={onClose}>{content}</Modal>
    : <BottomSheet visible initialFocusTestID={initialFocusTestID} testID={testID} title={title} onClose={onClose}>{content}</BottomSheet>;
};
