import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { digits, formatNaira, normalizeCode, type PublicBooking } from '@handdyman/shared';
import { Frame } from '../components/Frame';
import { Banner, Button, Card, Chip, Field, H, Icon, P, UI_ICONS } from '../components/ui';
import { useBooking } from '../lib/booking';
import { api, ApiError } from '../lib/api';
import { C, useLayout } from '../lib/theme';

const STEPS: { key: PublicBooking['status']; label: string }[] = [
  { key: 'new', label: 'Booked' },
  { key: 'assigned', label: 'Pro assigned' },
  { key: 'onway', label: 'On the way' },
  { key: 'done', label: 'Done' }
];

export default function Track() {
  const params = useLocalSearchParams<{ code?: string }>();
  const { current, setCurrent, catalog } = useBooking();
  const L = useLayout();
  const [code, setCode] = useState(params.code || current?.booking.code || '');
  const [last4, setLast4] = useState(current?.last4 ? digits(current.last4).slice(-4) : '');
  const [b, setB] = useState<PublicBooking | null>(current && (!params.code || params.code === current.booking.code) ? current.booking : null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [moving, setMoving] = useState(false);
  const [day, setDay] = useState('');
  const [slot, setSlot] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => { if (params.code) setCode(params.code); }, [params.code]);

  // Refresh the shown booking so status changes made by the admin show up
  useEffect(() => {
    if (!b) return;
    const key = digits(last4).slice(-4);
    if (key.length !== 4) return;
    api.find(b.code, key).then((r) => setB(r.booking)).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function find() {
    setErr(''); setInfo('');
    const c = normalizeCode(code);
    const l4 = digits(last4).slice(-4);
    if (!/^HD-[A-Z0-9]{5}$/.test(c)) return setErr('Enter the code from your SMS, like HD-7K3Q9.');
    if (l4.length !== 4) return setErr('Enter the last 4 digits of the phone number you booked with.');
    setBusy(true);
    try {
      const r = await api.find(c, l4);
      setB(r.booking); setCurrent(r.booking, l4); setCode(c); setMoving(false); setConfirmCancel(false);
    } catch (e) { setErr((e as ApiError).message); setB(null); } finally { setBusy(false); }
  }

  async function reschedule() {
    if (!b || !day || !slot) return setErr('Pick a new day and time.');
    setBusy(true); setErr('');
    try {
      const r = await api.reschedule(b.code, digits(last4).slice(-4), day, slot);
      setB(r.booking); setCurrent(r.booking, last4); setMoving(false); setInfo('Visit moved. Your pro has been told.');
    } catch (e) { setErr((e as ApiError).message); } finally { setBusy(false); }
  }

  async function cancel() {
    if (!b) return;
    if (!confirmCancel) { setConfirmCancel(true); return; }
    setBusy(true); setErr('');
    try {
      const r = await api.cancel(b.code, digits(last4).slice(-4));
      setB(r.booking); setCurrent(r.booking, last4); setConfirmCancel(false); setInfo('Booking cancelled. No charge.');
    } catch (e) { setErr((e as ApiError).message); } finally { setBusy(false); }
  }

  const active = b && b.status !== 'cancelled' && b.status !== 'done';
  const stepIndex = b ? STEPS.findIndex((s) => s.key === b.status) : -1;
  const phone = digits(catalog.supportPhone);

  const form = (
    <Card style={{ gap: 12 }}>
      <H size={17}>Find your booking</H>
      <Field label="Booking code" value={code} onChangeText={(t) => setCode(t.toUpperCase())} placeholder="HD-7K3Q9" autoCapitalize="characters" autoCorrect={false} />
      <Field label="Last 4 digits of your phone" value={last4} onChangeText={(t) => setLast4(digits(t).slice(0, 4))} placeholder="4821" keyboardType="number-pad" maxLength={4} />
      <Button label="Show my booking" kind="dark" onPress={find} busy={busy && !b} />
      <P size={12}>Lost your code? Go to Help and we’ll text it to you again.</P>
    </Card>
  );

  return (
    <Frame title="My booking">
      <View style={{ flexDirection: L.rail ? 'row' : 'column', gap: 18, alignItems: 'flex-start' }}>
        <View style={{ width: L.rail ? 340 : '100%', gap: 12 }}>
          {form}
          {err ? <Banner tone="error" text={err} /> : null}
          {info ? <Banner tone="ok" text={info} /> : null}
        </View>

        {b ? (
          <View style={{ flex: L.rail ? 1 : undefined, width: L.rail ? undefined : '100%', gap: 14 }}>
            <Card style={{ gap: 14 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View>
                  <Text style={{ color: C.muted, fontSize: 12, fontWeight: '700' }}>BOOKING</Text>
                  <Text style={{ fontSize: 22, fontWeight: '800', color: C.ink, letterSpacing: 1 }}>{b.code}</Text>
                </View>
                <Text style={[st.pill, b.status === 'cancelled' ? { backgroundColor: '#FBE9E5', color: C.danger } : null]}>{b.statusLabel}</Text>
              </View>

              {b.status !== 'cancelled' ? (
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {STEPS.map((s, i) => (
                    <View key={s.key} style={{ flex: 1, gap: 6 }}>
                      <View style={{ height: 5, borderRadius: 3, backgroundColor: i <= stepIndex ? C.mint : C.border }} />
                      <Text style={{ fontSize: 11, fontWeight: '700', color: i <= stepIndex ? C.green2 : C.muted }}>{s.label}</Text>
                    </View>
                  ))}
                </View>
              ) : null}

              <Row icon={UI_ICONS.grid} text={`${b.serviceLabel} — ${b.jobs.map((j) => j.label).join(', ')}`} />
              <Row icon={UI_ICONS.calendar} text={`${b.dayLabel}, ${b.slot}${b.rescheduled ? ' (moved)' : ''}`} />
              <Row icon={UI_ICONS.pin} text={`${b.street}, ${b.area}`} />
              <Row icon={UI_ICONS.tag} text={`${formatNaira(b.total)} · ${b.pay === 'now' ? 'pay online' : 'pay after the job'}`} />
            </Card>

            {b.pro ? (
              <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={[st.avatar, { backgroundColor: b.pro.color || C.violet }]}><Text style={{ color: C.white, fontWeight: '800' }}>{b.pro.ini}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: C.ink }}>{b.pro.name}</Text>
                  <P size={13}>★ {b.pro.rating} · your Handdyman pro</P>
                </View>
                {phone ? (
                  <Pressable style={st.round} accessibilityLabel="Call support about your pro" onPress={() => Linking.openURL(`tel:+${phone}`)}>
                    <Icon d={UI_ICONS.phone} size={18} color={C.green2} />
                  </Pressable>
                ) : null}
              </Card>
            ) : active ? <Banner text="We’re matching you with a nearby pro. You’ll get an SMS when they’re assigned." /> : null}

            {active ? (
              <Card style={{ gap: 12 }}>
                {!moving ? (
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <Button label="Move visit" kind="ghost" icon={UI_ICONS.clock} onPress={() => { setMoving(true); setConfirmCancel(false); setDay(b.day); setSlot(b.slot); }} style={{ flex: 1 }} />
                    <Button label={confirmCancel ? 'Tap again to cancel' : 'Cancel'} kind="danger" onPress={cancel} busy={busy && confirmCancel} style={{ flex: 1 }} />
                  </View>
                ) : (
                  <View style={{ gap: 10 }}>
                    <H size={16}>Pick a new time</H>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                      {catalog.days.map((d) => <Chip key={d.iso} label={`${d.dow} ${d.num}`} active={day === d.iso} onPress={() => setDay(d.iso)} />)}
                    </ScrollView>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                      {catalog.slots.map((sl) => <Chip key={sl} label={sl} active={slot === sl} onPress={() => setSlot(sl)} />)}
                    </View>
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <Button label="Keep current" kind="ghost" onPress={() => setMoving(false)} style={{ flex: 1 }} />
                      <Button label="Move visit" onPress={reschedule} busy={busy} style={{ flex: 1 }} />
                    </View>
                  </View>
                )}
              </Card>
            ) : null}
          </View>
        ) : null}
      </View>
    </Frame>
  );
}

function Row({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
      <Icon d={icon} size={18} color={C.muted} />
      <Text style={{ flex: 1, color: C.ink, fontSize: 14 }}>{text}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  pill: { backgroundColor: C.mintBg, color: C.green2, fontWeight: '800', fontSize: 12, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, overflow: 'hidden' },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.mintBg, alignItems: 'center', justifyContent: 'center' }
});
