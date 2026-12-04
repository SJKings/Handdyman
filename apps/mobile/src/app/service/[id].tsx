import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { formatNaira } from '@handdyman/shared';
import { Frame } from '../../components/Frame';
import { Button, Card, H, Icon, P, ServiceTile, UI_ICONS } from '../../components/ui';
import { useBooking } from '../../lib/booking';
import { C, useLayout } from '../../lib/theme';

export default function ServiceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { catalog, draft, setDraft, startService } = useBooking();
  const L = useLayout();
  const svc = catalog.services.find((s) => s.id === id);

  useEffect(() => { if (svc && draft.serviceId !== svc.id) startService(svc.id); }, [svc, draft.serviceId, startService]);

  if (!svc) {
    return (
      <Frame title="Service" back>
        <P>That service isn’t available. </P>
        <Button label="See all services" onPress={() => router.replace('/services')} style={{ marginTop: 16 }} />
      </Frame>
    );
  }

  const jobs = draft.serviceId === svc.id ? draft.jobs : [];
  const toggle = (jobId: string) => setDraft({ jobs: jobs.includes(jobId) ? jobs.filter((j) => j !== jobId) : [...jobs, jobId] });
  const total = svc.jobs.filter((j) => jobs.includes(j.id)).reduce((a, j) => a + j.price, 0);

  return (
    <Frame
      title={svc.label}
      back
      footer={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.muted, fontSize: 12 }}>{jobs.length} job{jobs.length === 1 ? '' : 's'} · estimate</Text>
            <Text style={{ fontWeight: '800', fontSize: 20, color: C.ink }}>{formatNaira(total)}</Text>
          </View>
          <Button label="Choose a time" disabled={!jobs.length || !catalog.acceptBookings} onPress={() => router.push('/book')} style={{ flex: 1.3 }} />
        </View>
      }
    >
      <View style={{ flexDirection: L.rail ? 'row' : 'column', gap: 18 }}>
        <Card style={{ flex: L.rail ? 0.8 : undefined, flexDirection: 'row', gap: 14, alignItems: 'center', backgroundColor: svc.bg, borderColor: svc.bg }}>
          <ServiceTile svc={{ ...svc, bg: C.white }} size={60} />
          <View style={{ flex: 1, gap: 4 }}>
            <H size={18}>{svc.tag}</H>
            <P color={C.ink}>{svc.desc}</P>
          </View>
        </Card>
        <View style={{ flex: L.rail ? 1.2 : undefined, gap: 10 }}>
          <H size={17}>What needs doing?</H>
          <P size={13}>Pick one or more. Final price is confirmed by the pro before work starts.</P>
          {svc.jobs.map((j) => {
            const on = jobs.includes(j.id);
            return (
              <Pressable key={j.id} onPress={() => toggle(j.id)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} style={[st.job, on && { borderColor: C.green2, backgroundColor: C.mintBg }]}>
                <View style={[st.box, on && { backgroundColor: C.green2, borderColor: C.green2 }]}>
                  {on ? <Icon d={UI_ICONS.check} size={14} color={C.white} stroke={3} /> : null}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '700', color: C.ink, fontSize: 15 }}>{j.label}</Text>
                  <Text style={{ color: C.muted, fontSize: 13 }}>{j.sub}</Text>
                </View>
                <Text style={{ fontWeight: '800', color: C.ink }}>{formatNaira(j.price)}</Text>
              </Pressable>
            );
          })}
          <View style={st.note}>
            <Icon d={UI_ICONS.shield} size={18} color={C.green2} />
            <P size={13} style={{ flex: 1 }}>Vetted pros, 30-day workmanship guarantee, no call-out fee.</P>
          </View>
        </View>
      </View>
    </Frame>
  );
}

const st = StyleSheet.create({
  job: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border, borderRadius: 16, padding: 14 },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  note: { flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: C.tile, borderRadius: 14, padding: 12, marginTop: 4 }
});
