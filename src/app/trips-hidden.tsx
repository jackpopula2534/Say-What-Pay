import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { hiddenTrips, tripDateLabel } from '../core/trips';
import type { Trip } from '../core/types';
import { useStore } from '../state/store';
import { Button, Card, Icon, Screen, T } from '../ui/kit';
import { useLayout, useTheme } from '../ui/theme';
import { StatusIcon, totalLabel, TripMenuSheet, useTripTotals } from '../ui/trips';

/** ทริปที่ซ่อน: แต่ละทริปมีปุ่ม "แสดงอีกครั้ง" และ "ลบถาวร" */
export default function TripsHidden() {
  const t = useTheme();
  const { trips, unhideTrip } = useStore();
  const { gutter } = useLayout();
  const totals = useTripTotals();
  const list = hiddenTrips(trips);
  const [del, setDel] = useState<Trip | null>(null);
  return (
    <Screen title="ทริปที่ซ่อน" maxWidth={640}>
      <ScrollView contentContainerStyle={{ padding: gutter, paddingTop: 4, gap: 12 }}>
        <View style={{ flexDirection: 'row', gap: 10, padding: 14, borderRadius: 18, backgroundColor: t.s2 }}>
          <Icon name="eyeOff" size={20} color={t.ink2} />
          <T size={13} color={t.ink2} style={{ flex: 1 }}>ทริปที่ซ่อนจะไม่ขึ้นในรายการทริป ตัวเลือกตอนจ่าย และตัวเลือกในแท็บทริป รายจ่ายของทริปยังอยู่ครบและยังนับใน “ทุกรายการ”</T>
        </View>
        {list.length === 0 && (
          <Card flat style={{ backgroundColor: t.s2, alignItems: 'center', paddingVertical: 28 }}>
            <T size={15} color={t.ink2}>ไม่มีทริปที่ซ่อนอยู่</T>
          </Card>
        )}
        {list.map((trip) => (
          <Card key={trip.id} style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <StatusIcon state="hidden" />
              <View style={{ flex: 1 }}>
                <T w={700} size={16} numberOfLines={1}>{trip.name}</T>
                <T size={13} color={t.ink2}>{tripDateLabel(trip)}{trip.endedAt ? ' · จบแล้ว' : ''} · สกุลเงิน {trip.currency}</T>
                <T w={600} size={13}>{totalLabel(totals(trip.id))}</T>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button style={{ flex: 1.2 }} kind="secondary" icon="eye" label="แสดงอีกครั้ง" onPress={() => unhideTrip(trip.id)} />
              <Button style={{ flex: 1, height: 52, backgroundColor: t.redT }} kind="secondary" label="ลบถาวร" onPress={() => setDel(trip)} />
            </View>
          </Card>
        ))}
      </ScrollView>
      <TripMenuSheet trip={del} visible={!!del} start="delete" onClose={() => setDel(null)} />
    </Screen>
  );
}
