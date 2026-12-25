import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useFarmData } from '@/context/FarmDataContext';

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { notifications, loading } = useFarmData();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const items = [...notifications].sort((a, b) => Number(b.timestamp ?? 0) - Number(a.timestamp ?? 0));
  const unreadCount = items.filter(item => !item.read).length;
  const visible = items.filter(item => filter === 'all' || !item.read);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 18, paddingBottom: 112 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.eyebrow, { color: colors.primary }]}>IN-APP INBOX</Text>
      <Text style={[styles.title, { color: colors.foreground }]}>Notifications</Text>
      <Text style={[styles.lede, { color: colors.mutedForeground }]}>
        Farm alerts delivered in this dashboard.
      </Text>

      <View style={[styles.toolbar, { borderBottomColor: colors.border }]}>
        <View style={styles.notificationFilter}>
          <Pressable onPress={() => setFilter('all')} style={[styles.filterButton, filter === 'all' && { backgroundColor: colors.secondary }]}>
            <Text style={[styles.filterButtonText, filter === 'all' && { color: colors.primary }]}>All</Text>
          </Pressable>
          <Pressable onPress={() => setFilter('unread')} style={[styles.filterButton, filter === 'unread' && { backgroundColor: colors.secondary }]}>
            <Text style={[styles.filterButtonText, filter === 'unread' && { color: colors.primary }]}>Unread ({unreadCount})</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.list}>
        {visible.map(item => (
          <View key={item.id} style={[styles.notificationRow, !item.read && styles.unread]}>
            <View style={styles.notificationIcon}><Feather name="bell" size={16} color={colors.primary} /></View>
            <View style={styles.notificationBody}>
              <View style={styles.notificationHeading}>
                <Text style={[styles.notificationPriority, { color: colors.primary }]}>{item.priority}</Text>
                <Text style={[styles.notificationTitle, { color: colors.foreground }]}>{item.title}</Text>
              </View>
              <Text style={[styles.notificationMessage, { color: colors.foreground }]}>{item.message}</Text>
              <Text style={[styles.notificationDate, { color: colors.mutedForeground }]}>{new Date(item.timestamp).toLocaleString()}</Text>
            </View>
          </View>
        ))}
        {!visible.length && (
            <View style={styles.emptyBox}>
            <Feather name="bell" size={26} color={colors.primary} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              {filter === 'unread' ? 'You’re all caught up' : 'No notifications yet'}
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Farm alerts will appear here when the controller reports them.
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16 },
  eyebrow: { fontSize: 10, letterSpacing: 1.3, marginBottom: 9 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.9 },
  lede: { fontSize: 12, lineHeight: 18, marginTop: 7, marginBottom: 20 },
  toolbar: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, paddingBottom: 12, borderBottomWidth: 1 },
  notificationFilter: { flexDirection: 'row', gap: 8 },
  filterButton: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 20 },
  filterButtonText: { fontSize: 12, fontWeight: '600' },
  list: { gap: 12 },
  notificationRow: { flexDirection: 'row', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  unread: { backgroundColor: '#f9fafb' },
  notificationIcon: { marginRight: 12, paddingTop: 4 },
  notificationBody: { flex: 1 },
  notificationHeading: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  notificationPriority: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  notificationTitle: { fontSize: 14, fontWeight: '700' },
  notificationMessage: { fontSize: 12, marginBottom: 4 },
  notificationDate: { fontSize: 10, color: '#6b7280' },
  emptyBox: { alignItems: 'center', gap: 8, paddingVertical: 36, paddingHorizontal: 20 },
  emptyTitle: { fontSize: 14, fontWeight: '700' },
  emptyText: { fontSize: 11, lineHeight: 17, textAlign: 'center', paddingVertical: 12 },
});