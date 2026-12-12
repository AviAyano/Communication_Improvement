import { VoicePreset } from './types';

// Original character voices, made only by changing pitch/rate of the
// device's built-in voice. Runs fully on-device.
export const voicePresets: VoicePreset[] = [
  // Values tuned to stay natural: extreme pitch makes the voice sound mechanical.
  { id: 'friendly', labelHe: 'חברותי', emoji: '😊', pitch: 1.2, rate: 0.95 },
  { id: 'tiny', labelHe: 'צפצפני', emoji: '🐭', pitch: 1.45, rate: 1.05 },
  { id: 'big', labelHe: 'עמוק', emoji: '🐻', pitch: 0.8, rate: 0.88 },
  { id: 'robot', labelHe: 'רובוט', emoji: '🤖', pitch: 0.75, rate: 0.8 },
];
