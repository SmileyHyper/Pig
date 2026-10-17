import React, { useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useFarmData } from '@/context/FarmDataContext';

const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' });

type Raw = Record<string, unknown>;
type Event = {
  key: string;
  title: string;
  type: string;
  status: string;
  detail: string;
  timestamp: number;
  source: 'log' | 'notification';
};

type IconName = React.ComponentProps<typeof Feather>['name'];

function iconFor(type: string, source: Event['source']): IconName {
  const t = type.toUpperCase();
  if (source === 'notification' || t.includes('SMS')) return 'bell';
  if (t.includes('FEED')) return 'package';
  if (t.includes('RINSE')) return 'droplet';
  if (t.includes('SYSTEM')) return 'cpu';
  return 'activity';
}

// Status badge palette copied from the web dashboard.
function badgeColors(status: string) {
  const s = status.toUpperCase();
  if (['SUCCESS', 'ONLINE', 'CONNECTED', 'IDLE', 'SENT'].includes(s)) return { bg: '#e2eee5', fg: '#326348' };
  if (['WARNING', 'IN_PROGRESS'].includes(s)) return { bg: '#f7ecd0', fg: '#94681c' };
  if (['ERROR', 'FAILED', 'FAIL'].includes(s)) return { bg: '#f5dfdc', fg: '#964137' };
  return { bg: '#efece7', fg: '#687d75' };
}

