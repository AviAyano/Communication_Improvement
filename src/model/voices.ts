import { VoicePreset } from './types';

// Original character voices, made only by changing pitch/rate of the
// device's built-in voice. Runs fully on-device.
export const voicePresets: VoicePreset[] = [
  // Values tuned to stay natural: extreme pitch makes the voice sound mechanical.
  { id: 'friendly', labelHe: 'חברותי', emoji: '😊', pitch: 1.05, rate: 0.95 },
  { id: 'tiny', labelHe: 'צפצפני', emoji: '🐭', pitch: 1.25, rate: 1.0 },
  { id: 'big', labelHe: 'עמוק', emoji: '🐻', pitch: 0.88, rate: 0.9 },
  { id: 'robot', labelHe: 'רובוט', emoji: '🤖', pitch: 0.75, rate: 0.8 },
];
