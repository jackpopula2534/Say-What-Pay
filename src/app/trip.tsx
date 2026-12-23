import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { entriesOfTrip, NO_TRIP } from '../core/trips';
import { useStore } from '../state/store';
import { IconButton, Screen } from '../ui/kit';
import { useLayout, useTheme } from '../ui/theme';
import { TripActions, TripMenuSheet, TripView, UndoHideBar } from '../ui/trips';

/** สรุปของทริปหนึ่ง: เนื้อหาเลื่อนได้ ปุ่มแชร์และจบทริปตรึงอยู่ล่าง ตัวเลือกอื่นอยู่ในเมนู ⋯ มุมขวาบน */
export default function Trip() {
  const t = useTheme();
  const params = useLocalSearchParams<{ id?: string }>();
  const { mainTrip, trips, history } = useStore();
  const { gutter } = useLayout();
  const id = params.id ?? mainTrip?.id ?? NO_TRIP;
  const trip = trips.find((x) => x.id === id) ?? null;
  const count = useMemo(() => (trip ? entriesOfTrip(history, trip.id, trips).length : 0), [trip, history, trips]);
  const [menu, setMenu] = useState(false);
  return (
    <Screen title="สรุปทริป" titleIcon="plane" maxWidth={760} right={trip ? <IconButton name="more" label="ตัวเลือกเพิ่มเติมของทริป" onPress={() => setMenu(true)} /> : undefined}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: gutter, paddingTop: 4, gap: 12 }}>
        <TripView tripId={id} />
      </ScrollView>
      {trip && !trip.hiddenAt && (
        <View style={{ paddingHorizontal: gutter, paddingTop: 10, paddingBottom: 8, gap: 10, borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg }}>
          <UndoHideBar />
          <TripActions trip={trip} count={count} />
        </View>
      )}
      <TripMenuSheet trip={trip} visible={menu} onClose={() => setMenu(false)} onGone={() => router.back()} />
    </Screen>
  );
}
