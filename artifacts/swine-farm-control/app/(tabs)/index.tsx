import React, { useMemo, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useFarmData } from '@/context/FarmDataContext';

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, system, schedules, logs, notifications, loading, connected, refresh, triggerManual } = useFarmData();
  const [refreshing, setRefreshing] = useState(false);
  const [running, setRunning] = useState<'feed' | 'rinse' | null>(null);
  const now = useMemo(() => new Date(), []);
  const active = schedules.filter((item) => item.enabled).slice().sort((a, b) => a.time.localeCompare(b.time));
  const feedSchedules = active.filter((item) => item.kind === 'Feeding');
  const currentTime = now.toTimeString().slice(0, 5);
  const nextFeed = feedSchedules.find((item) => item.time > currentTime)?.time ?? feedSchedules[0]?.time ?? '--:--';
  const feedLevel = Number(system?.feedLevelPercent ?? system?.feedLevel ?? 0);
  const systemStatus = String(system?.systemStatus ?? system?.status ?? '');
  const online = Boolean(system && (system.online ?? systemStatus.toLowerCase() !== 'offline'));
  const feederStatus = String(system?.feederStatus ?? 'IDLE').toUpperCase();
  const rinseStatus = String(system?.rinseStatus ?? system?.pumpStatus ?? 'IDLE').toUpperCase();
  const date = now.toLocaleDateString('en-PH', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).toUpperCase();
  const recentEvents = [...logs, ...notifications]
    .sort((a, b) => Number(b.timestamp ?? b.createdAt ?? 0) - Number(a.timestamp ?? a.createdAt ?? 0))
    .slice(0, 3);
  const displayName = 'Farm manager';
  const firstName = 'Manager';
  const greeting = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening';

  const refreshData = () => {
    setRefreshing(true);
    refresh();
    setTimeout(() => setRefreshing(false), 700);
  };

  const startAction = async (action: 'feed' | 'rinse') => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setRunning(action);
      await triggerManual(action);
    } catch (reason) {
      Alert.alert(
        'Command not sent',
        reason instanceof Error ? reason.message : 'Check the farm connection and try again.',
      );
    } finally {
      setTimeout(() => setRunning(null), action === 'feed' ? 2200 : 3800);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 76 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refreshData} tintColor={colors.primary} />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.hero, { paddingTop: insets.top + 10 }]}>
          <View style={styles.heroBrandRow}><View style={styles.brandLockup}><View style={styles.brandMark}><Image source={require('../../assets/images/logo.png')} style={styles.brandImage} resizeMode="cover" accessibilityLabel="Swine Farm Control logo" /></View><View><Text style={styles.heroBrandName}>SWINE FARM</Text><Text style={styles.heroBrandMeta}>CONTROL</Text></View></View><Pressable onPress={refreshData} accessibilityRole="button" accessibilityLabel="Refresh farm data" style={styles.heroRefresh}><Feather name="refresh-cw" size={16} color="#f4f0e5" /></Pressable></View>
          <Text style={styles.heroDate}>{date}</Text><Text style={styles.heroTitle}>{greeting}, {firstName}</Text>
          <View style={styles.heroStatus}><View style={[styles.heroDot, { backgroundColor: online ? '#b5c986' : '#d9a78d' }]} /><Text style={styles.heroStatusText}>Farm system is online</Text><Text style={styles.liveLabel}>LIVE</Text></View>
        </View>
        <View style={styles.content}>
          <View style={[styles.connectionBanner, { backgroundColor: colors.card, borderColor: colors.border }]}><View style={styles.connectionBannerIcon}><Feather name="wifi" size={15} color="#285541" /></View><View style={styles.connectionBannerCopy}><Text style={[styles.connectionBannerTitle, { color: colors.foreground }]}>Firebase connection</Text><Text style={[styles.connectionBannerMeta, { color: colors.mutedForeground }]}>{connected ? 'ESP32 · Live data' : 'Online'}</Text></View><Text style={[styles.connectionBannerState, { color: connected ? '#52734f' : colors.mutedForeground }]}>{connected ? 'CONNECTED' : 'ONLINE'}</Text></View>

        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>TODAY AT A GLANCE</Text>
        <View style={styles.metricsGrid}>
          <View style={[styles.metricCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.metricTop}>
              <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>Feed level</Text>
              <View style={[styles.metricIcon, { backgroundColor: colors.secondary }]}>
                <Feather name="package" size={16} color={colors.primary} />
              </View>
            </View>
            <Text style={[styles.metricValue, { color: colors.foreground }]}>
              {feedLevel > 0 ? `${feedLevel}%` : '—'}
            </Text>
            <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.max(0, Math.min(feedLevel, 100))}%`,
                    backgroundColor: feedLevel > 0 && feedLevel < 25 ? colors.accent : colors.primary,
                  },
                ]}
              />
            </View>
            <Text style={[
              styles.metricNote,
              { color: feedLevel > 0 && feedLevel < 25 ? colors.destructive : colors.primary },
            ]}>
              {feedLevel > 0 ? feedLevel < 25 ? 'Low supply' : 'Sufficient supply' : 'Awaiting sensor'}
            </Text>
          </View>

          <View style={[styles.metricCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.metricTop}>
              <Text style={[styles.metricLabel, { color: colors.mutedForeground }]}>Next feeding</Text>
              <View style={[styles.metricIcon, { backgroundColor: colors.secondary }]}>
                <Feather name="clock" size={16} color={colors.primary} />
              </View>
            </View>
            <Text style={[styles.metricValue, styles.monoValue, { color: colors.foreground }]}>{nextFeed}</Text>
            <Text style={[styles.metricNote, { color: colors.mutedForeground }]}>
              {nextFeed === '--:--' ? 'No active schedule' : 'Active routine'}
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, styles.sectionLabelTight, { color: colors.mutedForeground }]}>
            QUICK CONTROLS
          </Text>
          <Text style={[styles.safetyText, { color: colors.mutedForeground }]}>
            <Feather name="shield" size={12} color={colors.mutedForeground} /> Safety timers on
          </Text>
        </View>
        <View style={styles.actionsRow}>
          <Pressable
            testID="start-feeding"
            disabled={!!running || !online}
            onPress={() => startAction('feed')}
            style={({ pressed }) => [
              styles.actionButton,
              styles.actionPrimary,
              { backgroundColor: colors.primary, opacity: !online ? 0.52 : pressed || running ? 0.78 : 1 },
            ]}
          >
            <Feather name="play-circle" size={19} color="#fff" />
            <Text style={styles.actionPrimaryText}>{running === 'feed' ? 'Feeding…' : 'Start feeding'}</Text>
          </Pressable>
          <Pressable
            testID="start-rinse"
            disabled={!!running || !online}
            onPress={() => startAction('rinse')}
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: colors.card, borderColor: colors.border, opacity: !online ? 0.52 : pressed || running ? 0.78 : 1 },
            ]}
          >
            <Feather name="droplet" size={18} color={colors.primary} />
            <Text style={[styles.actionSecondaryText, { color: colors.primary }]}>
              {running === 'rinse' ? 'Rinsing…' : 'Start rinse'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, styles.sectionLabelTight, { color: colors.mutedForeground }]}>
            EQUIPMENT
          </Text>
          <Text style={[styles.safetyText, { color: colors.mutedForeground }]}>3 ONLINE</Text>
        </View>
        <View style={styles.equipmentGrid}>
          {[
            { label: 'FEEDING', name: 'Feeder', status: feederStatus, icon: 'package' as const },
            { label: 'CLEANING', name: 'Rinse', status: rinseStatus, icon: 'droplet' as const },
            { label: 'SYSTEM', name: 'Water pump', status: String(system?.pumpStatus ?? 'OFF').toUpperCase(), icon: 'cpu' as const },
          ].map((item) => (
            <View key={item.name} style={[styles.equipmentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.equipmentHeading}>
                <Feather name={item.icon} size={13} color={colors.mutedForeground} />
                <Text style={[styles.equipmentKicker, { color: colors.mutedForeground }]}>{item.label}</Text>
              </View>
              <Text style={[styles.equipmentName, { color: colors.foreground }]}>{item.name}</Text>
              <View style={styles.equipmentStatus}>
                <View style={[styles.equipmentDot, { backgroundColor: online ? '#87a36d' : colors.accent }]} />
                <Text style={[styles.equipmentStatusText, { color: colors.mutedForeground }]}>{online ? item.status : 'Offline'}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, styles.sectionLabelTight, { color: colors.mutedForeground }]}>
            UPCOMING
          </Text>
          <Feather name="calendar" size={15} color={colors.mutedForeground} />
        </View>
        <View style={[styles.listCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {active.slice(0, 3).map((item, index) => (
            <View
              key={`${item.id}-${index}`}
              style={[
                styles.timelineItem,
                index < Math.min(active.length, 3) - 1 && { borderBottomColor: colors.border, borderBottomWidth: 1 },
              ]}
            >
              <View style={[
                styles.timePill,
                { backgroundColor: item.kind === 'Feeding' ? colors.secondary : '#e9edf2' },
              ]}>
                <Text style={[
                  styles.timeText,
                  { color: item.kind === 'Feeding' ? colors.primary : '#506985' },
                ]}>
                  {item.time}
                </Text>
              </View>
              <View style={styles.timelineCopy}>
                <Text style={[styles.eventName, { color: colors.foreground }]}>
                  {item.kind === 'Feeding' ? 'Feeding routine' : 'Pen rinse cycle'}
                </Text>
                <Text style={[styles.eventMeta, { color: colors.mutedForeground }]}>
                  Scheduled · {item.duration}
                </Text>
              </View>
              <Text style={[styles.onBadge, { color: colors.primary, backgroundColor: colors.secondary }]}>ON</Text>
            </View>
          ))}
          {!active.length && (
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              No active schedules found in Firebase.
            </Text>
          )}
        </View>
        {/* Recent activity follows the upcoming schedule. */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, styles.sectionLabelTight, { color: colors.mutedForeground }]}>
            RECENT ACTIVITY
          </Text>
          <Feather name="activity" size={15} color={colors.mutedForeground} />
        </View>
        <View style={[styles.activityCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {recentEvents.map((event, index) => (
            <View
              key={`${event.id}-${index}`}
              style={[
                styles.activityItem,
                index < recentEvents.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: 1 },
              ]}
            >
              <View style={[styles.activityIcon, { backgroundColor: colors.secondary }]}>
                <Feather name="check" size={14} color={colors.primary} />
              </View>
              <View style={styles.activityCopy}>
                <Text style={[styles.activityTitle, { color: colors.foreground }]}>
                  {event.title ?? event.action ?? 'Farm system event'}
                </Text>
                <Text style={[styles.activityDetail, { color: colors.mutedForeground }]}>
                  {event.detail ?? 'Recorded by the farm controller'}
                </Text>
              </View>
              <Text style={[styles.activityTime, { color: colors.mutedForeground }]}>
                {event.timestamp || event.createdAt
                  ? new Date(Number(event.timestamp ?? event.createdAt)).toLocaleTimeString('en-PH', {
                    hour: 'numeric',
                    minute: '2-digit',
                  })
                  : 'Recent'}
              </Text>
            </View>
          ))}
          {!recentEvents.length && (
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              {loading ? 'Loading farm activity…' : 'No activity has been recorded yet.'}
            </Text>
          )}
        </View>

        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f4f0e5' },
  content: { paddingHorizontal: 18, paddingTop: 17 },
  hero: { backgroundColor: '#173d30', paddingHorizontal: 22, paddingBottom: 25, overflow: 'hidden' },
  heroBrandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  heroRefresh: { width: 35, height: 35, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  heroBrandName: { color: '#fffdf6', fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  heroBrandMeta: { color: '#d3c291', fontSize: 9, fontWeight: '500', letterSpacing: 2, marginTop: 3 },
  heroDate: { color: '#cfc69e', fontSize: 9, fontWeight: '700', letterSpacing: 1.4, marginBottom: 7 },
  heroTitle: { color: '#fffdf6', fontSize: 27, lineHeight: 32, fontWeight: '600', letterSpacing: -0.8 },
  heroStatus: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 13 },
  heroDot: { width: 7, height: 7, borderRadius: 4 },
  heroStatusText: { color: 'rgba(255,253,246,0.82)', fontSize: 11, fontWeight: '600' },
  liveLabel: { color: '#d8c792', fontSize: 9, fontFamily: 'monospace', marginLeft: 'auto', letterSpacing: 0.7 },
  connectionBanner: { minHeight: 59, borderWidth: 1, borderRadius: 13, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 22, elevation: 2, shadowColor: '#273226', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } },
  connectionBannerIcon: { width: 30, height: 30, borderRadius: 9, backgroundColor: '#e7eee5', alignItems: 'center', justifyContent: 'center' },
  connectionBannerCopy: { flex: 1 },
  connectionBannerTitle: { fontSize: 12, fontWeight: '700' },
  connectionBannerMeta: { fontSize: 10, marginTop: 2 },
  connectionBannerState: { fontSize: 9, fontFamily: 'monospace', letterSpacing: 0.3 },
  equipmentGrid: { flexDirection: 'row', gap: 9, marginBottom: 20 },
  equipmentCard: { flex: 1, minHeight: 82, borderWidth: 1, borderRadius: 11, padding: 10 },
  equipmentHeading: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  equipmentKicker: { fontSize: 9, fontWeight: '600', letterSpacing: 0.3 },
  equipmentName: { fontSize: 11, fontWeight: '700', marginTop: 7 },
  equipmentStatus: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  equipmentDot: { width: 5, height: 5, borderRadius: 3 },
  equipmentStatusText: { fontSize: 9, flexShrink: 1 },
  brandHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 25 },
  brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: { width: 35, height: 35, borderRadius: 10, borderBottomLeftRadius: 3, borderWidth: 1, borderColor: 'rgba(220,199,142,0.72)', overflow: 'hidden' },
  brandImage: { width: '100%', height: '100%', transform: [{ scale: 1.2 }] },
  brandName: { fontSize: 13, fontWeight: '700', letterSpacing: -0.2 },
  brandMeta: { fontSize: 9, letterSpacing: 1.1, fontWeight: '600', marginTop: 3 },
  refreshButton: { width: 40, height: 40, borderWidth: 1, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  pageHeading: { marginBottom: 23 },
  eyebrow: { fontSize: 9, fontWeight: '700', letterSpacing: 1.3, marginBottom: 8 },
  title: { fontSize: 28, lineHeight: 33, fontWeight: '700', letterSpacing: -0.9 },
  subtitle: { fontSize: 12, lineHeight: 18, marginTop: 7, maxWidth: 310 },
  sectionLabel: { fontSize: 10, letterSpacing: 1.1, fontWeight: '700', marginBottom: 10 },
  sectionLabelTight: { marginBottom: 0 },
  metricsGrid: { flexDirection: 'row', gap: 11, marginBottom: 18 },
  metricCard: { flex: 1, minWidth: 0, borderWidth: 1, borderRadius: 12, padding: 13, minHeight: 126 },
  metricTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  metricLabel: { fontSize: 11, fontWeight: '600' },
  metricIcon: { width: 29, height: 29, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  metricValue: { fontSize: 23, lineHeight: 28, fontWeight: '700', letterSpacing: -0.6 },
  monoValue: { fontFamily: 'monospace', fontSize: 20, letterSpacing: -1 },
  metricNote: { fontSize: 10, fontWeight: '600', marginTop: 9 },
  progressTrack: { height: 5, borderRadius: 3, overflow: 'hidden', marginTop: 8 },
  progressFill: { height: '100%', borderRadius: 3 },
  deviceCard: { overflow: 'hidden', borderRadius: 14, padding: 16, marginBottom: 19 },
  deviceRingLarge: { position: 'absolute', width: 220, height: 220, borderRadius: 110, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', right: -120, top: -120 },
  deviceRingSmall: { position: 'absolute', width: 148, height: 148, borderRadius: 74, borderWidth: 1, borderColor: 'rgba(223,168,63,0.19)', right: -80, top: -84 },
  deviceHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  deviceKicker: { color: '#e7d79d', fontSize: 9, letterSpacing: 1.2, fontWeight: '600' },
  deviceTitle: { color: '#fffdf5', fontSize: 19, fontWeight: '700', letterSpacing: -0.5, marginTop: 6 },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', borderRadius: 20, paddingHorizontal: 8, paddingVertical: 6 },
  statusPillOffline: { borderColor: 'rgba(255,255,255,0.3)' },
  statusPip: { width: 6, height: 6, borderRadius: 3 },
  statusPillText: { color: '#f0e6ba', fontSize: 9, fontWeight: '700', letterSpacing: 0.4 },
  deviceMeta: { color: 'rgba(255,253,245,0.68)', fontSize: 10, marginTop: 7, lineHeight: 15 },
  deviceMetrics: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 18, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.18)', paddingTop: 12 },
  deviceMetric: { width: '25%', paddingRight: 4 },
  deviceMetricValue: { color: '#fffdf5', fontSize: 11, fontFamily: 'monospace', fontWeight: '700' },
  deviceMetricLabel: { color: 'rgba(255,253,245,0.62)', fontSize: 9, marginTop: 5 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, marginTop: 2 },
  connectionCard: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, marginBottom: 19 },
  connectionRow: { minHeight: 43, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  connectionLabel: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  connectionDot: { width: 7, height: 7, borderRadius: 4 },
  connectionName: { fontSize: 11, fontWeight: '600' },
  connectionValue: { fontSize: 9, letterSpacing: 0.3, fontWeight: '700' },
  safetyText: { fontSize: 9, fontWeight: '600' },
  actionsRow: { flexDirection: 'row', gap: 9, marginTop: 10, marginBottom: 19 },
  actionButton: { flex: 1, height: 50, borderWidth: 1, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  actionPrimary: { borderColor: 'transparent' },
  actionPrimaryText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  actionSecondaryText: { fontSize: 11, fontWeight: '700' },
  listCard: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, marginBottom: 19 },
  timelineItem: { minHeight: 66, flexDirection: 'row', alignItems: 'center' },
  timePill: { paddingHorizontal: 8, paddingVertical: 7, borderRadius: 7, marginRight: 11 },
  timeText: { fontSize: 10, fontFamily: 'monospace', fontWeight: '700' },
  timelineCopy: { flex: 1, minWidth: 0 },
  eventName: { fontSize: 11, fontWeight: '700', marginBottom: 4 },
  eventMeta: { fontSize: 9 },
  onBadge: { fontSize: 9, fontWeight: '700', paddingHorizontal: 7, paddingVertical: 4, borderRadius: 5, overflow: 'hidden' },
  emptyText: { paddingVertical: 16, fontSize: 11, lineHeight: 16 },
  activityCard: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, marginBottom: 19 },
  activityItem: { minHeight: 63, flexDirection: 'row', alignItems: 'center', gap: 9 },
  activityIcon: { width: 29, height: 29, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  activityCopy: { flex: 1, minWidth: 0 },
  activityTitle: { fontSize: 10, fontWeight: '700', marginBottom: 3 },
  activityDetail: { fontSize: 9 },
  activityTime: { fontSize: 9, fontFamily: 'monospace' },
});
