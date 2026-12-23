import * as Speech from 'expo-speech';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Linking, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { ListenError, ListenHandle, listenerMode, startListening } from '../../core/listening';
import { speak } from '../../core/tts';
import { groupPhrases, PHRASE_GROUPS, PHRASES, Phrase, PhraseGroupId, searchPhrases } from '../../core/phrases';
import { checkOfflineStatus, TranslateError, TranslateStatus, translateThai } from '../../core/translate';
import { useStore } from '../../state/store';
import { Button, Card, Icon, Screen, SoftCard, T, PageTitle } from '../../ui/kit';
import { cardShadow, IconName, Theme, useTheme, useLayout } from '../../ui/theme';

const GROUP_ICON: Record<PhraseGroupId, IconName> = {
  shopping: 'bag',
  food: 'food',
  travel: 'pin',
  greeting: 'chat',
  compliment: 'heart',
  help: 'alert',
};

const QUICK_SUGGESTIONS = ['ถามราคา', 'สวัสดี', 'ห้องน้ำ', 'ขอเมนู', 'ไม่ใส่เผ็ด'];

const VOICE_ERROR_TEXT: Record<ListenError, string> = {
  permission: 'ยังไม่ได้อนุญาตให้ใช้ไมโครโฟน เปิดสิทธิ์ได้ในการตั้งค่าของเครื่อง',
  'no-speech': 'ไม่ได้ยินเสียงพูด ลองกดไมค์แล้วพูดใกล้โทรศัพท์อีกครั้ง',
  'unsupported-language': 'เครื่องนี้ยังรองรับการฟังภาษาไทยไม่ได้ พิมพ์ข้อความเพื่อแปลแทนได้',
  network: 'การฟังเสียงต้องใช้อินเทอร์เน็ต ลองพิมพ์ข้อความเพื่อแปลแทนได้',
  unavailable: 'ระบบฟังเสียงไม่พร้อมใช้งานตอนนี้ ลองพิมพ์ข้อความเพื่อแปลแทนได้',
};

const TRANSLATE_ERROR_TEXT: Record<Exclude<TranslateError, 'empty'>, string> = {
  unavailable: 'การแปลประโยคอิสระออฟไลน์ต้องรันด้วย Development Build (npx expo run:ios หรือ run:android) ตอนนี้ยังใช้ประโยคสำเร็จรูปด้านล่างได้',
  unsupported: 'เครื่องนี้ยังไม่รองรับการแปลออฟไลน์สำหรับคู่นี้ (iOS ต้องเป็น iOS 18 ขึ้นไป)',
  failed: 'แปลไม่สำเร็จ หากเป็นการแปลครั้งแรกให้ต่ออินเทอร์เน็ตเพื่อดาวน์โหลดชุดภาษาลงเครื่องก่อน',
};

interface DisplayItem {
  local: string;
  th: string;
  reading?: string;
  readingTh?: string;
  group?: PhraseGroupId;
  phraseId?: string;
  source: 'preset' | 'offline-device';
}

function groupTone(t: Theme, id: PhraseGroupId): [string, string] {
  switch (id) {
    case 'shopping':
      return [t.brand, t.brandT];
    case 'food':
      return [t.amber, t.amberT];
    case 'travel':
      return [t.teal, t.tealT];
    case 'greeting':
      return [t.plum, t.plumT];
    case 'compliment':
      return [t.pink, t.pinkT];
    case 'help':
      return [t.red, t.redT];
    default:
      return [t.teal, t.tealT];
  }
}

/**
 * สนทนา:
 * - พูดหรือพิมพ์ภาษาไทย → แปลเป็นภาษาที่เลือกแบบออฟไลน์บนเครื่อง (iOS Translation / Android ML Kit) แล้วออกเสียงทันที
 * - หรือเลือกจากประโยคสำเร็จรูปที่จัดหมวดหมู่ไว้พร้อมคำอ่านสะกดแบบไทย
 */
