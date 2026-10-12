import React from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useFarmData } from '@/context/FarmDataContext';

export default function SchedulesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { schedules, loading, error, updateSchedule } = useFarmData();

  const toggle = async (item: typeof schedules[number]) => {
    try {
      await updateSchedule({ ...item, enabled: !item.enabled });
    } catch (reason) {
      Alert.alert(
        'Schedule update failed',
        reason instanceof Error ? reason.message : 'Try again.',
      );
    }
  };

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
          <Feather name="calendar" size={17} color={colors.accentForeground} />
        </View>
        <Text style={[styles.eyebrow, { color: colors.primary }]}>FARM ROUTINES</Text>
      </View>
      <Text style={[styles.title, { color: colors.foreground }]}>Schedules</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        Live routines from Firebase. Changes are sent directly to the ESP32 controller.
      </Text>

      <View style={[styles.liveNote, { backgroundColor: colors.secondary }]}>
        <View style={[styles.liveDot, { backgroundColor: colors.primary }]} />
        <Text style={[styles.liveNoteText, { color: colors.secondaryForeground }]}>
          ASIA/MANILA TIME · SYNCHRONIZED WITH FARM SYSTEM
        </Text>
      </View>

      {(['Feeding', 'Rinse'] as const).map((kind) => {
        const groupSchedules = schedules
          .filter((item) => item.kind === kind)
          .slice()
          .sort((a, b) => a.time.localeCompare(b.time));
        const isFeeding = kind === 'Feeding';

        return (
          <View key={kind} style={styles.group}>
            <View style={styles.groupHeading}>
              <View>
                <Text style={[styles.groupTitle, { color: colors.foreground }]}>
                  {isFeeding ? 'Feeding times' : 'Rinse cycles'}
                </Text>
                <Text style={[styles.groupMeta, { color: colors.mutedForeground }]}>
                  {groupSchedules.length} {groupSchedules.length === 1 ? 'routine' : 'routines'}
                </Text>
              </View>
              <View style={[styles.groupIcon, { backgroundColor: colors.secondary }]}>
                <Feather
                  name={isFeeding ? 'package' : 'droplet'}
                  size={17}
                  color={colors.primary}
                />
              </View>
            </View>

            <View style={[styles.list, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {groupSchedules.map((item, index) => (
                <View
                  key={item.id}
                  style={[
                    styles.row,
                    index < groupSchedules.length - 1 && {
                      borderBottomColor: colors.border,
                      borderBottomWidth: 1,
                    },
                  ]}
                >
                  <Text style={[styles.time, { color: colors.primary }]}>{item.time}</Text>
                  <View style={styles.rowCopy}>
                    <Text style={[styles.rowTitle, { color: colors.foreground }]}>
                      {isFeeding ? 'Feeding routine' : 'Pen rinse cycle'}
                    </Text>
                    <Text style={[styles.duration, { color: colors.mutedForeground }]}>
                      {item.duration} · {item.enabled ? 'Enabled' : 'Paused'}
                    </Text>
                  </View>
                  <Switch
                    value={item.enabled}
                    onValueChange={() => toggle(item)}
                    trackColor={{ false: colors.border, true: '#9abda6' }}
                    thumbColor={item.enabled ? colors.primary : '#f7f5ef'}
                    accessibilityLabel={`${item.enabled ? 'Disable' : 'Enable'} ${kind.toLowerCase()} schedule at ${item.time}`}
                  />
                </View>
              ))}
              {!groupSchedules.length && !loading && (
                <Text style={[styles.empty, { color: colors.mutedForeground }]}>
                  No {kind.toLowerCase()} routines saved yet.
                </Text>
              )}
              {loading && !groupSchedules.length && (
                <Text style={[styles.empty, { color: colors.mutedForeground }]}>
                  Loading schedules…
                </Text>
              )}
            </View>
          </View>
        );
      })}

      {!loading && !schedules.length && error ? (
        <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
      ) : null}
      <View style={[styles.note, { backgroundColor: colors.secondary }]}>
        <Feather name="info" size={16} color={colors.primary} />
        <Text style={[styles.noteText, { color: colors.secondaryForeground }]}>
          Toggle changes are saved to the farm database and sent to the controller.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 11 },
  headingMark: { width: 31, height: 31, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { fontSize: 9, fontWeight: '700', letterSpacing: 1.2 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.8 },
  subtitle: { fontSize: 12, lineHeight: 18, marginTop: 7, marginBottom: 19, maxWidth: 330 },
  liveNote: { minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 12, borderRadius: 9, marginBottom: 22 },
  liveDot: { width: 7, height: 7, borderRadius: 4 },
  liveNoteText: { fontSize: 8, fontWeight: '700', letterSpacing: 0.5 },
  group: { marginBottom: 21 },
  groupHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  groupTitle: { fontSize: 14, fontWeight: '700', letterSpacing: -0.2 },
  groupMeta: { fontSize: 10, marginTop: 3 },
  groupIcon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  list: { borderWidth: 1, borderRadius: 12, overflow: 'hidden', paddingHorizontal: 13 },
  row: { minHeight: 70, flexDirection: 'row', alignItems: 'center', gap: 11 },
  time: { width: 51, fontSize: 13, fontWeight: '700', fontFamily: 'monospace' },
  rowCopy: { flex: 1, minWidth: 0 },
  rowTitle: { fontSize: 11, fontWeight: '700', marginBottom: 4 },
  duration: { fontSize: 9 },
  empty: { fontSize: 11, lineHeight: 17, paddingVertical: 16 },
  errorText: { fontSize: 10, lineHeight: 15, marginTop: -7, marginBottom: 16 },
  note: { borderRadius: 10, padding: 13, flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  noteText: { flex: 1, fontSize: 10, lineHeight: 16, fontWeight: '600' },
});