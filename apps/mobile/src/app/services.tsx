import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { formatNaira } from '@handdyman/shared';
import { Frame } from '../components/Frame';
import { Icon, P, ServiceTile, UI_ICONS } from '../components/ui';
import { useBooking } from '../lib/booking';
import { C, useLayout } from '../lib/theme';

export default function Services() {
  const { catalog, startService } = useBooking();
  const L = useLayout();
  const cols = L.size === 'tab10' ? 3 : L.size === 'tab7' ? 2 : 1;
  return (
    <Frame title="All services">
      <P style={{ marginBottom: 14 }}>Fixed starting prices in Naira. Pay the pro after the job, or online.</P>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 }}>
        {catalog.services.filter((s) => !s.hidden).map((s) => (
          <View key={s.id} style={{ width: `${100 / cols}%`, padding: 6 }}>
            <Pressable onPress={() => { startService(s.id); router.push({ pathname: '/service/[id]', params: { id: s.id } }); }} style={({ pressed }) => [st.row, pressed && { opacity: 0.8 }]}>
              <ServiceTile svc={s} size={50} />
              <View style={{ flex: 1, gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={st.name}>{s.label}</Text>
                  {s.badge ? <Text style={st.badge}>{s.badge}</Text> : null}
                </View>
                <Text style={st.tag} numberOfLines={1}>{s.tag}</Text>
                <Text style={st.price}>from {formatNaira(s.from)}</Text>
              </View>
              <Icon d={UI_ICONS.chevron} size={18} color={C.muted} />
            </Pressable>
          </View>
        ))}
      </View>
    </Frame>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.white, borderRadius: 18, borderWidth: 1, borderColor: C.border, padding: 14 },
  name: { fontSize: 16, fontWeight: '800', color: C.ink },
  badge: { fontSize: 11, fontWeight: '800', color: C.violet, backgroundColor: '#EEF0FF', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  tag: { fontSize: 13, color: C.muted },
  price: { fontSize: 13, color: C.green2, fontWeight: '700' }
});
