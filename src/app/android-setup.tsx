import { Linking, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Button, Card, Icon, Screen, T } from '../ui/kit';
import { useTheme } from '../ui/theme';

interface CheckItem {
  id: string;
  title: string;
  description: string;
  status: 'checking' | 'ok' | 'warning' | 'error';
  action?: { label: string; onPress: () => void };
}

export default function AndroidSetup() {
  const t = useTheme();
  const [checks, setChecks] = useState<CheckItem[]>([
    { id: 'platform', title: 'ระบบปฏิบัติการ', description: 'กำลังตรวจสอบ...', status: 'checking' },
    { id: 'module', title: 'โมดูลรู้จำเสียง', description: 'กำลังตรวจสอบ...', status: 'checking' },
    { id: 'permission', title: 'สิทธิ์ไมโครโฟน', description: 'กำลังตรวจสอบ...', status: 'checking' },
    { id: 'available', title: 'บริการรู้จำเสียง', description: 'กำลังตรวจสอบ...', status: 'checking' },
  ]);

  useEffect(() => {
    runChecks();
  }, []);

  const runChecks = async () => {
    const results: CheckItem[] = [];

    // 1. Check platform
    if (Platform.OS === 'android') {
      results.push({
        id: 'platform',
        title: 'ระบบปฏิบัติการ',
        description: `Android ${Platform.Version}`,
        status: 'ok',
      });
    } else if (Platform.OS === 'ios') {
      results.push({
        id: 'platform',
        title: 'ระบบปฏิบัติการ',
        description: 'iOS - ไม่ต้องตั้งค่าเพิ่มเติม',
        status: 'ok',
      });
      setChecks(results);
      return;
    } else {
      results.push({
        id: 'platform',
        title: 'ระบบปฏิบัติการ',
        description: 'ไม่รองรับ',
        status: 'error',
      });
      setChecks(results);
      return;
    }

    // 2. Check native module
    let mod: any = null;
    try {
      const expo = require('expo');
      if (expo?.requireOptionalNativeModule?.('ExpoSpeechRecognition')) {
        mod = require('expo-speech-recognition')?.ExpoSpeechRecognitionModule;
      }
    } catch {}

    if (mod) {
      results.push({
        id: 'module',
        title: 'โมดูลรู้จำเสียง',
        description: 'ติดตั้งแล้ว',
        status: 'ok',
      });
    } else {
      results.push({
        id: 'module',
        title: 'โมดูลรู้จำเสียง',
        description: 'ไม่พบโมดูล - ต้องใช้ development build',
        status: 'error',
      });
      setChecks(results);
      return;
    }

    // 3. Check permission
    try {
      const perm = await mod.requestPermissionsAsync();
      if (perm.granted) {
        results.push({
          id: 'permission',
          title: 'สิทธิ์ไมโครโฟน',
          description: 'อนุญาตแล้ว',
          status: 'ok',
        });
      } else {
        results.push({
          id: 'permission',
          title: 'สิทธิ์ไมโครโฟน',
          description: 'ยังไม่ได้อนุญาต - เปิดในการตั้งค่า',
          status: 'error',
          action: { label: 'เปิดการตั้งค่า', onPress: () => Linking.openSettings() },
        });
      }
    } catch {
      results.push({
        id: 'permission',
        title: 'สิทธิ์ไมโครโฟน',
        description: 'ไม่สามารถตรวจสอบได้',
        status: 'warning',
        action: { label: 'เปิดการตั้งค่า', onPress: () => Linking.openSettings() },
      });
    }

    // 4. Check recognition available
    try {
      const available = mod.isRecognitionAvailable();
      if (available) {
        results.push({
          id: 'available',
          title: 'บริการรู้จำเสียง',
          description: 'พร้อมใช้งาน',
          status: 'ok',
        });
      } else {
        results.push({
          id: 'available',
          title: 'บริการรู้จำเสียง',
          description: 'ไม่พร้อม - ต้องติดตั้ง Google App',
          status: 'error',
          action: {
            label: 'ติดตั้ง Google App',
            onPress: () => Linking.openURL('market://details?id=com.google.android.googlequicksearchbox'),
          },
        });
      }
    } catch {
      results.push({
        id: 'available',
        title: 'บริการรู้จำเสียง',
        description: 'ไม่สามารถตรวจสอบได้',
        status: 'warning',
      });
    }

    setChecks(results);
  };

  const allOk = checks.every((c) => c.status === 'ok');
  const hasError = checks.some((c) => c.status === 'error');

  const statusIcon = (status: CheckItem['status']) => {
    switch (status) {
      case 'ok': return <Icon name="checkmark-circle" size={24} color={t.green} />;
      case 'error': return <Icon name="close-circle" size={24} color={t.red} />;
      case 'warning': return <Icon name="alert-circle" size={24} color={t.amber} />;
      default: return <Icon name="ellipsis-horizontal-circle" size={24} color={t.ink3} />;
    }
  };

  return (
    <Screen title="ตรวจสอบระบบเสียง" onBack={() => router.back()}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
        <Card style={{ gap: 16 }}>
          <T w={600} size={18}>ผลการตรวจสอบ</T>
          {checks.map((item) => (
            <View key={item.id} style={styles.checkRow}>
              {statusIcon(item.status)}
              <View style={{ flex: 1 }}>
                <T w={600}>{item.title}</T>
                <T size={13} color={t.ink2}>{item.description}</T>
              </View>
              {item.action && (
                <Button kind="secondary" label={item.action.label} onPress={item.action.onPress} style={{ paddingHorizontal: 12, paddingVertical: 6 }} />
              )}
            </View>
          ))}
        </Card>

        {Platform.OS === 'android' && (
          <Card style={{ gap: 12 }}>
            <T w={600} size={18}>วิธีตั้งค่า Android</T>

            <View style={styles.step}>
              <View style={[styles.stepNum, { backgroundColor: t.brandT }]}><T w={700} color={t.brand}>1</T></View>
              <View style={{ flex: 1 }}>
                <T w={600}>ติดตั้ง Google App</T>
                <T size={13} color={t.ink2}>เปิด Play Store → ค้นหา "Google" → ติดตั้ง</T>
              </View>
            </View>

            <View style={styles.step}>
              <View style={[styles.stepNum, { backgroundColor: t.brandT }]}><T w={700} color={t.brand}>2</T></View>
              <View style={{ flex: 1 }}>
                <T w={600}>เปิดสิทธิ์ไมโครโฟนให้ Google</T>
                <T size={13} color={t.ink2}>Settings → Apps → Google → Permissions → Microphone → Allow</T>
              </View>
            </View>

            <View style={styles.step}>
              <View style={[styles.stepNum, { backgroundColor: t.brandT }]}><T w={700} color={t.brand}>3</T></View>
              <View style={{ flex: 1 }}>
                <T w={600}>ดาวน์โหลดภาษาออฟไลน์</T>
                <T size={13} color={t.ink2}>Settings → Google → Voice → Offline speech recognition → ดาวน์โหลดภาษาที่ต้องการ (จีน/ญี่ปุ่น/อังกฤษ)</T>
              </View>
            </View>

            <View style={styles.step}>
              <View style={[styles.stepNum, { backgroundColor: t.brandT }]}><T w={700} color={t.brand}>4</T></View>
              <View style={{ flex: 1 }}>
                <T w={600}>เปิด Voice Input</T>
                <T size={13} color={t.ink2}>Settings → System → Languages & Input → On-screen keyboard → เปิด Google Voice Typing หรือ Gboard</T>
              </View>
            </View>

            <View style={styles.step}>
              <View style={[styles.stepNum, { backgroundColor: t.brandT }]}><T w={700} color={t.brand}>5</T></View>
              <View style={{ flex: 1 }}>
                <T w={600}>เปิดสิทธิ์ให้ Say What Pay</T>
                <T size={13} color={t.ink2}>Settings → Apps → Say What Pay → Permissions → Microphone → Allow</T>
              </View>
            </View>
          </Card>
        )}

        <View style={{ gap: 12, marginTop: 8 }}>
          <Button label="ตรวจสอบอีกครั้ง" icon="refresh" onPress={runChecks} />
          {allOk && <Button label="เริ่มใช้งาน" onPress={() => router.back()} />}
          {hasError && (
            <Button
              kind="secondary"
              label="เปิดการตั้งค่าเครื่อง"
              onPress={() => Linking.openSettings()}
            />
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 16 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  stepNum: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
