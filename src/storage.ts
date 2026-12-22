import AsyncStorage from '@react-native-async-storage/async-storage';
import { Consent, sanitize, Saved } from './security/sanitize';
import { decrypt, destroyKey, encrypt } from './security/vault';

// Local, on-device storage only: characters (drawings or small cut-out images), the
// adult goals and the parent's choices. Encrypted. No audio, no video, nothing sent anywhere.
const KEY = 'kids-talk:v2';
const OLD_PLAIN_KEY = 'kids-talk:v1'; // unencrypted, up to v0.7

export type { Consent, Saved };

// Set when the saved data exists but the device's key store could not be reached.
// Saving is then blocked, so that good data is not overwritten by an empty state.
let locked = false;
let queue: Promise<void> = Promise.resolve();

const parse = (json: string): Saved | null => {
  try {
    return sanitize(JSON.parse(json));
  } catch {
    return null;
  }
};

export async function load(): Promise<Saved | null> {
  try {
    const sealed = await AsyncStorage.getItem(KEY);
    if (sealed) {
      const json = await decrypt(sealed);
      if (json !== null) return parse(json);
    }
    const old = await AsyncStorage.getItem(OLD_PLAIN_KEY);
    return old ? parse(old) : null; // the next save encrypts it and removes the old copy
  } catch {
    locked = true;
    return null;
  }
}

export function save(data: Saved): Promise<void> {
  // one write at a time, in order
  queue = queue.then(async () => {
    if (locked) return;
    try {
      const json = JSON.stringify(data);
      const sealed = await encrypt(json);
      await AsyncStorage.setItem(KEY, sealed);
      // remove the old unencrypted copy only once the new one is known to open
      if ((await AsyncStorage.getItem(OLD_PLAIN_KEY)) !== null && (await decrypt(sealed)) === json) {
        await AsyncStorage.removeItem(OLD_PLAIN_KEY);
      }
    } catch {}
  });
  return queue;
}

/** Deletes everything the app has saved, including the encryption key. Throws if something could not be deleted. */
export function wipe(): Promise<void> {
  const done = queue.then(async () => {
    await AsyncStorage.multiRemove([KEY, OLD_PLAIN_KEY]);
    await destroyKey();
    locked = false;
  });
  queue = done.catch(() => {});
  return done;
}
