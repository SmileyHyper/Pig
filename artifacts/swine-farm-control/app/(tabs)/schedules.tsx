import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';

type Schedule = { id: string; kind: 'Feeding' | 'Rinse'; time: string; duration: string; enabled: boolean };
const initial: Schedule[] = [
  { id: '1', kind: 'Feeding', time: '06:30', duration: '45 sec', enabled: true },
  { id: '2', kind: 'Feeding', time: '12:00', duration: '45 sec', enabled: true },
  { id: '3', kind: 'Feeding', time: '17:30', duration: '50 sec', enabled: true },
  { id: '4', kind: 'Rinse', time: '08:00', duration: '3 min', enabled: true },
];
export default function SchedulesScreen() {
  const colors = useColors(); const insets = useSafeAreaInsets(); const [schedules, setSchedules] = useState<Schedule[]>(initial);
  useEffect(() => { AsyncStorage.getItem('swine-schedules').then((value) => { if (value) setSchedules(JSON.parse(value) as Schedule[]); }); }, []);
  const toggle = (id: string) => { const next = schedules.map((item) => item.id === id ? { ...item, enabled: !item.enabled } : item); setSchedules(next); AsyncStorage.setItem('swine-schedules', JSON.stringify(next)); };
  const add = () => Alert.alert('Add schedule', 'Schedule editor is ready for your Firebase-connected version. This demo keeps your existing schedule set safely on-device.');
  return <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={[styles.content, { paddingTop: insets.top + 18, paddingBottom: 110 }]} showsVerticalScrollIndicator={false}>
    <View style={styles.top}><View><Text style={[styles.eyebrow, { color: colors.primary }]}>FARM ROUTINES</Text><Text style={[styles.title, { color: colors.foreground }]}>Schedules</Text></View><Pressable onPress={add} style={[styles.add, { backgroundColor: colors.primary }]}><Feather name="plus" size={20} color="#fff" /></Pressable></View>
    <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Set the rhythm for feeding and keeping the pens clean.</Text>
    {(['Feeding', 'Rinse'] as const).map((kind) => <View key={kind} style={styles.group}><Text style={[styles.groupTitle, { color: colors.foreground }]}>{kind === 'Feeding' ? 'FEEDING TIMES' : 'RINSE TIMES'}</Text>{schedules.filter((item) => item.kind === kind).map((item) => <View key={item.id} style={[styles.row, { backgroundColor: colors.card, borderColor: colors.border }]}><View style={[styles.kindIcon, { backgroundColor: kind === 'Feeding' ? '#fff2cf' : '#e8eef8' }]}><Feather name={kind === 'Feeding' ? 'package' : 'droplet'} size={18} color={kind === 'Feeding' ? '#ad7a00' : '#4d6f9e'} /></View><View style={styles.rowText}><Text style={[styles.time, { color: colors.foreground }]}>{item.time}</Text><Text style={[styles.duration, { color: colors.mutedForeground }]}>{kind} · {item.duration}</Text></View><Switch value={item.enabled} onValueChange={() => toggle(item.id)} trackColor={{ false: colors.border, true: '#9cc6a7' }} thumbColor={item.enabled ? colors.primary : '#f3f4f2'} /></View>)}</View>)}
    <View style={[styles.note, { backgroundColor: '#e5f1e5' }]}><Feather name="info" size={16} color={colors.primary} /><Text style={[styles.noteText, { color: colors.primary }]}>Schedules run in Asia/Manila time. Changes are saved locally until the farm database is connected.</Text></View>
  </ScrollView>;
}
const styles = StyleSheet.create({ content: { paddingHorizontal: 20 }, top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }, eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.4, marginBottom: 7 }, title: { fontSize: 28, fontWeight: '700' }, subtitle: { fontSize: 14, lineHeight: 21, marginBottom: 27, maxWidth: 310 }, add: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' }, group: { marginBottom: 25 }, groupTitle: { fontSize: 11, letterSpacing: 1.2, fontWeight: '700', marginBottom: 10 }, row: { borderRadius: 16, borderWidth: 1, padding: 14, flexDirection: 'row', alignItems: 'center', marginBottom: 9 }, kindIcon: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginRight: 12 }, rowText: { flex: 1 }, time: { fontSize: 18, fontWeight: '700', marginBottom: 4 }, duration: { fontSize: 12 }, note: { borderRadius: 14, padding: 14, flexDirection: 'row', gap: 10 }, noteText: { flex: 1, fontSize: 12, lineHeight: 18, fontWeight: '600' } });