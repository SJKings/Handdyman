import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { areaLabel, formatNaira } from '@handdyman/shared';
import { Frame } from '../components/Frame';
import { Banner, Card, Chip, H, Icon, Logo, P, ServiceTile, UI_ICONS } from '../components/ui';
import { useBooking } from '../lib/booking';
import { C, useLayout } from '../lib/theme';

export default function Home() {
  const { catalog, area, setArea, startService } = useBooking();
  const L = useLayout();
  const [q, setQ] = useState('');
  const [areaOpen, setAreaOpen] = useState(false);
  const visible = catalog.services.filter((s) => !s.hidden);
  const shown = q.trim()
    ? visible.filter((s) => (s.label + ' ' + s.tag + ' ' + s.jobs.map((j) => j.label).join(' ')).toLowerCase().includes(q.trim().toLowerCase()))
    : visible.slice(0, L.size === 'tab10' ? 12 : 8);
  const cols = L.size === 'tab10' ? 6 : 4;
  const open = (id: string) => { startService(id); router.push({ pathname: '/service/[id]', params: { id } }); };

  return (
    <Frame>
      <View style={{ gap: 20 }}>
        {!L.rail ? (
          <View style={st.top}>
            <Logo size={28} />
            <Pressable onPress={() => setAreaOpen(true)} style={st.area} accessibilityLabel="Change area">
              <Icon d={UI_ICONS.pin} size={16} color={C.green2} />
              <Text style={{ fontWeight: '700', color: C.ink }}>{area}</Text>
            </Pressable>
          </View>
        ) : (
          <View style={st.top}>
            <H size={26}>Good to see you</H>
            <Pressable onPress={() => setAreaOpen(true)} style={st.area} accessibilityLabel="Change area" accessibilityRole="button">
              <Icon d={UI_ICONS.pin} size={16} color={C.green2} />
              <Text style={{ fontWeight: '700', color: C.ink }}>{areaLabel(area)}</Text>
            </Pressable>
          </View>
        )}

        <View style={st.hero}>
          <View style={{ flex: 1, gap: 8 }}>
            <Text style={{ color: C.mint, fontWeight: '800', fontSize: 12, letterSpacing: 1 }}>VETTED PROS · SAME-DAY VISITS</Text>
            <H size={L.wide ? 30 : 25} color={C.white}>Fix it today. No sign-up needed.</H>
            <P color="#C9E6DA">Pick a service, choose a time, get a booking code. That’s it.</P>
          </View>
        </View>

        <View style={st.search}>
          <Icon d={UI_ICONS.search} size={18} color={C.muted} />
          <TextInput value={q} onChangeText={setQ} placeholder="What needs fixing? e.g. leaking tap" placeholderTextColor="#8A9893" style={{ flex: 1, fontSize: 16, color: C.ink, paddingVertical: 12 }} returnKeyType="search" />
        </View>

        {catalog.offline ? <Banner text="Showing saved prices — we’ll update them when you’re online." /> : null}
        {!catalog.acceptBookings ? <Banner tone="error" text="We’re not taking new bookings right now. Please check back soon." /> : null}

        <View style={{ gap: 12 }}>
          <View style={st.rowBetween}>
            <H size={18}>{q ? `Results for “${q}”` : 'Services'}</H>
            {!q ? <Pressable onPress={() => router.navigate('/services')}><Text style={st.link}>See all</Text></Pressable> : null}
          </View>
          <View style={st.grid}>
            {shown.map((s) => (
              <Pressable key={s.id} onPress={() => open(s.id)} style={[st.cell, { width: `${100 / cols}%` }]} accessibilityLabel={s.label}>
                <ServiceTile svc={s} size={L.wide ? 64 : 56} />
                <Text style={st.cellText} numberOfLines={1}>{s.label}</Text>
              </Pressable>
            ))}
            {shown.length === 0 ? <P>No service matches that yet — try “plumbing” or “AC”.</P> : null}
          </View>
        </View>

        {catalog.offers.length ? (
          <View style={{ gap: 10 }}>
            <H size={18}>Offers</H>
            <View style={{ flexDirection: L.wide ? 'row' : 'column', gap: 10 }}>
              {catalog.offers.map((o) => (
                <Card key={o.code} style={{ flex: L.wide ? 1 : undefined, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <View style={st.offerIcon}><Icon d={UI_ICONS.tag} size={20} color={C.violet} /></View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '800', color: C.ink }}>{o.code}</Text>
                    <P size={13}>{o.desc}</P>
                  </View>
                </Card>
              ))}
            </View>
          </View>
        ) : null}

        <View style={{ flexDirection: L.wide ? 'row' : 'column', gap: 12 }}>
          <Card style={{ flex: 1, gap: 8 }}>
            <H size={17}>Already booked?</H>
            <P>Use your booking code to see your pro, move the visit or cancel.</P>
            <Pressable onPress={() => router.navigate('/track')} style={st.inlineBtn}><Text style={st.link}>Find my booking</Text><Icon d={UI_ICONS.chevron} size={16} color={C.green2} /></Pressable>
          </Card>
          <Card style={{ flex: 1, gap: 8 }}>
            <H size={17}>Popular right now</H>
            {visible.slice(0, 3).map((s) => (
              <Pressable key={s.id} onPress={() => open(s.id)} style={st.popular}>
                <ServiceTile svc={s} size={36} />
                <Text style={{ flex: 1, fontWeight: '700', color: C.ink }}>{s.label}</Text>
                <Text style={{ color: C.muted, fontSize: 13 }}>from {formatNaira(s.from)}</Text>
              </Pressable>
            ))}
          </Card>
        </View>
      </View>

      <Modal visible={areaOpen} transparent animationType="fade" onRequestClose={() => setAreaOpen(false)}>
        <Pressable style={st.backdrop} onPress={() => setAreaOpen(false)}>
          <Pressable style={st.sheet} onPress={() => {}}>
            <H size={18}>Where should we come?</H>
            <P>We currently cover these parts of Lagos and Abuja.</P>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
              {catalog.areas.map((a) => <Chip key={a} label={a} active={a === area} onPress={() => { setArea(a); setAreaOpen(false); }} />)}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </Frame>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  area: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.tile, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
  hero: { backgroundColor: C.green, borderRadius: 24, padding: 22, flexDirection: 'row' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border, borderRadius: 16, paddingHorizontal: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  link: { color: C.green2, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
  cell: { alignItems: 'center', gap: 8 },
  cellText: { fontSize: 13, fontWeight: '700', color: C.ink, textAlign: 'center' },
  offerIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#EEF0FF', alignItems: 'center', justifyContent: 'center' },
  inlineBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  popular: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,31,26,0.4)', justifyContent: 'flex-end', alignItems: 'center' },
  sheet: { backgroundColor: C.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, gap: 6, width: '100%', maxWidth: 640 }
});
