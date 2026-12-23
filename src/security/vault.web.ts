// The browser is used only for development previews and has no secure key store,
// so the preview keeps its data unencrypted. The store apps use vault.ts.
export const encrypt = async (plain: string): Promise<string> => plain;
export const decrypt = async (data: string): Promise<string | null> => data;
export const destroyKey = async (): Promise<void> => {};
