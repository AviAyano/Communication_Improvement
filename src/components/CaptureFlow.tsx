import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import * as VideoThumbnails from 'expo-video-thumbnails';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Character } from '../model/types';
import { voicePresets } from '../model/voices';
import { theme } from '../theme/colors';
import T, { fonts } from '../ui/T';
import { IconName } from '../ui/Icon';
import ToyButton from '../ui/ToyButton';

// Turn the child's real-world characters (paper cut-outs, toys, drawings on paper)
// into app characters:
//   1. record a short video (or take a photo / pick one),
//   2. pick the frame where the character is clear,
//   3. move an oval over the character and cut it out,
//   4. give it a name. Repeat to cut more characters from the same frame.
// Privacy: everything happens on the phone. Only the small oval cut-out is kept;
// the video and the full frames are deleted when the flow ends.

type Pic = { uri: string; w: number; h: number };
type Step = 'choose' | 'frames' | 'crop' | 'name';

const tempFiles: string[] = [];
function cleanup() {
  if (Platform.OS === 'web') return;
  while (tempFiles.length) {
    const uri = tempFiles.pop()!;
    try {
      new File(uri).delete();
    } catch {}
  }
}

const sizeOf = (uri: string) =>
  new Promise<{ w: number; h: number }>((res) =>
    Image.getSize(
      uri,
      (w, h) => res({ w, h }),
      () => res({ w: 0, h: 0 }),
    ),
  );

