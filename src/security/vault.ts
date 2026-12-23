import { AESEncryptionKey, AESSealedData, aesDecryptAsync, aesEncryptAsync } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

// Encrypts the saved data with AES-256-GCM. The key is made on the device and kept
// in the iOS Keychain / Android Keystore. It is never written next to the data and
// does not move to another device through a backup.

const KEY_NAME = 'kids-talk.data-key.v1';
const options: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

export async function encrypt(plain: string): Promise<string> {
  let hex = await SecureStore.getItemAsync(KEY_NAME, options);
  if (!hex) {
    hex = await (await AESEncryptionKey.generate()).encoded('hex');
    await SecureStore.setItemAsync(KEY_NAME, hex, options);
  }
  const key = await AESEncryptionKey.import(hex, 'hex');
  // a fresh random nonce is generated for every call
  const sealed = await aesEncryptAsync(new TextEncoder().encode(plain), key);
  return sealed.combined('base64');
}

/** null = the key no longer exists or the data was changed, so it can never be read again. Throws if the key store is unavailable. */
export async function decrypt(data: string): Promise<string | null> {
  const hex = await SecureStore.getItemAsync(KEY_NAME, options);
  if (!hex) return null;
  const key = await AESEncryptionKey.import(hex, 'hex');
  const decoder = new TextDecoder();
  let bytes: Uint8Array;
  try {
    bytes = await aesDecryptAsync(AESSealedData.fromCombined(data), key);
  } catch {
    return null;
  }
  return decoder.decode(bytes);
}

export async function destroyKey(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY_NAME, options);
}
