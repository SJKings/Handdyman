import { Linking, Pressable, Text, View } from 'react-native';
import { CONTACT, PRIVACY } from '@handdyman/shared';
import { Frame } from '../components/Frame';
import { H, Icon, P, UI_ICONS } from '../components/ui';
import { C } from '../lib/theme';

export default function Privacy() {
  return (
    <Frame title="Privacy policy" back tabs={false}>
      <View style={{ gap: 12, maxWidth: 720, width: '100%', alignSelf: 'center' }}>
        <Text style={{ color: C.muted, fontWeight: '700', fontSize: 13 }}>Last updated: {PRIVACY.updated}</Text>
        {PRIVACY.intro.map((t) => <P key={t} size={15} color={C.ink}>{t}</P>)}
        {PRIVACY.sections.map((s) => (
          <View key={s.title} style={{ gap: 8, paddingTop: 10 }}>
            <H size={17}>{s.title}</H>
            {s.paragraphs?.map((t) => <P key={t} size={15} color={C.ink}>{t}</P>)}
            {s.bullets?.map((t) => (
              <View key={t} style={{ flexDirection: 'row', gap: 8, paddingRight: 4 }}>
                <Text style={{ color: C.green2, fontSize: 15, lineHeight: 22 }}>•</Text>
                <P size={15} color={C.ink} style={{ flex: 1 }}>{t}</P>
              </View>
            ))}
            {s.after?.map((t) => <P key={t} size={15} color={C.ink}>{t}</P>)}
          </View>
        ))}
        <Pressable onPress={() => Linking.openURL(`mailto:${CONTACT.email}`).catch(() => {})} style={{ marginTop: 16, backgroundColor: C.mintBg, borderRadius: 18, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Icon d={UI_ICONS.mail} size={20} color={C.green2} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', color: C.ink }}>Questions about your data?</Text>
            <Text style={{ color: C.green2, fontWeight: '700' }}>{CONTACT.email}</Text>
          </View>
        </Pressable>
      </View>
    </Frame>
  );
}