export default function Convo() {
  const { wide, expanded, gutter } = useLayout();
  const t = useTheme();
  const { currency } = useStore();
  const phrases = useMemo(() => PHRASES[currency.speechLang] ?? [], [currency.speechLang]);
  const [activeGroup, setActiveGroup] = useState<PhraseGroupId | 'all'>('all');
  const [display, setDisplay] = useState<DisplayItem | null>(null);
  const [query, setQuery] = useState('');
  const [listening, setListening] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [voiceError, setVoiceError] = useState<ListenError | null>(null);
  const [translateError, setTranslateError] = useState<Exclude<TranslateError, 'empty'> | null>(null);
  const [offlineStatus, setOfflineStatus] = useState<TranslateStatus>('unavailable');

  const listenHandle = useRef<ListenHandle | null>(null);
  const alive = useRef(true);
  const mockVoice = listenerMode() === 'mock';

  const groupMap = useMemo(() => new Map(PHRASE_GROUPS.map((g) => [g.id, g])), []);
  const sections = useMemo(() => groupPhrases(phrases, activeGroup), [phrases, activeGroup]);
  const isSearching = query.trim().length > 0;
  const searchResults = useMemo(() => (isSearching ? searchPhrases(phrases, query) : []), [isSearching, phrases, query]);

  const counts = useMemo(() => {
    const map: Record<PhraseGroupId, number> = { shopping: 0, food: 0, travel: 0, greeting: 0, compliment: 0, help: 0 };
    for (const p of phrases) map[p.group] += 1;
    return map;
  }, [phrases]);

  const displayGroup = display?.group ? groupMap.get(display.group) : undefined;
  const displayTone: [string, string] = display?.group ? groupTone(t, display.group) : [t.teal, t.tealT];

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      listenHandle.current?.cancel();
      Speech.stop().catch(() => undefined);
    };
  }, []);

  useEffect(() => {
    setDisplay(null);
    setTranslateError(null);
    Speech.stop().catch(() => undefined);
    checkOfflineStatus(currency.speechLang).then((status) => {
      if (alive.current) setOfflineStatus(status);
    });
  }, [currency.speechLang]);

  const speakText = useCallback(
    (localText: string) => {
      speak(localText, currency.speechLang, { rate: 0.85 });
    },
    [currency.speechLang],
  );

  const stopVoice = useCallback((cancel = false) => {
    if (cancel) listenHandle.current?.cancel();
    else listenHandle.current?.stop();
    listenHandle.current = null;
    setListening(false);
  }, []);

  const runTranslate = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text) return;
      Keyboard.dismiss();
      setTranslateError(null);
      setTranslating(true);
      const outcome = await translateThai(text, currency.speechLang);
      if (!alive.current) return;
      setTranslating(false);

      if (outcome.ok) {
        const r = outcome.result;
        setDisplay({
          local: r.translated,
          th: r.sourceText,
          reading: r.reading,
          readingTh: r.readingTh,
          group: r.group,
          phraseId: r.phraseId,
          source: r.source,
        });
        speakText(r.translated);
        if (r.source === 'offline-device') {
          checkOfflineStatus(currency.speechLang).then((status) => {
            if (alive.current) setOfflineStatus(status);
          });
        }
      } else if (outcome.error !== 'empty') {
        setTranslateError(outcome.error);
      }
    },
    [currency.speechLang, speakText],
  );

  const toggleVoice = () => {
    if (listening) {
      stopVoice(false);
      return;
    }
    Keyboard.dismiss();
    Speech.stop().catch(() => undefined);
    setVoiceError(null);
    setTranslateError(null);
    setListening(true);
    listenHandle.current?.cancel();
    listenHandle.current = startListening('th-TH', {
      onPartial: (text) => {
        if (!alive.current) return;
        setQuery(text);
      },
      onFinal: (text) => {
        if (!alive.current) return;
        listenHandle.current = null;
        setListening(false);
        const clean = text.trim();
        setQuery(clean);
        if (clean) void runTranslate(clean);
      },
      onError: (err) => {
        if (!alive.current) return;
        listenHandle.current = null;
        setListening(false);
        setVoiceError(err);
      },
    });
  };

  const clearSearch = () => {
    stopVoice(true);
    setQuery('');
    setVoiceError(null);
    setTranslateError(null);
  };

  const pick = (p: Phrase) => {
    if (listening) stopVoice(true);
    Keyboard.dismiss();
    setTranslateError(null);
    setDisplay({
      local: p.local,
      th: p.th,
      reading: p.reading,
      readingTh: p.readingTh,
      group: p.group,
      phraseId: p.id,
      source: 'preset',
    });
    speakText(p.local);
  };

  const renderPhraseRow = (p: Phrase, showGroupBadge = false) => {
    const on = display?.phraseId === p.id;
    const [fg, bg] = groupTone(t, p.group);
    const group = showGroupBadge ? groupMap.get(p.group) : undefined;
    return (
      <Pressable
        key={p.id}
        accessibilityRole="button"
        accessibilityLabel={`${p.th} แตะเพื่อแสดงและพูดเป็น${currency.languageTh}`}
        onPress={() => pick(p)}
        style={[
          styles.row,
          { backgroundColor: t.s1, borderColor: on ? fg : 'transparent' },
          !t.dark && cardShadow,
        ]}>
        <View style={{ flex: 1, gap: 2 }}>
          <View style={styles.rowTitleLine}>
            <T w={600} size={16} style={{ flexShrink: 1 }}>{p.th}</T>
            {group && (
              <View style={[styles.miniBadge, { backgroundColor: bg }]}>
                <Icon name={GROUP_ICON[p.group]} size={11} color={fg} stroke={2.4} />
                <T w={600} size={11} color={fg}>{group.label}</T>
              </View>
            )}
          </View>
          <T size={14} color={t.ink2} accessibilityLanguage={currency.speechLang}>{p.local}</T>
          <T size={13} color={t.ink3}>{p.readingTh}</T>
        </View>
        <View style={[styles.play, { backgroundColor: on ? fg : bg }]}>
          <Icon name="speaker" size={20} color={on ? t.onBrand : fg} />
        </View>
      </Pressable>
    );
  };

  const offlineNote =
    offlineStatus === 'installed'
      ? `พร้อมแปลประโยคอิสระภาษาไทย → ${currency.languageTh} แบบออฟไลน์บนเครื่อง (ไม่ต้องต่อเน็ต)`
      : offlineStatus === 'supported'
      ? `รองรับแปลประโยคอิสระแบบออฟไลน์บนเครื่อง (ครั้งแรกจะขอโหลดชุดภาษาลงเครื่อง)`
      : offlineStatus === 'unsupported'
      ? 'เครื่องนี้ยังไม่รองรับการแปลออฟไลน์สำหรับคู่นี้ (iOS ต้องเป็น iOS 18 ขึ้นไป) ยังใช้ประโยคสำเร็จรูปได้ครบ'
      : 'โหมดแปลประโยคอิสระออฟไลน์บนเครื่อง (iOS Translation / ML Kit) ใช้งานได้เมื่อรัน Development Build (npx expo run:ios หรือ run:android)';

  const heroNode = (
        <SoftCard style={wide ? { ...styles.hero, minHeight: 320, padding: 28, gap: 10 } : styles.hero}>
          {translating ? (
            <View style={styles.translatingBox}>
              <ActivityIndicator color={t.brand} size="small" />
              <T w={600} size={15} color={t.ink2}>กำลังแปลเป็น{currency.languageTh}แบบออฟไลน์…</T>
            </View>
          ) : display ? (
            <>
              <View style={styles.heroMeta}>
                <T size={13} color={t.ink2}>ยื่นจอให้คู่สนทนาอ่าน</T>
                {displayGroup ? (
                  <View style={[styles.badge, { backgroundColor: displayTone[1] }]}>
                    <Icon name={GROUP_ICON[display.group!]} size={13} color={displayTone[0]} stroke={2.4} />
                    <T w={600} size={12} color={displayTone[0]}>{displayGroup.label}</T>
                  </View>
                ) : (
                  <View style={[styles.badge, { backgroundColor: t.tealT }]}>
                    <Icon name="chat" size={13} color={t.teal} stroke={2.4} />
                    <T w={600} size={12} color={t.teal}>แปลออฟไลน์</T>
                  </View>
                )}
              </View>
              <T w={700} size={wide ? 48 : 32} accessibilityLanguage={currency.speechLang} style={{ lineHeight: wide ? 64 : 44 }}>{display.local}</T>
              {(display.readingTh || display.reading) && (
                <View style={styles.readingBox}>
                  {display.readingTh && <T w={600} size={wide ? 22 : 17} color={displayTone[0]}>{display.readingTh}</T>}
                  {display.reading && <T size={13} color={t.ink3}>{display.reading}</T>}
                </View>
              )}
              <T w={600} size={wide ? 20 : 16}>{display.th}</T>
              <View style={styles.heroActions}>
                <Button
                  kind="neutral"
                  icon="speaker"
                  label="เล่นเสียงอีกครั้ง"
                  onPress={() => speakText(display.local)}
                  style={{ flex: 1 }}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="พูดภาษาไทยเพื่อแปลประโยคใหม่"
                  onPress={toggleVoice}
                  style={({ pressed }) => [
                    styles.heroMic,
                    { backgroundColor: listening ? t.brand : t.s1, borderColor: listening ? t.brand : t.line, opacity: pressed ? 0.85 : 1 },
                  ]}>
                  <Icon name="mic" size={22} color={listening ? t.onBrand : t.brand} stroke={2.2} />
                </Pressable>
              </View>
            </>
          ) : (
            <View style={{ gap: 12 }}>
              <T size={16} color={t.ink2} style={{ textAlign: 'center' }}>
                พูดภาษาไทยเพื่อแปลเป็น{currency.languageTh}ทันที หรือเลือกประโยคด้านล่าง
              </T>
              <Button
                kind="primary"
                icon="mic"
                label={listening ? 'กำลังฟังภาษาไทย… แตะเพื่อหยุด' : `พูดไทย → แปลเป็น${currency.languageTh}`}
                onPress={toggleVoice}
              />
            </View>
          )}
        </SoftCard>
  );

  const body = (
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={wide ? { gap: 14, paddingBottom: gutter } : styles.wrap}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {!wide && (
          <View style={styles.head}>
            <T w={700} size={28} accessibilityRole="header">สนทนา</T>
            <T w={600} size={14} color={t.ink2}>ไทย → {currency.languageTh}</T>
          </View>
        )}

        {!wide && heroNode}

        <View style={styles.searchWrap}>
          <View
            style={[
              styles.searchBar,
              {
                backgroundColor: t.s1,
                borderColor: listening ? t.brand : t.line,
              },
              !t.dark && cardShadow,
            ]}>
            <Icon name="search" size={18} color={t.ink3} stroke={2.2} />
            <TextInput
              value={query}
              onChangeText={(text) => {
                setVoiceError(null);
                setTranslateError(null);
                setQuery(text);
              }}
              onSubmitEditing={() => void runTranslate(query)}
              placeholder="พิมพ์หรือพูดไทย เช่น ไม่ใส่ผักชี, สวัสดี"
              placeholderTextColor={t.ink3}
              returnKeyType="send"
              accessibilityLabel="พิมพ์หรือพูดภาษาไทยเพื่อค้นหาหรือแปล"
              style={[styles.searchInput, { color: t.ink }]}
            />
            {query.length > 0 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="ล้างข้อความ"
                onPress={clearSearch}
                hitSlop={6}
                style={[styles.clearBtn, { backgroundColor: t.s2 }]}>
                <Icon name="close" size={14} color={t.ink2} stroke={2.4} />
              </Pressable>
            )}
            {isSearching && !listening && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`แปลเป็น${currency.languageTh}`}
                onPress={() => void runTranslate(query)}
                style={({ pressed }) => [
                  styles.translateBtn,
                  { backgroundColor: t.brand, opacity: pressed ? 0.85 : 1 },
                ]}>
                <T w={600} size={13} color={t.onBrand}>แปล</T>
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={listening ? 'หยุดฟังเสียง' : 'พูดภาษาไทยเพื่อแปลหรือค้นหา'}
              accessibilityState={{ selected: listening }}
              onPress={toggleVoice}
              style={({ pressed }) => [
                styles.micBtn,
                {
                  backgroundColor: listening ? t.brand : t.brandT,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}>
              <Icon name="mic" size={19} color={listening ? t.onBrand : t.brand} stroke={2.2} />
            </Pressable>
          </View>

          {listening && (
            <View style={[styles.voiceBanner, { backgroundColor: t.brandT }]} accessibilityLiveRegion="polite">
              <View style={[styles.voiceDot, { backgroundColor: t.brand }]} />
              <View style={{ flex: 1 }}>
                <T w={600} size={13} color={t.brand}>
                  {mockVoice ? 'โหมดจำลองเสียง · กำลังรับคำพูด…' : `กำลังฟังภาษาไทย… พูดจบจะแปลเป็น${currency.languageTh}ทันที`}
                </T>
                {query.trim().length > 0 && (
                  <T size={13} color={t.ink2}>ได้ยินว่า “{query}”</T>
                )}
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => stopVoice(false)}
                style={[styles.voiceAction, { backgroundColor: t.brand }]}>
                <T w={600} size={12} color={t.onBrand}>แปลเลย</T>
              </Pressable>
            </View>
          )}

          {voiceError && !listening && (
            <View style={[styles.voiceBanner, { backgroundColor: t.amberT }]} accessibilityRole="alert">
              <Icon name="alert" size={18} color={t.amber} />
              <T size={13} color={t.amber} style={{ flex: 1 }}>{VOICE_ERROR_TEXT[voiceError]}</T>
              {voiceError === 'permission' ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => Linking.openSettings().catch(() => undefined)}
                  style={[styles.voiceAction, { backgroundColor: t.amber }]}>
                  <T w={600} size={12} color={t.onBrand}>ตั้งค่า</T>
                </Pressable>
              ) : (
                <Pressable accessibilityRole="button" onPress={() => setVoiceError(null)} hitSlop={8}>
                  <Icon name="close" size={16} color={t.amber} stroke={2.4} />
                </Pressable>
              )}
            </View>
          )}

          {translateError && !listening && (
            <View style={[styles.voiceBanner, { backgroundColor: t.amberT }]} accessibilityRole="alert">
              <Icon name="alert" size={18} color={t.amber} />
              <T size={13} color={t.amber} style={{ flex: 1 }}>{TRANSLATE_ERROR_TEXT[translateError]}</T>
              <Pressable accessibilityRole="button" onPress={() => setTranslateError(null)} hitSlop={8}>
                <Icon name="close" size={16} color={t.amber} stroke={2.4} />
              </Pressable>
            </View>
          )}
        </View>

        {isSearching ? (
          <View style={styles.section}>
            <View style={styles.searchHead}>
              <T w={700} size={15}>
                {searchResults.length > 0 ? `ประโยคสำเร็จรูปที่ใกล้เคียง · ${searchResults.length} ประโยค` : 'ประโยคสำเร็จรูป'}
              </T>
              <Pressable accessibilityRole="button" onPress={clearSearch} hitSlop={8}>
                <T w={600} size={13} color={t.brand}>ล้างคำค้น</T>
              </Pressable>
            </View>

            {searchResults.length > 0 ? (
              <View style={styles.list}>
                {searchResults.map(({ phrase }) => renderPhraseRow(phrase, true))}
              </View>
            ) : (
              <Card style={styles.emptyCard}>
                <T w={600} size={15} style={{ textAlign: 'center' }}>
                  ไม่มีในประโยคสำเร็จรูป
                </T>
                <Button
                  kind="primary"
                  icon="chat"
                  label={`แปล “${query.trim()}” เป็น${currency.languageTh}`}
                  onPress={() => void runTranslate(query)}
                  style={{ alignSelf: 'stretch', marginTop: 4 }}
                />
                <T size={13} color={t.ink3} style={{ textAlign: 'center', marginTop: 4 }}>
                  หรือลองแตะคำที่ใช้บ่อย
                </T>
                <View style={styles.suggestRow}>
                  {QUICK_SUGGESTIONS.map((word) => (
                    <Pressable
                      key={word}
                      accessibilityRole="button"
                      onPress={() => setQuery(word)}
                      style={[styles.suggestChip, { backgroundColor: t.brandT }]}>
                      <T w={600} size={13} color={t.brand}>{word}</T>
                    </Pressable>
                  ))}
                </View>
              </Card>
            )}
          </View>
        ) : (
          <>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={wide ? undefined : styles.filterScroll}
              contentContainerStyle={wide ? { gap: 8, paddingVertical: 2 } : styles.filterRow}
              accessibilityRole="radiogroup">
              <Pressable
                accessibilityRole="radio" aria-checked={activeGroup === 'all'}
                accessibilityState={{ checked: activeGroup === 'all' }}
                onPress={() => setActiveGroup('all')}
                style={[
                  styles.pill,
                  {
                    backgroundColor: activeGroup === 'all' ? t.neutral : t.s1,
                    borderColor: activeGroup === 'all' ? t.neutral : t.line,
                  },
                ]}>
                <View
                  style={[
                    styles.pillIcon,
                    { backgroundColor: activeGroup === 'all' ? (t.dark ? 'rgba(15,18,41,0.14)' : 'rgba(255,255,255,0.18)') : t.s2 },
                  ]}>
                  <Icon name="grid" size={14} color={activeGroup === 'all' ? t.onNeutral : t.ink2} stroke={2.2} />
                </View>
                <T w={600} size={14} color={activeGroup === 'all' ? t.onNeutral : t.ink}>ทั้งหมด</T>
                <T w={600} size={12} color={activeGroup === 'all' ? t.onNeutral : t.ink3} style={{ opacity: activeGroup === 'all' ? 0.8 : 1 }}>
                  {phrases.length}
                </T>
              </Pressable>

              {PHRASE_GROUPS.map((g) => {
                const on = activeGroup === g.id;
                const [fg, bg] = groupTone(t, g.id);
                return (
                  <Pressable
                    key={g.id}
                    accessibilityRole="radio" aria-checked={on}
                    accessibilityState={{ checked: on }}
                    onPress={() => setActiveGroup(g.id)}
                    style={[
                      styles.pill,
                      {
                        backgroundColor: on ? fg : t.s1,
                        borderColor: on ? fg : t.line,
                      },
                    ]}>
                    <View
                      style={[
                        styles.pillIcon,
                        { backgroundColor: on ? (t.dark ? 'rgba(15,18,41,0.14)' : 'rgba(255,255,255,0.2)') : bg },
                      ]}>
                      <Icon name={GROUP_ICON[g.id]} size={14} color={on ? t.onBrand : fg} stroke={2.3} />
                    </View>
                    <T w={600} size={14} color={on ? t.onBrand : t.ink}>{g.label}</T>
                    <T w={600} size={12} color={on ? t.onBrand : t.ink3} style={{ opacity: on ? 0.85 : 1 }}>
                      {counts[g.id]}
                    </T>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.sections}>
              {sections.map(({ group, items }) => {
                const [fg, bg] = groupTone(t, group.id);
                return (
                  <View key={group.id} style={styles.section}>
                    <View style={styles.sectionHead}>
                      <View style={[styles.sectionIcon, { backgroundColor: bg }]}>
                        <Icon name={GROUP_ICON[group.id]} size={18} color={fg} stroke={2.2} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <T w={700} size={16}>{group.title}</T>
                        <T size={12} color={t.ink3}>{group.subtitle}</T>
                      </View>
                      <View style={[styles.countBadge, { backgroundColor: bg }]}>
                        <T w={600} size={12} color={fg}>{items.length} ประโยค</T>
                      </View>
                    </View>

                    <View style={styles.list}>
                      {items.map((p) => renderPhraseRow(p))}
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        )}

        <Card flat style={{ backgroundColor: t.s2, marginTop: 4 }}>
          <T size={13} color={t.ink2}>{offlineNote}</T>
        </Card>
      </ScrollView>
  );

  if (wide) {
    return (
      <Screen noHeader maxWidth={1280}>
        <View style={{ paddingHorizontal: gutter, paddingTop: 12, paddingBottom: 8 }}>
          <PageTitle title="สนทนา" subtitle={`ไทย → ${currency.languageTh} · แตะประโยค แล้วหันจอให้คู่สนทนาอ่าน`} />
        </View>
        <View style={{ flex: 1, flexDirection: 'row', gap: gutter, paddingHorizontal: gutter }}>
          <View style={{ flex: 1 }}>{body}</View>
          <ScrollView style={{ flex: expanded ? 1.1 : 0.95 }} contentContainerStyle={{ paddingBottom: gutter }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {heroNode}
          </ScrollView>
        </View>
      </Screen>
    );
  }

  return <Screen noHeader>{body}</Screen>;
}

const styles = StyleSheet.create({
  wrap: { padding: 20, gap: 14 },
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  hero: { minHeight: 164, justifyContent: 'center', gap: 6 },
  heroMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  heroActions: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  heroMic: { width: 56, height: 56, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  translatingBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 20 },
  readingBox: { gap: 1, marginBottom: 2 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  searchWrap: { gap: 8 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 52,
    paddingLeft: 14,
    paddingRight: 6,
    borderRadius: 26,
    borderWidth: 1.5,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Prompt_400Regular',
    fontSize: 15,
    paddingVertical: 8,
  },
  clearBtn: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  translateBtn: { height: 36, paddingHorizontal: 12, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  micBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  voiceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  voiceDot: { width: 10, height: 10, borderRadius: 5 },
  voiceAction: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  searchHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  emptyCard: { alignItems: 'center', gap: 8, paddingVertical: 20 },
  suggestRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 2 },
  suggestChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14 },
  filterScroll: { marginHorizontal: -20 },
  filterRow: { paddingHorizontal: 20, gap: 8, paddingVertical: 2 },
  pill: {
    height: 42,
    paddingLeft: 7,
    paddingRight: 13,
    borderRadius: 21,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  pillIcon: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  sections: { gap: 20 },
  section: { gap: 10 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sectionIcon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  countBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  list: { gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 2,
    minHeight: 64,
  },
  rowTitleLine: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  miniBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 9 },
  play: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
