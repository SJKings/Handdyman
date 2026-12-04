import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, usePathname } from 'expo-router';
import { C, useLayout } from '../lib/theme';
import { Icon, Logo, UI_ICONS } from './ui';

const TABS = [
  { href: '/', label: 'Home', icon: UI_ICONS.home },
  { href: '/services', label: 'Services', icon: UI_ICONS.grid },
  { href: '/track', label: 'My booking', icon: UI_ICONS.ticket },
  { href: '/help', label: 'Help', icon: UI_ICONS.help }
] as const;

function isActive(path: string, href: string) {
  if (href === '/') return path === '/';
  if (href === '/services') return path.startsWith('/services') || path.startsWith('/service');
  return path.startsWith(href);
}

/**
 * App shell. Phones and 7" tablets get a bottom tab bar; 10" tablets in landscape get a side rail.
 * `title`/`back` render a slim header for inner screens; `footer` is pinned above the tab bar (e.g. Continue).
 */
export function Frame({ children, title, back, footer, tabs = true, scroll = true }: {
  children: React.ReactNode; title?: string; back?: boolean; footer?: React.ReactNode; tabs?: boolean; scroll?: boolean;
}) {
  const L = useLayout();
  const path = usePathname();
  const maxW = L.size === 'tab10' ? 980 : L.size === 'tab7' ? 720 : undefined;

  const body = (
    <View style={{ flex: 1 }}>
      {title ? (
        <View style={[st.header, { paddingHorizontal: L.pad }]}>
          {back ? (
            <Pressable accessibilityLabel="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={st.back} hitSlop={8}>
              <Icon d={UI_ICONS.back} size={22} />
            </Pressable>
          ) : null}
          <Text style={st.title} numberOfLines={1}>{title}</Text>
        </View>
      ) : null}
      {scroll ? (
        <ScrollView contentContainerStyle={{ padding: L.pad, paddingTop: title ? 8 : L.pad, paddingBottom: 32, width: '100%', maxWidth: maxW, alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : <View style={{ flex: 1, padding: L.pad }}>{children}</View>}
      {footer ? <View style={[st.footer, { paddingHorizontal: L.pad }]}><View style={{ width: '100%', maxWidth: maxW, alignSelf: 'center' }}>{footer}</View></View> : null}
    </View>
  );

  if (L.rail) {
    return (
      <SafeAreaView style={{ flex: 1, flexDirection: 'row', backgroundColor: C.white }} edges={['top', 'bottom', 'left']}>
        {tabs ? (
          <View style={st.rail}>
            <View style={{ marginBottom: 24 }}><Logo size={26} light /></View>
            {TABS.map((t) => {
              const on = isActive(path, t.href);
              return (
                <Pressable key={t.href} onPress={() => router.navigate(t.href)} style={[st.railItem, on && { backgroundColor: 'rgba(46,209,138,0.16)' }]} accessibilityRole="tab" accessibilityState={{ selected: on }}>
                  <Icon d={t.icon} size={20} color={on ? C.mint : '#B5CCC3'} />
                  <Text style={[st.railText, on && { color: C.white }]}>{t.label}</Text>
                </Pressable>
              );
            })}
            <View style={{ flex: 1 }} />
            <Pressable onPress={() => router.navigate('/services')} style={st.railCta}>
              <Text style={{ color: C.green, fontWeight: '800', fontSize: 15 }}>Book a pro</Text>
            </Pressable>
          </View>
        ) : null}
        <View style={{ flex: 1, backgroundColor: '#FAFBFA' }}>{body}</View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FAFBFA' }} edges={['top', 'left', 'right', 'bottom']}>
      {body}
      {tabs ? (
        <View style={st.tabbar}>
          {TABS.map((t) => {
            const on = isActive(path, t.href);
            return (
              <Pressable key={t.href} onPress={() => router.navigate(t.href)} style={st.tab} accessibilityRole="tab" accessibilityState={{ selected: on }}>
                <Icon d={t.icon} size={22} color={on ? C.green2 : '#8A9893'} />
                <Text style={[st.tabText, on && { color: C.green2 }]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  back: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.tile, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '800', color: C.ink, flex: 1, letterSpacing: -0.4 },
  footer: { paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.white },
  tabbar: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: C.border, backgroundColor: C.white, paddingTop: 8, paddingBottom: 6 },
  tab: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 4 },
  tabText: { fontSize: 11, fontWeight: '700', color: '#8A9893' },
  rail: { width: 220, backgroundColor: C.green, padding: 20, gap: 6 },
  railItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 12, borderRadius: 12 },
  railText: { color: '#B5CCC3', fontWeight: '700', fontSize: 15 },
  railCta: { backgroundColor: C.mint, borderRadius: 14, paddingVertical: 14, alignItems: 'center' }
});