export default function CaptureFlow({
  visible,
  existingCount,
  onDone,
  onCancel,
}: {
  visible: boolean;
  existingCount: number;
  onDone: (made: Character[]) => void;
  onCancel: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<Step>('choose');
  const [busy, setBusy] = useState(false);
  const [frames, setFrames] = useState<Pic[]>([]);
  const [pic, setPic] = useState<Pic | null>(null);
  const [cut, setCut] = useState<Pic | null>(null);
  const [name, setName] = useState('');
  const [made, setMade] = useState<Character[]>([]);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    cleanup();
    setStep('choose');
    setFrames([]);
    setPic(null);
    setCut(null);
    setName('');
    setMade([]);
    setError(null);
  };

  const finish = () => {
    const out = made;
    reset();
    onDone(out);
  };
  const cancel = () => {
    reset();
    onCancel();
  };

  const handleAsset = async (a: ImagePicker.ImagePickerAsset) => {
    tempFiles.push(a.uri);
    if (a.type === 'video') {
      if (Platform.OS === 'web') {
        setError('בדפדפן אפשר רק תמונה. סרטון עובד בטלפון.');
        return;
      }
      const ms = a.duration && a.duration > 0 ? a.duration : 10000;
      const out: Pic[] = [];
      for (let i = 0; i < 8; i++) {
        try {
          const t = await VideoThumbnails.getThumbnailAsync(a.uri, { time: Math.round((ms * (i + 0.5)) / 8), quality: 0.8 });
          tempFiles.push(t.uri);
          out.push({ uri: t.uri, w: t.width, h: t.height });
        } catch {}
      }
      // the video itself is no longer needed
      try {
        new File(a.uri).delete();
      } catch {}
      if (!out.length) {
        setError('לא הצלחתי לקרוא את הסרטון. אפשר לנסות שוב או לצלם תמונה.');
        return;
      }
      setFrames(out);
      setStep('frames');
    } else {
      let { width: w, height: h } = a;
      if (!w || !h) ({ w, h } = await sizeOf(a.uri));
      setPic({ uri: a.uri, w, h });
      setStep('crop');
    }
  };

  const launch = async (how: 'video' | 'photo' | 'library') => {
    setError(null);
    setBusy(true);
    try {
      if (how !== 'library') {
        const p = await ImagePicker.requestCameraPermissionsAsync();
        if (!p.granted) {
          setError('צריך לאשר גישה למצלמה בהגדרות.');
          return;
        }
      }
      const opts: ImagePicker.ImagePickerOptions = {
        mediaTypes: how === 'video' ? ['videos'] : how === 'photo' ? ['images'] : ['images', 'videos'],
        videoMaxDuration: 30,
        quality: 0.8,
        exif: false, // no location or device data
      };
      const r = how === 'library' ? await ImagePicker.launchImageLibraryAsync(opts) : await ImagePicker.launchCameraAsync(opts);
      if (!r.canceled && r.assets?.[0]) await handleAsset(r.assets[0]);
    } catch {
      setError('משהו השתבש. אפשר לנסות שוב.');
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    if (!cut) return;
    const n = existingCount + made.length;
    const c: Character = {
      id: `${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim() || `חבר ${n + 1}`,
      kind: 'photo',
      image: cut,
      voiceId: voicePresets[n % voicePresets.length].id,
      createdAt: new Date().toISOString(),
    };
    setMade([...made, c]);
    setCut(null);
    setName('');
    setStep('crop'); // ready to cut another one from the same picture
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={cancel}>
      <View style={[styles.page, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.header}>
          <ToyButton size={48} icon="close" a11y="ביטול" onPress={cancel} />
          <T weight="bold" style={styles.h1}>
            {step === 'choose'
              ? 'דמות מהעולם האמיתי'
              : step === 'frames'
                ? 'באיזו תמונה רואים את הדמות?'
                : step === 'crop'
                  ? 'שמים את העיגול על הדמות'
                  : 'איך קוראים לדמות?'}
          </T>
        </View>

        {made.length > 0 && step !== 'name' ? (
          <View style={styles.madeRow}>
            {made.map((m) => (
              <View key={m.id} style={{ alignItems: 'center' }}>
                <Image source={{ uri: m.image!.uri }} style={styles.madeThumb} />
                <T style={styles.small}>{m.name}</T>
              </View>
            ))}
            <ToyButton row size={52} face="leaf" icon="wake" label="סיימתי" onPress={finish} style={{ marginStart: 'auto' }} />
          </View>
        ) : null}

        {busy ? <ActivityIndicator size="large" color={theme.accent} style={{ marginTop: 40 }} /> : null}
        {error ? <T style={styles.error}>{error}</T> : null}

        {step === 'choose' && !busy ? (
          <View style={styles.choose}>
            <Big icon="video" label="לצלם סרטון" onPress={() => launch('video')} />
            <Big icon="camera" label="לצלם תמונה" onPress={() => launch('photo')} />
            <Big icon="gallery" label="לבחור מהגלריה" onPress={() => launch('library')} />
            <T style={styles.note}>הסרטון והתמונות נשארים רק בטלפון ונמחקים בסוף. נשמרת רק הדמות שגזרתם.</T>
          </View>
        ) : null}

        {step === 'frames' ? (
          <ScrollView contentContainerStyle={styles.grid}>
            {frames.map((f, i) => (
              <Pressable
                key={i}
                onPress={() => {
                  setPic(f);
                  setStep('crop');
                }}
                accessibilityRole="button"
                accessibilityLabel={`תמונה ${i + 1}`}
              >
                <Image source={{ uri: f.uri }} style={styles.frameThumb} />
              </Pressable>
            ))}
          </ScrollView>
        ) : null}

        {step === 'crop' && pic ? (
          <Cropper
            pic={pic}
            onCut={(c) => {
              setCut(c);
              setStep('name');
            }}
            onBack={frames.length ? () => setStep('frames') : undefined}
          />
        ) : null}

        {step === 'name' && cut ? (
          <View style={styles.nameStep}>
            <Image source={{ uri: cut.uri }} style={[styles.preview, { aspectRatio: cut.w / cut.h, borderRadius: 999 }]} />
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="למשל: אננס"
              style={styles.input}
              accessibilityLabel="שם הדמות"
              maxLength={16}
              autoComplete="off"
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <ToyButton row size={56} icon="scissors" label="לגזור שוב" onPress={() => setStep('crop')} />
              <ToyButton row size={56} face="leaf" icon="wake" label="שמירה" a11y="שמירת הדמות" onPress={save} />
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

function Big({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return <ToyButton row size={84} face="sky" icon={icon} label={label} onPress={onPress} style={{ alignItems: 'stretch' }} />;
}

// Move an oval over the character, resize it with big buttons, then cut.
function Cropper({ pic, onCut, onBack }: { pic: Pic; onCut: (c: Pic) => void; onBack?: () => void }) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [oval, setOval] = useState({ cx: 0.5, cy: 0.5, rw: 0.2, rh: 0.26 }); // relative to the shown image
  const [busy, setBusy] = useState(false);
  const start = useRef(oval);
  const ovalRef = useRef(oval);
  ovalRef.current = oval;

  // contain-fit the picture in the box
  const scale = box.w && pic.w ? Math.min(box.w / pic.w, box.h / pic.h) : 0;
  const dw = pic.w * scale;
  const dh = pic.h * scale;
  const ox = (box.w - dw) / 2;
  const oy = (box.h - dh) / 2;
  const dims = useRef({ dw, dh });
  dims.current = { dw, dh };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        start.current = ovalRef.current;
      },
      onPanResponderMove: (_, g) => {
        const { dw, dh } = dims.current;
        if (!dw) return;
        const s = start.current;
        setOval({
          ...s,
          cx: Math.min(1, Math.max(0, s.cx + g.dx / dw)),
          cy: Math.min(1, Math.max(0, s.cy + g.dy / dh)),
        });
      },
    }),
  ).current;

  const grow = (fw: number, fh: number) =>
    setOval((o) => ({ ...o, rw: Math.min(0.5, Math.max(0.05, o.rw * fw)), rh: Math.min(0.5, Math.max(0.05, o.rh * fh)) }));

  const doCut = async () => {
    setBusy(true);
    try {
      const x = Math.max(0, (oval.cx - oval.rw) * pic.w);
      const y = Math.max(0, (oval.cy - oval.rh) * pic.h);
      const width = Math.min(pic.w - x, oval.rw * 2 * pic.w);
      const height = Math.min(pic.h - y, oval.rh * 2 * pic.h);
      const ctx = ImageManipulator.manipulate(pic.uri).crop({ originX: x, originY: y, width, height });
      if (width > 400) ctx.resize({ width: 400 });
      const img = await ctx.renderAsync();
      const r = await img.saveAsync({ base64: true, compress: 0.75, format: SaveFormat.JPEG });
      if (r.uri) tempFiles.push(r.uri);
      onCut({ uri: `data:image/jpeg;base64,${r.base64}`, w: r.width, h: r.height });
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, gap: 10 }}>
      <View style={styles.cropBox} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {scale ? (
          <>
            <Image source={{ uri: pic.uri }} style={{ position: 'absolute', left: ox, top: oy, width: dw, height: dh }} />
            <View
              {...pan.panHandlers}
              accessibilityLabel="עיגול הגזירה, אפשר לגרור"
              style={{
                position: 'absolute',
                left: ox + (oval.cx - oval.rw) * dw,
                top: oy + (oval.cy - oval.rh) * dh,
                width: oval.rw * 2 * dw,
                height: oval.rh * 2 * dh,
                borderRadius: 9999,
                borderWidth: 4,
                borderColor: '#FFEB3B',
                borderStyle: 'dashed',
                backgroundColor: '#FFFFFF22',
              }}
            />
          </>
        ) : null}
      </View>
      <View style={styles.cropBar}>
        {onBack ? <Small icon="back" a11y="תמונה אחרת" onPress={onBack} /> : null}
        <Small icon="minus" a11y="קטן יותר" onPress={() => grow(0.88, 0.88)} />
        <Small icon="plus" a11y="גדול יותר" onPress={() => grow(1.12, 1.12)} />
        <Small icon="wide" a11y="רחב יותר" onPress={() => grow(1.1, 0.95)} />
        <Small icon="tall" a11y="גבוה יותר" onPress={() => grow(0.95, 1.1)} />
        <ToyButton row size={52} face="leaf" icon="scissors" label="גזירה" disabled={busy} onPress={doCut} />
      </View>
    </View>
  );
}

function Small({ icon, a11y, onPress }: { icon: IconName; a11y: string; onPress: () => void }) {
  return <ToyButton size={52} icon={icon} a11y={a11y} onPress={onPress} />;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.canvas, padding: 16, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  h1: { fontSize: 22, color: theme.text, flexShrink: 1, textAlign: 'right' },
  choose: { gap: 14, marginTop: 20 },
  note: { fontSize: 14, color: theme.text, opacity: 0.7, textAlign: 'right', marginTop: 8 },
  error: { fontSize: 16, color: theme.danger, textAlign: 'right' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  frameThumb: { width: 160, height: 110, borderRadius: 12, backgroundColor: '#ddd' },
  cropBox: { flex: 1, backgroundColor: '#222', borderRadius: 16, overflow: 'hidden' },
  cropBar: { flexDirection: 'row', gap: 8, justifyContent: 'center', flexWrap: 'wrap' },
  nameStep: { alignItems: 'center', gap: 16, marginTop: 10 },
  preview: { height: 220, maxWidth: '90%' },
  input: {
    width: '90%',
    borderWidth: 2,
    borderColor: theme.toolbarBorder,
    borderRadius: 14,
    padding: 12,
    fontSize: 22,
    fontFamily: fonts.regular,
    textAlign: 'center',
    backgroundColor: 'white',
  },
  madeRow: { flexDirection: 'row', gap: 10, alignItems: 'center', flexWrap: 'wrap' },
  madeThumb: { width: 54, height: 54, borderRadius: 27 },
  small: { fontSize: 12, color: theme.text },
});
