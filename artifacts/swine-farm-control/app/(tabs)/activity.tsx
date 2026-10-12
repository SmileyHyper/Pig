import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useFarmData } from '@/context/FarmDataContext';

export default function ActivityScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { logs, notifications, loading } = useFarmData();
  const events = [...logs, ...notifications]
    .slice()
    .sort((a, b) => Number(b.timestamp ?? b.createdAt ?? 0) - Number(a.timestamp ?? a.createdAt ?? 0))
    .slice(0, 20);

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
          <Feather name="activity" size={17} color={colors.accentForeground} />
        </View>
        <Text style={[styles.eyebrow, { color: colors.primary }]}>RECORDS</Text>
      </View>
      <Text style={[styles.title, { color: colors.foreground }]}>Activity</Text>
      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        A live history of what your farm system has done.
      </Text>

      <View style={[styles.summary, { backgroundColor: colors.primary }]}>
        <View style={styles.summaryIcon}>
          <Feather name="activity" size={17} color="#f0e6ba" />
        </View>
        <View style={styles.summaryCopy}>
          <Text style={styles.summaryLabel}>FARM RECORDS</Text>
          <Text style={styles.summaryValue}>{events.length}</Text>
          <Text style={styles.summaryText}>recent events from your system</Text>
        </View>
        <View style={styles.summaryMark}>
          <Feather name="check" size={20} color="rgba(255,255,255,0.35)" />
        </View>
      </View>

      <View style={styles.listHeading}>
        <Text style={[styles.listTitle, { color: colors.foreground }]}>Recent events</Text>
        <Text style={[styles.count, { color: colors.mutedForeground }]}>LATEST 20</Text>
      </View>

      {loading && (
        <Text style={[styles.empty, { color: colors.mutedForeground }]}>Loading activity…</Text>
      )}
      {!loading && !events.length && (
        <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.secondary }]}>
            <Feather name="file-text" size={19} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No activity yet</Text>
          <Text style={[styles.empty, { color: colors.mutedForeground }]}>
            Events from your farm system will appear here.
          </Text>
        </View>
      )}

      {!!events.length && (
        <View style={[styles.eventList, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {events.map((event, index) => {
            const timestamp = Number(event.timestamp ?? event.createdAt ?? 0);
            const time = timestamp > 0
              ? new Date(timestamp).toLocaleString('en-PH', {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })
              : 'Recent';

            return (
              <View
                key={`${event.id}-${index}`}
                style={[
                  styles.event,
                  index < events.length - 1 && {
                    borderBottomColor: colors.border,
                    borderBottomWidth: 1,
                  },
                ]}
              >
                <View style={[styles.eventIcon, { backgroundColor: colors.secondary }]}>
                  <Feather name="check" size={15} color={colors.primary} />
                </View>
                <View style={styles.eventCopy}>
                  <Text style={[styles.eventTitle, { color: colors.foreground }]}>
                    {event.title ?? event.action ?? 'Farm system event'}
                  </Text>
                  <Text style={[styles.eventDetail, { color: colors.mutedForeground }]}>
                    {event.detail ?? 'Recorded by the farm controller'}
                  </Text>
                  <Text style={[styles.eventTime, { color: colors.mutedForeground }]}>{time}</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 18 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 11 },
  headingMark: { width: 31, height: 31, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { fontSize: 9, fontWeight: '700', letterSpacing: 1.2 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.8 },
  subtitle: { fontSize: 12, lineHeight: 18, marginTop: 7, marginBottom: 21 },
  summary: { minHeight: 124, borderRadius: 13, padding: 17, flexDirection: 'row', alignItems: 'center', marginBottom: 25, overflow: 'hidden' },
  summaryIcon: { width: 35, height: 35, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.13)', borderRadius: 10, marginRight: 13 },
  summaryCopy: { flex: 1 },
  summaryLabel: { color: '#e7d79d', fontSize: 8, letterSpacing: 1.2, fontWeight: '700' },
  summaryValue: { color: '#fffdf5', fontSize: 27, fontWeight: '700', lineHeight: 31, marginTop: 4 },
  summaryText: { color: 'rgba(255,253,245,0.66)', fontSize: 10, marginTop: 3 },
  summaryMark: { alignSelf: 'flex-start', marginTop: 1 },
  listHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  listTitle: { fontSize: 14, fontWeight: '700' },
  count: { fontSize: 8, fontWeight: '700', letterSpacing: 1 },
  eventList: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 13 },
  event: { minHeight: 78, flexDirection: 'row', alignItems: 'center', gap: 11 },
  eventIcon: { width: 31, height: 31, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  eventCopy: { flex: 1, paddingVertical: 12 },
  eventTitle: { fontSize: 11, fontWeight: '700', marginBottom: 4 },
  eventDetail: { fontSize: 10, lineHeight: 15, marginBottom: 5 },
  eventTime: { fontSize: 9, fontFamily: 'monospace' },
  emptyCard: { borderWidth: 1, borderRadius: 12, padding: 20, alignItems: 'center' },
  emptyIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 11 },
  emptyTitle: { fontSize: 13, fontWeight: '700' },
  empty: { fontSize: 11, lineHeight: 17, textAlign: 'center', paddingVertical: 15 },
});