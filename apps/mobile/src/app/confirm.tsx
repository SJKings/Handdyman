import { useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { formatNaira } from '@handdyman/shared';
import { Frame } from '../components/Frame';
import { Button, Card, H, Icon, P, UI_ICONS } from '../components/ui';
import { useBooking } from '../lib/booking';
import { C, useLayout } from '../lib/theme';

export default function Confirm() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { current } = useBooking();
  const L = useLayout();
  const [copied, setCopied] = useState(false);
  const b = current && code && current.booking.code === code ? current.booking : null;

  // Opened without a booking code (e.g. app reopened on this screen): nothing to confirm.
  if (!code) {
    return (
      <Frame title="Booking">
        <P>There is no new booking to show. Find an existing booking with its code, or book a service.</P>
        <Button label="Find my booking" kind="dark" onPress={() => router.replace('/track')} style={{ marginTop: 16 }} />
        <Button label="Back to home" kind="ghost" onPress={() => router.replace('/')} style={{ marginTop: 10 }} />
      </Frame>
    );
  }

  const copy = async () => { await Clipboard.setStringAsync(code || ''); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const share = () => Share.share({ message: `My Handdyman booking code is ${code}${b ? ` — ${b.serviceLabel}, ${b.dayLabel}, ${b.slot}` : ''}.` }).catch(() => {});

  return (
    <Frame tabs={false}>
      <View style={{ gap: 18, alignItems: 'stretch', maxWidth: 560, width: '100%', alignSelf: 'center', paddingTop: L.wide ? 32 : 8 }}>
        <View style={{ alignItems: 'center', gap: 10 }}>
          <View style={st.tick}><Icon d={UI_ICONS.check} size={34} color={C.green} stroke={3} /></View>
          <H size={24} style={{ textAlign: 'center' }}>You’re booked!</H>
          <P style={{ textAlign: 'center' }}>Keep this code. Use it with the last 4 digits of your phone to check, move or cancel your visit.</P>
        </View>

        <View style={st.codeBox}>
          <Text style={{ color: '#C9E6DA', fontWeight: '700', fontSize: 12, letterSpacing: 1 }}>YOUR BOOKING CODE</Text>
          <Text selectable style={st.code}>{code}</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button label={copied ? 'Copied' : 'Copy'} icon={copied ? UI_ICONS.check : UI_ICONS.copy} onPress={copy} style={{ flex: 1, minHeight: 44 }} />
            <Button label="Share" icon={UI_ICONS.share} kind="ghost" onPress={share} style={{ flex: 1, minHeight: 44 }} />
          </View>
        </View>

        {b ? (
          <Card style={{ gap: 10 }}>
            <Row k="Service" v={`${b.serviceLabel} — ${b.jobs.map((j) => j.label).join(', ')}`} />
            <Row k="When" v={`${b.dayLabel}, ${b.slot}`} />
            <Row k="Where" v={`${b.street}, ${b.area}`} />
            <Row k="Pro" v={b.pro ? `${b.pro.name} · ★ ${b.pro.rating}` : 'We’re matching you with a pro'} />
            <Row k="Estimate" v={`${formatNaira(b.total)} · ${b.pay === 'now' ? 'pay online' : 'pay after the job'}`} />
          </Card>
        ) : null}

        <P size={13} style={{ textAlign: 'center' }}>We’ve also sent the code to your phone by SMS.</P>
        <Button label="Track this booking" kind="dark" onPress={() => router.replace({ pathname: '/track', params: { code } })} />
        <Button label="Back to home" kind="ghost" onPress={() => router.replace('/')} />
      </View>
    </Frame>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <Text style={{ width: 76, color: C.muted, fontSize: 13 }}>{k}</Text>
      <Text style={{ flex: 1, color: C.ink, fontWeight: '600', fontSize: 14 }}>{v}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  tick: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center' },
  codeBox: { backgroundColor: C.green, borderRadius: 24, padding: 20, gap: 12, alignItems: 'center' },
  code: { color: C.white, fontSize: 38, fontWeight: '800', letterSpacing: 3 }
});