function formatTime(ts: number): string {
  if (!ts) return 'Recent';
  return new Date(ts).toLocaleString('en-PH', {
    timeZone: 'Asia/Manila',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function toEvent(raw: Raw, source: Event['source'], index: number): Event {
  const timestamp = Number(raw.timestamp ?? raw.createdAt ?? 0);
  const type = String(raw.type ?? (source === 'notification' ? 'NOTIFICATION' : 'SYSTEM'));
  const phone = raw.phone ? String(raw.phone) : '';
  return {
    key: `${source}-${String(raw.id ?? index)}-${index}`,
    // Your logs store `message`, not `title`/`action` — that is why every row said "Farm system event".
    title: String(raw.message ?? raw.title ?? raw.action ?? 'Farm system event'),
    type,
    status: String(raw.status ?? ''),
    detail: [type, phone].filter(Boolean).join(' · '),
    timestamp,
    source,
  };
}

export default function ActivityScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { logs, notifications, loading } = useFarmData();
  const [query, setQuery] = useState('');

  const events = useMemo(() => {
    const all = [
      ...(logs as Raw[]).map((l, i) => toEvent(l, 'log', i)),
      ...(notifications as Raw[]).map((n, i) => toEvent(n, 'notification', i)),
    ];
    return all.sort((a, b) => b.timestamp - a.timestamp).slice(0, 20);
  }, [logs, notifications]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return events;
    return events.filter((e) => `${e.type} ${e.title} ${e.status}`.toLowerCase().includes(q));
  }, [events, query]);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 18, paddingBottom: 112 }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.eyebrow, { color: colors.primary }]}>TRACEABLE OPERATIONS</Text>
      <Text style={[styles.title, { color: colors.foreground }]}>Activity logs</Text>
      <Text style={[styles.lede, { color: colors.mutedForeground }]}>
        Events from the controller and dashboard, as they happen.
      </Text>

      {/* Hero card — mirrors the web "system-hero" panel */}
      <View style={[styles.hero, { backgroundColor: colors.primary }]}>
        <View style={[styles.ring, styles.ringBig]} />
        <View style={[styles.ring, styles.ringSmall]} />
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroKicker}>FARM RECORDS</Text>
            <Text style={styles.heroTitle}>Recent events</Text>
          </View>
          <View style={styles.livePill}>
            <View style={styles.livePillDot} />
            <Text style={styles.livePillText}>LIVE</Text>
          </View>
        </View>
        <View style={styles.heroMetrics}>
          <View style={styles.heroMetric}>
            <Text style={styles.heroValue}>{events.length}</Text>
            <Text style={styles.heroLabel}>Latest events</Text>
          </View>
          <View style={styles.heroMetric}>
            <Text style={styles.heroValue}>{events.filter((e) => e.source === 'notification').length}</Text>
            <Text style={styles.heroLabel}>SMS notices</Text>
          </View>
        </View>
      </View>

      <View style={[styles.panel, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={[styles.toolbar, { borderBottomColor: colors.border }]}>
          <View>
            <Text style={[styles.panelTitle, { color: colors.foreground }]}>Event history</Text>
            <Text style={[styles.panelSub, { color: colors.mutedForeground }]}>
              Showing {filtered.length} {filtered.length === 1 ? 'event' : 'events'}
            </Text>
          </View>
        </View>
        <View style={[styles.search, { borderColor: colors.input, backgroundColor: colors.card }]}>
          <Feather name="search" size={15} color={colors.mutedForeground} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search activity"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.searchInput, { color: colors.foreground }]}
            autoCorrect={false}
            returnKeyType="search"
          />
        </View>

        {loading && !events.length ? (
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Loading activity…</Text>
        ) : null}

        {!loading && !filtered.length ? (
          <View style={styles.emptyBox}>
            <Feather name="search" size={26} color={colors.primary} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {events.length ? 'No matching activity' : 'No activity yet'}
            </Text>
            {!events.length ? (
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Events from your farm system will appear here.
              </Text>
            ) : null}
          </View>
        ) : null}

        {filtered.map((event, index) => {
          const badge = badgeColors(event.status);
          return (
            <View
              key={event.key}
              style={[
                styles.row,
                index > 0 && { borderTopColor: colors.border, borderTopWidth: 1 },
              ]}
            >
              <View style={[styles.rowIcon, { backgroundColor: colors.secondary }]}>
                <Feather name={iconFor(event.type, event.source)} size={14} color={colors.primary} />
              </View>
              <View style={styles.rowCopy}>
                <Text style={[styles.rowTitle, { color: colors.foreground }]}>{event.title}</Text>
                <Text style={[styles.rowDetail, { color: colors.mutedForeground }]}>{event.detail}</Text>
                <Text style={[styles.rowTime, { color: colors.mutedForeground }]}>
                  {formatTime(event.timestamp)}
                </Text>
              </View>
              {event.status ? (
                <View style={[styles.badge, { backgroundColor: badge.bg }]}>
                  <View style={[styles.badgeDot, { backgroundColor: badge.fg }]} />
                  <Text style={[styles.badgeText, { color: badge.fg }]}>{event.status}</Text>
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16 },
  eyebrow: { fontFamily: MONO, fontSize: 10, letterSpacing: 1.3, marginBottom: 9 },
  title: { fontSize: 31, lineHeight: 34, fontWeight: '700', letterSpacing: -1.4 },
  lede: { fontSize: 13, lineHeight: 19, marginTop: 9, marginBottom: 20 },
  hero: { borderRadius: 12, padding: 18, marginBottom: 16, overflow: 'hidden' },
  ring: { position: 'absolute', borderWidth: 1, borderColor: 'rgba(239,220,145,0.2)', borderRadius: 999 },
  ringBig: { width: 240, height: 240, right: -90, top: -120 },
  ringSmall: { width: 160, height: 160, right: -34, top: -66 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroKicker: { fontFamily: MONO, fontSize: 10, letterSpacing: 1.2, color: '#e1d28d' },
  heroTitle: { fontSize: 22, fontWeight: '700', letterSpacing: -1, color: '#fdfdfb', marginTop: 7 },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', borderRadius: 99, paddingVertical: 5, paddingHorizontal: 9 },
  livePillDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#dec267' },
  livePillText: { fontFamily: MONO, fontSize: 10, color: '#e9dfaa' },
  heroMetrics: { flexDirection: 'row', gap: 10, marginTop: 26 },
  heroMetric: { flex: 1, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.18)', paddingTop: 11 },
  heroValue: { fontFamily: MONO, fontSize: 20, color: '#fdfdfb', letterSpacing: -1 },
  heroLabel: { fontSize: 10, color: 'rgba(244,240,222,0.63)', marginTop: 4 },
  panel: { borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
  toolbar: { padding: 16, borderBottomWidth: 1 },
  panelTitle: { fontSize: 14, fontWeight: '700', letterSpacing: -0.3 },
  panelSub: { fontSize: 11, marginTop: 4 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 9, margin: 14, marginBottom: 6, paddingHorizontal: 11, height: 38, borderWidth: 1, borderRadius: 7 },
  searchInput: { flex: 1, fontSize: 12, paddingVertical: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 13, paddingHorizontal: 14 },
  rowIcon: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  rowCopy: { flex: 1, minWidth: 0 },
  rowTitle: { fontSize: 12, fontWeight: '700' },
  rowDetail: { fontFamily: MONO, fontSize: 9, marginTop: 4 },
  rowTime: { fontFamily: MONO, fontSize: 9, marginTop: 3 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 99, paddingVertical: 4, paddingHorizontal: 8 },
  badgeDot: { width: 4, height: 4, borderRadius: 2, opacity: 0.72 },
  badgeText: { fontFamily: MONO, fontSize: 9 },
  emptyBox: { alignItems: 'center', gap: 8, paddingVertical: 36, paddingHorizontal: 20 },
  emptyTitle: { fontSize: 14, fontWeight: '700' },
  emptyText: { fontSize: 11, lineHeight: 17, textAlign: 'center', paddingVertical: 12 },
});