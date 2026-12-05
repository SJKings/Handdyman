import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { formatNaira, validateBooking, type BookingInput } from '@handdyman/shared';
import { Frame } from '../components/Frame';
import { Banner, Button, Card, Chip, Field, H, Icon, P, ServiceTile, UI_ICONS } from '../components/ui';
import { useBooking } from '../lib/booking';
import { api, ApiError } from '../lib/api';
import { C, useLayout } from '../lib/theme';

type Errors = Partial<Record<keyof BookingInput, string>>;

export default function Book() {
  const { catalog, draft, setDraft: saveDraft, setCurrent } = useBooking();
  const L = useLayout();
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const svc = catalog.services.find((s) => s.id === draft.serviceId);
  // Editing a field clears its error message (and the banner once nothing is left to fix)
  const setDraft = (patch: Parameters<typeof saveDraft>[0]) => {
    saveDraft(patch);
    const keys = Object.keys(patch) as (keyof BookingInput)[];
    if (keys.some((k) => errors[k])) {
      const next = { ...errors }; keys.forEach((k) => delete next[k]);
      setErrors(next); if (!Object.keys(next).length) setMsg('');
    }
  };

  if (!svc || !draft.jobs.length) {
    return (
      <Frame title="Book" back>
        <P>Pick a service and at least one job first.</P>
        <Button label="Choose a service" onPress={() => router.replace('/services')} style={{ marginTop: 16 }} />
      </Frame>
    );
  }

  const chosen = svc.jobs.filter((j) => draft.jobs.includes(j.id));
  const total = chosen.reduce((a, j) => a + j.price, 0);
  const days = catalog.days;
  const day = days.some((d) => d.iso === draft.day) ? draft.day : days[0]?.iso;

  async function submit() {
    setMsg('');
    const input = { ...draft, day, offerCode: draft.offerCode.trim().toUpperCase() };
    const local = validateBooking(input, catalog.services);
    if (!local.ok) { setErrors(local.errors); setMsg('Please check the highlighted details.'); return; }
    setErrors({});
    setBusy(true);
    try {
      const res = await api.book(input);
      setCurrent(res.booking, draft.phone);
      setDraft({ notes: '', offerCode: '' });
      router.replace({ pathname: '/confirm', params: { code: res.code } });
    } catch (e) {
      const err = e as ApiError;
      setErrors(err.errors || {});
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  const summary = (
    <Card style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <ServiceTile svc={svc} size={44} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '800', fontSize: 16, color: C.ink }}>{svc.label}</Text>
          <P size={13}>{chosen.map((j) => j.label).join(', ')}</P>
        </View>
        <Pressable onPress={() => router.back()}><Text style={{ color: C.green2, fontWeight: '800' }}>Edit</Text></Pressable>
      </View>
      {chosen.map((j) => (
        <View key={j.id} style={st.line}><P size={13}>{j.label}</P><Text style={{ color: C.ink, fontWeight: '600' }}>{formatNaira(j.price)}</Text></View>
      ))}
      <View style={[st.line, { borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10 }]}>
        <Text style={{ fontWeight: '800', color: C.ink }}>Estimate</Text>
        <Text style={{ fontWeight: '800', color: C.ink, fontSize: 18 }}>{formatNaira(total)}</Text>
      </View>
      <P size={12}>Any offer is applied by your pro on the final bill.</P>
    </Card>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Frame
        title="Book a visit"
        back
        tabs={false}
        footer={
          <View style={{ gap: 8 }}>
            {msg ? <Banner tone="error" text={msg} /> : null}
            <Button label={`Confirm booking · ${formatNaira(total)}`} onPress={submit} busy={busy} disabled={!catalog.acceptBookings} />
          </View>
        }
      >
        <View style={{ flexDirection: L.rail ? 'row' : 'column', gap: 18, alignItems: 'flex-start' }}>
          <View style={{ flex: L.rail ? 1.4 : undefined, width: L.rail ? undefined : '100%', gap: 18 }}>
            {!L.rail ? summary : null}

            <View style={{ gap: 10 }}>
              <H size={17}>When?</H>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {days.map((d) => {
                  const on = d.iso === day;
                  return (
                    <Pressable key={d.iso} onPress={() => setDraft({ day: d.iso })} style={[st.day, on && { backgroundColor: C.green, borderColor: C.green }]} accessibilityState={{ selected: on }}>
                      <Text style={[st.dow, on && { color: C.mint }]}>{d.dow}</Text>
                      <Text style={[st.num, on && { color: C.white }]}>{d.num}</Text>
                      <Text style={[st.dow, on && { color: '#C9E6DA' }]}>{d.mon}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {catalog.slots.map((sl) => <Chip key={sl} label={sl} active={draft.slot === sl} onPress={() => setDraft({ slot: sl })} />)}
              </View>
              {errors.day || errors.slot ? <Text style={st.err}>{errors.day || errors.slot}</Text> : null}
            </View>

            <View style={{ gap: 12 }}>
              <H size={17}>Where?</H>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {catalog.areas.map((a) => <Chip key={a} label={a} active={draft.area === a} onPress={() => setDraft({ area: a })} />)}
              </View>
              {errors.area ? <Text style={st.err}>{errors.area}</Text> : null}
              <Field label="Street address" value={draft.street} onChangeText={(t) => setDraft({ street: t })} placeholder="e.g. 14 Admiralty Way, Flat 3" error={errors.street} autoComplete="street-address" />
            </View>

            <View style={{ gap: 12 }}>
              <H size={17}>Your details</H>
              <P size={13}>No account needed — we text your booking code to this number.</P>
              <View style={{ flexDirection: L.wide ? 'row' : 'column', gap: 12 }}>
                <View style={{ flex: 1 }}><Field label="Full name" value={draft.name} onChangeText={(t) => setDraft({ name: t })} placeholder="Ada Okafor" error={errors.name} autoComplete="name" /></View>
                <View style={{ flex: 1 }}><Field label="Phone number" value={draft.phone} onChangeText={(t) => setDraft({ phone: t })} placeholder="0803 123 4567" keyboardType="phone-pad" error={errors.phone} autoComplete="tel" /></View>
              </View>
              <Field label="Notes for the pro (optional)" value={draft.notes} onChangeText={(t) => setDraft({ notes: t })} placeholder="Gate code, which room, anything useful" multiline style={{ minHeight: 80, paddingTop: 12, textAlignVertical: 'top' }} />
            </View>

            <View style={{ gap: 10 }}>
              <H size={17}>Payment</H>
              {(['after', 'now'] as const).map((p) => {
                const on = draft.pay === p;
                return (
                  <Pressable key={p} onPress={() => setDraft({ pay: p })} style={[st.pay, on && { borderColor: C.green2, backgroundColor: C.mintBg }]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
                    <View style={[st.radio, on && { borderColor: C.green2 }]}>{on ? <View style={st.dot} /> : null}</View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: '700', color: C.ink }}>{p === 'after' ? 'Pay after the job' : 'Pay online now'}</Text>
                      <P size={13}>{p === 'after' ? 'Cash or transfer to your pro when you’re happy' : 'Card or bank transfer — we send a secure payment link by SMS'}</P>
                    </View>
                  </Pressable>
                );
              })}
              <Field label="Offer code (optional)" value={draft.offerCode} onChangeText={(t) => setDraft({ offerCode: t })} placeholder="e.g. FIRST10" autoCapitalize="characters" error={errors.offerCode} />
            </View>

            <View style={st.note}>
              <Icon d={UI_ICONS.shield} size={18} color={C.green2} />
              <P size={13} style={{ flex: 1 }}>You can move or cancel for free up to 2 hours before the visit with your booking code.</P>
            </View>
            <P size={12}>
              Your name, phone and address are shared only with the pro doing your job.{' '}
              <Text style={{ color: C.green2, fontWeight: '800' }} onPress={() => router.push('/privacy')} accessibilityRole="link">Privacy policy</Text>
            </P>
          </View>
          {L.rail ? <View style={{ flex: 1 }}>{summary}</View> : null}
        </View>
      </Frame>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  day: { width: 64, paddingVertical: 10, borderRadius: 16, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.white, alignItems: 'center', gap: 2 },
  dow: { fontSize: 12, fontWeight: '700', color: C.muted },
  num: { fontSize: 20, fontWeight: '800', color: C.ink },
  err: { color: C.danger, fontSize: 12, fontWeight: '600' },
  pay: { flexDirection: 'row', gap: 12, alignItems: 'center', borderWidth: 1.5, borderColor: C.border, borderRadius: 16, padding: 14, backgroundColor: C.white },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.green2 },
  note: { flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: C.tile, borderRadius: 14, padding: 12 }
});
