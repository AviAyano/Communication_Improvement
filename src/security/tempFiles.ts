import { Directory, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

// Folders the camera, microphone and image tools use for temporary files.
const FOLDERS = ['ImagePicker', 'VideoThumbnails', 'ImageManipulator', 'Audio', 'ExpoAudio'];

/** Deletes videos, photos and recordings left behind if the app was closed in the middle. */
export function sweepTempFiles(): void {
  if (Platform.OS === 'web') return;
  for (const name of FOLDERS) {
    try {
      const dir = new Directory(Paths.cache, name);
      if (dir.exists) dir.delete();
    } catch {}
  }
}
