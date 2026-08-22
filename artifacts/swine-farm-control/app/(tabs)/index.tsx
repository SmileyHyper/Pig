import React, { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';

const feedingTimes = ['06:30', '12:00', '17:30'];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [running, setRunning] = useState<'feed' | 'rinse' | null>(null);
  const [systemEnabled, setSystemEnabled] = useState<boolean>(true);
  const now = useMemo(() => new Date(), []);
  const nextFeed = feedingTimes.find((time) => time > now.toTimeString().slice(0, 5)) ?? feedingTimes[0];

  const startAction = async (action: 'feed' | 'rinse') => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setRunning(action);
    setTimeout(() => setRunning(null), action === 'feed' ? 2200 : 3800);
  };
  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 700);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 18, paddingBottom: 112 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>SATURDAY, AUG 22</Text>
            <Text style={[styles.title, { color: colors.foreground }]}>Good morning, Paul</Text>
          </View>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>PD</Text>
          </View>
        </View>

        <View style={[styles.statusBanner, { backgroundColor: systemEnabled ? '#e5f1e5' : '#fff0dc' }]}>
          <View style={[styles.statusDot, { backgroundColor: systemEnabled ? '#2d9c5b' : colors.accent }]} />
          <View style={styles.statusCopy}>
            <Text style={[styles.statusTitle, { color: colors.foreground }]}>{systemEnabled ? 'Farm system is online' : 'Automation paused'}</Text>
            <Text style={[styles.statusMeta, { color: colors.mutedForeground }]}>ESP32 · Wi-Fi connected · Updated just now</Text>
          </View>
          <Pressable onPress={() => setSystemEnabled((value) => !value)} hitSlop={12}>
            <Feather name="chevron-right" size={20} color={colors.mutedForeground} />
          </Pressable>
        </View>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>TODAY AT A GLANCE</Text>
        <View style={styles.metricsRow}>
          <View style={[styles.metric, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.metricIcon, { backgroundColor: '#fff2cf' }]}><Feather name="package" size={18} color="#ad7a00" /></View>
            <Text style={[styles.metricValue, { color: colors.foreground }]}>72%</Text>
            <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>Feed level</Text>
            <Text style={[styles.metricDetail, { color: '#2d9c5b' }]}>Sufficient supply</Text>
          </View>
          <View style={[styles.metric, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={[styles.metricIcon, { backgroundColor: '#e5f1e5' }]}><Feather name="clock" size={18} color={colors.primary} /></View>
            <Text style={[styles.metricValue, { color: colors.foreground }]}>{nextFeed}</Text>
            <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>Next feeding</Text>
            <Text style={[styles.metricDetail, { color: colors.mutedForeground }]}>in 2h 14m</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground, marginBottom: 0 }]}>QUICK CONTROLS</Text>
          <Text style={[styles.safetyText, { color: colors.mutedForeground }]}><Feather name="shield" size={13} /> Safety timers on</Text>
        </View>
        <View style={styles.actionsRow}>
          <Pressable testID="start-feeding" disabled={!!running || !systemEnabled} onPress={() => startAction('feed')} style={({ pressed }) => [styles.actionButton, { backgroundColor: colors.primary, opacity: pressed || running ? 0.78 : 1 }]}>
            <Feather name="play-circle" size={22} color="#fff" />
            <Text style={styles.actionText}>{running === 'feed' ? 'Feeding…' : 'Start feeding'}</Text>
          </Pressable>
          <Pressable testID="start-rinse" disabled={!!running || !systemEnabled} onPress={() => startAction('rinse')} style={({ pressed }) => [styles.actionButton, styles.rinseButton, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed || running ? 0.78 : 1 }]}>
            <Feather name="droplet" size={22} color={colors.primary} />
            <Text style={[styles.actionText, { color: colors.primary }]}>{running === 'rinse' ? 'Rinsing…' : 'Start rinse'}</Text>
          </Pressable>
        </View>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>UPCOMING</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.timelineItem}>
            <View style={[styles.timePill, { backgroundColor: '#e5f1e5' }]}><Text style={[styles.timeText, { color: colors.primary }]}>06:30</Text></View>
            <View style={styles.timelineCopy}><Text style={[styles.eventName, { color: colors.foreground }]}>Morning feeding</Text><Text style={[styles.eventMeta, { color: colors.mutedForeground }]}>Scheduled · 45 seconds</Text></View>
            <View style={[styles.enabledBadge, { backgroundColor: '#e5f1e5' }]}><Text style={{ color: '#2d9c5b', fontSize: 12, fontWeight: '700' }}>ON</Text></View>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.timelineItem}>
            <View style={[styles.timePill, { backgroundColor: '#e8eef8' }]}><Text style={{ color: '#4d6f9e', fontWeight: '700' }}>08:00</Text></View>
            <View style={styles.timelineCopy}><Text style={[styles.eventName, { color: colors.foreground }]}>Pen rinse cycle</Text><Text style={[styles.eventMeta, { color: colors.mutedForeground }]}>Scheduled · 3 minutes</Text></View>
            <View style={[styles.enabledBadge, { backgroundColor: '#e5f1e5' }]}><Text style={{ color: '#2d9c5b', fontSize: 12, fontWeight: '700' }}>ON</Text></View>
          </View>
        </View>
        <Pressable style={styles.viewAll} onPress={() => {}}><Text style={[styles.viewAllText, { color: colors.primary }]}>View all schedules</Text><Feather name="arrow-right" size={16} color={colors.primary} /></Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.4, marginBottom: 7 },
  title: { fontSize: 25, fontWeight: '700', letterSpacing: -0.6 },
  avatar: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  statusBanner: { borderRadius: 16, padding: 15, flexDirection: 'row', alignItems: 'center', marginBottom: 27 },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginRight: 11 },
  statusCopy: { flex: 1 },
  statusTitle: { fontSize: 14, fontWeight: '700', marginBottom: 3 },
  statusMeta: { fontSize: 11 },
  sectionLabel: { fontSize: 11, letterSpacing: 1.25, fontWeight: '700', marginBottom: 11 },
  metricsRow: { flexDirection: 'row', gap: 12, marginBottom: 26 },
  metric: { flex: 1, borderWidth: 1, borderRadius: 16, padding: 14 },
  metricIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 11 },
  metricValue: { fontSize: 24, fontWeight: '700', letterSpacing: -0.5, marginBottom: 3 },
  metricLabel: { fontSize: 12, marginBottom: 8 },
  metricDetail: { fontSize: 11, fontWeight: '600' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 11 },
  safetyText: { fontSize: 11, fontWeight: '600' },
  actionsRow: { flexDirection: 'row', gap: 10, marginBottom: 27 },
  actionButton: { flex: 1, height: 54, borderRadius: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  rinseButton: { borderWidth: 1 },
  actionText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  card: { borderRadius: 16, borderWidth: 1, paddingHorizontal: 15 },
  timelineItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
  timePill: { paddingHorizontal: 9, paddingVertical: 7, borderRadius: 8, marginRight: 12 },
  timeText: { fontWeight: '700' },
  timelineCopy: { flex: 1 },
  eventName: { fontSize: 14, fontWeight: '700', marginBottom: 4 },
  eventMeta: { fontSize: 11 },
  enabledBadge: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: 6 },
  divider: { height: 1 },
  viewAll: { alignSelf: 'flex-end', flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 13 },
  viewAllText: { fontSize: 13, fontWeight: '700' },
});