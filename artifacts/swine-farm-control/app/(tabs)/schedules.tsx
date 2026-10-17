import React, { useMemo, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useFarmData } from '@/context/FarmDataContext';

type Schedule = ReturnType<typeof useFarmData>['schedules'][number];
type Kind = 'Feeding' | 'Rinse';

const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' });

// Same day parts as the web dashboard (schedule-sync.ts).
const PERIODS = [
  { key: 'morning', label: 'Morning', icon: 'sunrise', end: 10 * 60 },
  { key: 'afternoon', label: 'Afternoon', icon: 'sun', end: 15 * 60 },
  { key: 'evening', label: 'Evening', icon: 'moon', end: 24 * 60 },
] as const;

function toMinutes(time: string): number | null {
  const match = /^(\d{1,2}):(\d{2})/.exec(String(time));
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function format12(time: string): string {
  const minutes = toMinutes(time);
  if (minutes === null) return String(time);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

function periodOf(time: string) {
  const minutes = toMinutes(time);
  if (minutes === null) return PERIODS[0];
  return PERIODS.find((p) => minutes < p.end) ?? PERIODS[2];
}

function secLabel(duration: unknown): string {
  const n = Number(duration);
  return Number.isFinite(n) && String(duration).trim() !== '' ? `${n} sec` : String(duration);
}

// Same maths as the web: rinse = feed time + feed duration + delay, rounded up to the minute.
function delayMinutes(feed: Schedule, rinse: Schedule): number | null {
  const f = toMinutes(feed.time);
  const r = toMinutes(rinse.time);
  if (f === null || r === null) return null;
  return (((r - f - 1) % 1440) + 1440) % 1440;
}

type Row = { item: Schedule; feed?: Schedule; rinse?: Schedule; sortTime: string };

export default function SchedulesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { schedules, loading, error, updateSchedule } = useFarmData();
  const [kind, setKind] = useState<Kind>('Feeding');

  const toggle = async (item: Schedule) => {
    try {
      await updateSchedule({ ...item, enabled: !item.enabled });
    } catch (reason) {
      Alert.alert('Schedule update failed', reason instanceof Error ? reason.message : 'Try again.');
    }
  };

  const rows = useMemo<Row[]>(() => {
    const feeds = schedules.filter((s) => s.kind === 'Feeding');
    const rinses = schedules.filter((s) => s.kind === 'Rinse');
    const feedsById = new Map(feeds.map((f) => [f.id, f]));
    const rinsesById = new Map(rinses.map((r) => [r.id, r]));
    const list: Row[] =
      kind === 'Feeding'
        ? feeds.map((item) => ({ item, feed: item, rinse: rinsesById.get(item.id), sortTime: item.time }))
        : rinses.map((item) => {
            const feed = feedsById.get(item.id);
            return { item, feed, rinse: item, sortTime: feed?.time ?? item.time };
          });
    return list.sort((a, b) => a.sortTime.localeCompare(b.sortTime));
  }, [schedules, kind]);

  const isRinse = kind === 'Rinse';

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 18, paddingBottom: 112 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.eyebrow, { color: colors.primary }]}>ROUTINE MANAGEMENT</Text>
      <Text style={[styles.title, { color: colors.foreground }]}>
        {isRinse ? 'Rinse schedule' : 'Feeding schedule'}
      </Text>
      <Text style={[styles.lede, { color: colors.mutedForeground }]}>
        Daily routines, grouped by the part of the day they belong to.
      </Text>

      {/* Feeding / Rinse switcher — same as the web header tabs */}
      <View style={[styles.tabs, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {(['Feeding', 'Rinse'] as const).map((k) => {
          const active = kind === k;
          return (
            <Pressable
              key={k}
              onPress={() => setKind(k)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[styles.tab, active && { backgroundColor: colors.primary }]}
            >
              <Feather
                name={k === 'Feeding' ? 'feather' : 'droplet'}
                size={14}
                color={active ? colors.primaryForeground : colors.mutedForeground}
              />
              <Text
                style={[
                  styles.tabText,
                  { color: active ? colors.primaryForeground : colors.mutedForeground },
                ]}
              >
                {k}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.liveNote, { backgroundColor: colors.secondary }]}>
        <View style={[styles.liveDot, { backgroundColor: colors.primary }]} />
        <Text style={[styles.liveNoteText, { color: colors.secondaryForeground }]}>
          ASIA/MANILA TIME · SYNCHRONIZED WITH FARM SYSTEM
        </Text>
      </View>

      <Text style={[styles.introTitle, { color: colors.foreground }]}>
        {isRinse ? 'Linked rinse routines by day part' : 'Feed routines by day part'}
      </Text>
      <Text style={[styles.introSub, { color: colors.mutedForeground }]}>
        {isRinse
          ? 'Each rinse card names the feeding routine it follows.'
          : 'Each feeding card includes its scheduled rinse.'}
      </Text>

      {!!error && !schedules.length && !loading ? (
        <Text style={[styles.errorText, { color: colors.destructive }]}>{error}</Text>
      ) : null}

      {PERIODS.map((period) => {
        const inPeriod = rows.filter((r) => periodOf(r.sortTime).key === period.key);
        const times = inPeriod.map((r) => r.sortTime).sort();
        const span = times.length
          ? times[0] === times[times.length - 1]
            ? format12(times[0])
            : `${format12(times[0])}–${format12(times[times.length - 1])}`
          : null;

        return (
          <View
            key={period.key}
            style={[styles.column, { backgroundColor: `${colors.card}a3`, borderColor: colors.cardBorder }]}
          >
            <View style={[styles.columnHead, { borderBottomColor: colors.border }]}>
              <View style={styles.columnTitleRow}>
                <View style={[styles.periodIcon, { backgroundColor: `${colors.primary}1a` }]}>
                  <Feather name={period.icon} size={15} color={colors.primary} />
                </View>
                <View>
                  <Text style={[styles.periodName, { color: colors.foreground }]}>{period.label}</Text>
                  {span ? (
                    <Text style={[styles.periodRange, { color: colors.mutedForeground }]}>{span}</Text>
                  ) : null}
                </View>
              </View>
              <Text style={[styles.count, { color: colors.mutedForeground }]}>
                {inPeriod.length} {inPeriod.length === 1 ? 'routine' : 'routines'}
              </Text>
            </View>

            {inPeriod.length ? (
              <View style={styles.stack}>
                {inPeriod.map(({ item, feed, rinse }) => {
                  const on = !!item.enabled;
                  const delay = feed && rinse ? delayMinutes(feed, rinse) : null;
                  const bigTime = isRinse ? item.time : item.time;
                  return (
                    <View
                      key={`${item.kind}-${item.id}`}
                      style={[
                        styles.card,
                        on
                          ? { backgroundColor: colors.routineActive, borderColor: colors.routineActiveBorder }
                          : { backgroundColor: `${colors.muted}8c`, borderColor: colors.border, opacity: 0.8 },
                      ]}
                    >
                      <View style={styles.cardTop}>
                        <View>
                          <Text
                            style={[
                              styles.time,
                              { color: on ? colors.foreground : colors.mutedForeground },
                            ]}
                          >
                            {format12(bigTime)}
                          </Text>
                          <Text style={[styles.kindLabel, { color: colors.mutedForeground }]}>
                            {isRinse ? 'RINSE ROUTINE' : 'FEEDING ROUTINE'}
                          </Text>
                        </View>
                        <Switch
                          value={on}
                          onValueChange={() => toggle(item)}
                          trackColor={{ false: colors.border, true: colors.primary }}
                          thumbColor={colors.card}
                          accessibilityLabel={`${on ? 'Disable' : 'Enable'} ${kind.toLowerCase()} schedule at ${item.time}`}
                        />
                      </View>

                      {isRinse ? (
                        <>
                          <View style={[styles.sourceRow, { borderTopColor: colors.border }]}>
                            <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
                              Source feeding
                            </Text>
                            <Text style={[styles.sourceTime, { color: colors.foreground }]}>
                              {feed ? format12(feed.time) : '—'}
                            </Text>
                          </View>
                          <Text style={[styles.rinseMeta, { color: colors.mutedForeground }]}>
                            {feed
                              ? `${secLabel(item.duration)} rinse · ${delay ?? 'review'} min delay after ${secLabel(feed.duration)} feed${on ? '' : ' · off with feeding'}`
                              : `${secLabel(item.duration)} rinse · no linked feeding`}
                          </Text>
                        </>
                      ) : (
                        <>
                          <Text style={[styles.metaLine, { color: colors.mutedForeground }]}>
                            {secLabel(item.duration)} feed  ·  {on ? 'Enabled' : 'Disabled'}
                          </Text>
                          <View style={[styles.linked, { backgroundColor: `${colors.muted}b3` }]}>
                            <View style={styles.linkedLabel}>
                              <Feather name="droplet" size={12} color="#647466" />
                              <Text style={styles.linkedLabelText}>Linked rinse</Text>
                            </View>
                            <Text
                              style={[
                                styles.linkedTime,
                                { color: rinse && on ? colors.primary : colors.mutedForeground },
                              ]}
                            >
                              {!rinse ? 'Needs review' : on ? format12(rinse.time) : 'Off'}
                            </Text>
                          </View>
                        </>
                      )}
                    </View>
                  );
                })}
              </View>
            ) : (
              <View style={[styles.empty, { borderColor: colors.border }]}>
                <Feather name={isRinse ? 'droplet' : 'calendar'} size={22} color={colors.primary} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  {loading
                    ? 'Loading schedules…'
                    : `No ${period.label.toLowerCase()} ${isRinse ? 'rinse' : ''} routines`.replace('  ', ' ')}
                </Text>
              </View>
            )}
          </View>
        );
      })}

      <Text style={[styles.footnote, { color: colors.mutedForeground }]}>
        Toggle changes are saved to the farm database and sent to the controller. Rinse times are
        calculated from each feeding time, feeding duration and delay.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16 },
  eyebrow: { fontFamily: MONO, fontSize: 10, letterSpacing: 1.3, marginBottom: 9 },
  title: { fontSize: 31, lineHeight: 34, fontWeight: '700', letterSpacing: -1.4 },
  lede: { fontSize: 13, lineHeight: 19, marginTop: 9, marginBottom: 18 },
  tabs: { flexDirection: 'row', gap: 3, padding: 4, borderWidth: 1, borderRadius: 10, marginBottom: 14 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingVertical: 10, borderRadius: 7 },
  tabText: { fontSize: 12, fontWeight: '600' },
  liveNote: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 12, borderRadius: 8, marginBottom: 22 },
  liveDot: { width: 7, height: 7, borderRadius: 4 },
  liveNoteText: { fontFamily: MONO, fontSize: 9, letterSpacing: 0.5 },
  introTitle: { fontSize: 13, fontWeight: '700' },
  introSub: { fontSize: 11, marginTop: 4, marginBottom: 14 },
  errorText: { fontSize: 11, lineHeight: 16, marginBottom: 14 },
  column: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 14 },
  columnHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12, marginBottom: 12, borderBottomWidth: 1 },
  columnTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  periodIcon: { width: 27, height: 27, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  periodName: { fontSize: 15, fontWeight: '700', letterSpacing: -0.3 },
  periodRange: { fontFamily: MONO, fontSize: 9, marginTop: 3 },
  count: { fontFamily: MONO, fontSize: 9 },
  stack: { gap: 9 },
  card: { borderWidth: 1, borderRadius: 9, padding: 13 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  time: { fontFamily: MONO, fontSize: 23, lineHeight: 26, fontWeight: '700', letterSpacing: -1.4 },
  kindLabel: { fontFamily: MONO, fontSize: 9, letterSpacing: 0.6, marginTop: 6 },
  metaLine: { fontSize: 11, marginTop: 10 },
  linked: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 11, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 6 },
  linkedLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  linkedLabelText: { fontSize: 10, color: '#647466' },
  linkedTime: { fontFamily: MONO, fontSize: 11, fontWeight: '700' },
  sourceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 13, paddingTop: 10, borderTopWidth: 1 },
  metaText: { fontSize: 11 },
  sourceTime: { fontFamily: MONO, fontSize: 11, fontWeight: '700' },
  rinseMeta: { fontSize: 10, lineHeight: 15, marginTop: 9 },
  empty: { alignItems: 'center', gap: 8, paddingVertical: 24, paddingHorizontal: 12, borderWidth: 1, borderStyle: 'dashed', borderRadius: 9 },
  emptyText: { fontSize: 12 },
  footnote: { fontSize: 10, lineHeight: 15, paddingHorizontal: 3, marginTop: 2 },
});