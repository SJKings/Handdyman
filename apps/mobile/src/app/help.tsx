import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { CONTACT, digits } from '@handdyman/shared';
import { Frame } from '../components/Frame';
import { Banner, Button, Card, Field, H, Icon, P, UI_ICONS } from '../components/ui';
import { useBooking } from '../lib/booking';
import { api, ApiError } from '../lib/api';
import { C, useLayout } from '../lib/theme';

const FAQ = [
  ['Do I need an account?', 'No. You book with your name and phone number and get a booking code. That code plus the last 4 digits of your phone is all you need.'],
  ['How do I pay?', 'Pay your pro after the job by cash or transfer, or choose “Pay online now” and we text you a secure payment link.'],
  ['Can I move or cancel?', 'Yes, free of charge up to 2 hours before the visit. Open “My booking”, enter your code and tap Move visit or Cancel.'],
  ['Are the pros vetted?', 'Every pro is ID-checked, skills-tested and rated by customers. All jobs carry a 30-day workmanship guarantee.'],
  ['What if the job costs more?', 'Your pro confirms the final price before starting. Nothing extra is done without your OK.']
];

export default function Help() {
  const { catalog } = useBooking();
  const L = useLayout();
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [open, setOpen] = useState<number | null>(0);
  const support = digits(catalog.supportPhone);

  async function resend() {
    if (digits(phone).length < 10) return setMsg({ tone: 'error', text: 'Enter the phone number you booked with.' });
    setBusy(true); setMsg(null);
    try { const r = await api.resend(phone); setMsg({ tone: 'ok', text: r.message }); }
    catch (e) { setMsg({ tone: 'error', text: (e as ApiError).message }); }
    finally { setBusy(false); }
  }

  const contacts = [
    { icon: UI_ICONS.phone, label: 'Call us', sub: catalog.supportPhone, url: `tel:+${support}` },
    { icon: UI_ICONS.chat, label: 'WhatsApp', sub: 'Usually replies in minutes', url: `https://wa.me/${support}` },
    { icon: UI_ICONS.mail, label: 'Email', sub: CONTACT.email, url: `mailto:${CONTACT.email}` }
  ];

  return (
    <Frame title="Help">
      <View style={{ flexDirection: L.rail ? 'row' : 'column', gap: 18, alignItems: 'flex-start' }}>
        <View style={{ flex: L.rail ? 1 : undefined, width: L.rail ? undefined : '100%', gap: 14 }}>
          <View style={{ flexDirection: L.wide ? 'row' : 'column', gap: 10 }}>
            {contacts.map((c) => (
              <Pressable key={c.label} onPress={() => Linking.openURL(c.url).catch(() => {})} style={({ pressed }) => [st.contact, L.wide && { flex: 1 }, pressed && { opacity: 0.8 }]}>
                <View style={st.ci}><Icon d={c.icon} size={20} color={C.green2} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: C.ink }}>{c.label}</Text>
                  <P size={12}>{c.sub}</P>
                </View>
              </Pressable>
            ))}
          </View>

          <Card style={{ gap: 12 }}>
            <H size={17}>Lost your booking code?</H>
            <P size={13}>Enter the phone number you booked with and we’ll text your code again.</P>
            <Field label="Phone number" value={phone} onChangeText={setPhone} placeholder="0803 123 4567" keyboardType="phone-pad" />
            {msg ? <Banner tone={msg.tone} text={msg.text} /> : null}
            <Button label="Text me my code" kind="dark" onPress={resend} busy={busy} />
          </Card>
        </View>

        <View style={{ flex: L.rail ? 1 : undefined, width: L.rail ? undefined : '100%', gap: 10 }}>
          <H size={17}>Questions</H>
          {FAQ.map(([q, a], i) => (
            <Pressable key={q} onPress={() => setOpen(open === i ? null : i)} style={st.faq} accessibilityRole="button" accessibilityState={{ expanded: open === i }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Text style={{ flex: 1, fontWeight: '700', color: C.ink, fontSize: 15 }}>{q}</Text>
                <View style={{ transform: [{ rotate: open === i ? '90deg' : '0deg' }] }}><Icon d={UI_ICONS.chevron} size={18} color={C.muted} /></View>
              </View>
              {open === i ? <P size={14}>{a}</P> : null}
            </Pressable>
          ))}
          <Pressable onPress={() => router.push('/privacy')} style={({ pressed }) => [st.contact, pressed && { opacity: 0.8 }]} accessibilityRole="link">
            <View style={st.ci}><Icon d={UI_ICONS.shield} size={20} color={C.green2} /></View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', color: C.ink }}>Privacy policy</Text>
              <P size={12}>What we collect and how we protect it</P>
            </View>
            <Icon d={UI_ICONS.chevron} size={18} color={C.muted} />
          </Pressable>
        </View>
      </View>
    </Frame>
  );
}

const st = StyleSheet.create({
  contact: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 18, padding: 14 },
  ci: { width: 42, height: 42, borderRadius: 12, backgroundColor: C.mintBg, alignItems: 'center', justifyContent: 'center' },
  faq: { backgroundColor: C.white, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 16, gap: 8 }
});
