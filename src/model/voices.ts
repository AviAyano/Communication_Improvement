import { VoicePreset } from './types';

// Original character voices, made only by changing pitch/rate of the
// device's built-in voice. Runs fully on-device.
export const voicePresets: VoicePreset[] = [
  { id: 'friendly', labelHe: 'חברותי', emoji: '😊', pitch: 1.1, rate: 0.9 },
  { id: 'tiny', labelHe: 'צפצפני', emoji: '🐭', pitch: 1.8, rate: 1.0 },
  { id: 'big', labelHe: 'עמוק', emoji: '🐻', pitch: 0.6, rate: 0.8 },
  { id: 'robot', labelHe: 'רובוט', emoji: '🤖', pitch: 0.9, rate: 0.7 },
];
