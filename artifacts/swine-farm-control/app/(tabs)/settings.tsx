import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useFarmData } from '@/context/FarmDataContext';

export default function SettingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { system: farmSystem, connected, signOut } = useFarmData();
  const [sms, setSms] = useState(true);
  const [automation, setAutomation] = useState(true);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch {
      Alert.alert('Unable to sign out', 'Please try again.');
    }
  };

  const row = (
    icon: 'user' | 'message-square' | 'sliders' | 'info',
    title: string,
    detail: string,
    right?: React.ReactNode,
  ) => (
    <Pressable
      onPress={() => Alert.alert(title, detail)}
      style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <View style={[styles.icon, { backgroundColor: colors.secondary }]}>
        <Feather name={icon} size={17} color={colors.primary} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={[styles.rowTitle, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.rowDetail, { color: colors.mutedForeground }]}>{detail}</Text>
      </View>
      {right ?? <Feather name="chevron-right" size={17} color={colors.mutedForeground} />}
    </Pressable>
  );

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 18, paddingBottom: 112 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heading}>
        <View style={[styles.headingMark, { backgroundColor: colors.accent }]}>
          <Feather name="settings" size={16} color={colors.accentForeground} />
        </View>
        <Text style={[styles.eyebrow, { color: colors.primary }]}>FARM CONFIGURATION</Text>
      </View>
      <Text style={[styles.title, { color: colors.foreground }]}>Settings</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        Tune notifications and safety limits for your farm.
      </Text>

      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>ACCOUNT & SYSTEM</Text>
      {row('user', 'Farmer profile', 'Paul Davon Daclan · Sogod, Leyte')}
      {row(
        'message-square',
        'SMS notifications',
        sms ? 'Enabled · +63 961 799 3657' : 'Paused',
        <Switch
          value={sms}
          onValueChange={setSms}
          trackColor={{ false: colors.border, true: '#9abda6' }}
          thumbColor={sms ? colors.primary : '#f7f5ef'}
        />,
      )}
      {row('sliders', 'Safety limits', 'Feeder 90 sec · Pump 5 min')}
      {row(
        'info',
        'About the system',
        `ESP32 controller · ${connected ? 'Firebase connected' : farmSystem ? 'Controller found' : 'Waiting for controller'}`,
      )}

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionLabel, styles.sectionLabelTight, { color: colors.mutedForeground }]}>
          AUTOMATION
        </Text>
        <Feather name="shield" size={15} color={colors.mutedForeground} />
      </View>
      <View style={[styles.systemCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.systemIcon, { backgroundColor: colors.secondary }]}>
          <Feather name="cpu" size={17} color={colors.primary} />
        </View>
        <View style={styles.systemCopy}>
          <Text style={[styles.systemTitle, { color: colors.foreground }]}>System automation</Text>
          <Text style={[styles.systemDetail, { color: colors.mutedForeground }]}>
            {automation ? 'Schedules and remote controls are active' : 'All automatic actions are paused'}
          </Text>
        </View>
        <Switch
          value={automation}
          onValueChange={setAutomation}
          trackColor={{ false: colors.border, true: '#9abda6' }}
          thumbColor={automation ? colors.primary : '#f7f5ef'}
        />
      </View>

      <View style={[styles.securityNote, { backgroundColor: colors.secondary }]}>
        <Feather name="lock" size={15} color={colors.primary} />
        <Text style={[styles.securityText, { color: colors.secondaryForeground }]}>
          Farm access is limited to authorized accounts.
        </Text>
      </View>

      <Pressable onPress={handleSignOut} style={[styles.signOut, { borderColor: colors.border }]}>
        <Feather name="log-out" size={15} color={colors.destructive} />
        <Text style={[styles.signOutText, { color: colors.destructive }]}>Sign out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 11 },
  headingMark: { width: 31, height: 31, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { fontSize: 9, fontWeight: '700', letterSpacing: 1.2 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.8 },
  subtitle: { fontSize: 12, lineHeight: 18, marginTop: 7, marginBottom: 23 },
  sectionLabel: { fontSize: 9, letterSpacing: 1, fontWeight: '700', marginBottom: 10 },
  row: { minHeight: 66, borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  icon: { width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  rowCopy: { flex: 1, minWidth: 0, marginRight: 5 },
  rowTitle: { fontSize: 11, fontWeight: '700', marginBottom: 4 },
  rowDetail: { fontSize: 9, lineHeight: 13 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 17, marginBottom: 10 },
  sectionLabelTight: { marginBottom: 0 },
  systemCard: { minHeight: 70, borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center' },
  systemIcon: { width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  systemCopy: { flex: 1, minWidth: 0, marginRight: 6 },
  systemTitle: { fontSize: 11, fontWeight: '700', marginBottom: 4 },
  systemDetail: { fontSize: 9, lineHeight: 13 },
  securityNote: { borderRadius: 9, padding: 12, flexDirection: 'row', gap: 9, alignItems: 'center', marginTop: 17 },
  securityText: { flex: 1, fontSize: 9, lineHeight: 14, fontWeight: '600' },
  signOut: { alignSelf: 'center', minWidth: 126, minHeight: 42, borderWidth: 1, borderRadius: 9, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 22 },
  signOutText: { fontWeight: '700', fontSize: 11 },
});