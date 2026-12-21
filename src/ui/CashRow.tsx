import React, { useState } from 'react';
import { Modal, Pressable, useWindowDimensions, View } from 'react-native';
import type { Counts, Currency, Denomination } from '../core/types';
import { CashArt } from './CashArt';
import { Card, T } from './kit';
import { useTheme } from './theme';

/** ภาพขยายเต็มจอ: แตะภาพเงินเพื่อดูสี ชื่อ และจำนวนที่ต้องหยิบแบบตัวใหญ่ */
function Zoom({ denom, count, onClose }: { denom: Denomination | null; count?: number; onClose: () => void }) {
  const { width } = useWindowDimensions();
  return (
    <Modal visible={!!denom} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable accessibilityRole="button" accessibilityLabel="ปิดภาพขยาย" onPress={onClose} style={{ flex: 1, backgroundColor: 'rgba(15,18,41,0.96)', alignItems: 'center', justifyContent: 'center', gap: 18, padding: 24 }}>
        {denom && (
          <>
            <CashArt denom={denom} width={denom.kind === 'note' ? Math.min(width - 48, 440) : 180} />
            <T w={700} size={22} color="#F4F2FF" style={{ textAlign: 'center', marginTop: 12 }}>{denom.name}</T>
            <T size={15} color="#BCC0DC" style={{ textAlign: 'center' }}>{denom.hint}</T>
            {count !== undefined && <T w={800} size={64} color="#F4F2FF" style={{ lineHeight: 76 }}>×{count}</T>}
            {denom.kind === 'note' && <T size={13} color="#BCC0DC" style={{ textAlign: 'center' }}>ภาพตัวอย่าง ธนบัตรแต่ละรุ่นอาจมีลวดลายต่างกัน</T>}
            <View style={{ height: 52, paddingHorizontal: 32, borderRadius: 26, backgroundColor: '#F4F2FF', justifyContent: 'center' }}>
              <T w={600} size={16} color="#0F1229">ปิด</T>
            </View>
          </>
        )}
      </Pressable>
    </Modal>
  );
}

export function CashPreview({ denom }: { denom: Denomination }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`ขยายภาพ ${denom.name}`}
        onPress={() => setExpanded(true)}
        style={{ width: 76, height: 44, alignItems: 'center', justifyContent: 'center' }}>
        <CashArt denom={denom} width={denom.kind === 'note' ? 76 : 36} />
      </Pressable>
      {expanded && <Zoom denom={denom} onClose={() => setExpanded(false)} />}
    </>
  );
}

/** รายการเงินที่ต้องหยิบ: ภาพเงิน + ชื่อ + จำนวนตัวใหญ่ แตะภาพเพื่อขยาย */
export function CashRows({ pieces, currency }: { pieces: Counts; currency: Currency }) {
  const t = useTheme();
  const [zoom, setZoom] = useState<Denomination | null>(null);
  return (
    <View style={{ gap: 8 }}>
      {currency.denominations.filter((d) => (pieces[d.id] ?? 0) > 0).map((d) => (
        <Card key={d.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingLeft: 8, paddingRight: 14, borderRadius: 18 }}>
          <Pressable accessibilityRole="button" accessibilityLabel={`ขยายภาพ ${d.name}`} onPress={() => setZoom(d)} style={{ width: 122, height: 64, alignItems: 'center', justifyContent: 'center' }}>
            <CashArt denom={d} width={d.kind === 'note' ? 106 : 50} count={pieces[d.id]} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <T w={600} size={15}>{d.name}</T>
            <T size={13} color={t.ink3}>{d.hint}</T>
          </View>
          <View style={{ minWidth: 58, height: 52, paddingHorizontal: 10, borderRadius: 18, backgroundColor: t.brandT, alignItems: 'center', justifyContent: 'center' }}>
            <T w={800} size={30} color={t.brand} style={{ lineHeight: 38 }}>×{pieces[d.id]}</T>
          </View>
        </Card>
      ))}
      <Zoom denom={zoom} count={zoom ? pieces[zoom.id] ?? 0 : 0} onClose={() => setZoom(null)} />
    </View>
  );
}

/** ชุดเงินแบบย่อ (ใช้ในตัวอย่างเงินทอน) แตะเพื่อขยายได้เช่นกัน */
export function CashStrip({ pieces, currency }: { pieces: Counts; currency: Currency }) {
  const [zoom, setZoom] = useState<Denomination | null>(null);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
      {currency.denominations.filter((d) => (pieces[d.id] ?? 0) > 0).map((d) => (
        <Pressable key={d.id} accessibilityRole="button" accessibilityLabel={`${d.name} จำนวน ${pieces[d.id]} แตะเพื่อขยาย`} onPress={() => setZoom(d)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 }}>
          <CashArt denom={d} width={d.kind === 'note' ? 76 : 38} count={pieces[d.id]} />
          <T w={800} size={22}>×{pieces[d.id]}</T>
        </Pressable>
      ))}
      <Zoom denom={zoom} count={zoom ? pieces[zoom.id] ?? 0 : 0} onClose={() => setZoom(null)} />
    </View>
  );
}
