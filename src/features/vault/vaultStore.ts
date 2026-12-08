/**
 * Meme Vault storage. Posts stolen on a call (Feed → Steal) land here.
 * TODO(backend): the Vault lives on the server; until then it is kept on this device.
 * PRD 5.5 says protected content is never cached on device, so this local copy must go once the API exists.
 */
const VAULT_KEY = 'brk.vault';

/** Base Vault capacity for free members (PRD 7: expansions are paid). */
export const VAULT_CAPACITY = 50;

export type VaultItem = {
  id: string;
  stolenAt?: number;
  /** Anonymous handle of the person who showed it on the call. */
  from?: string;
} & Record<string, unknown>;

export const readVault = <T extends { id: string } = VaultItem>(): T[] => {
  try {
    return JSON.parse(localStorage.getItem(VAULT_KEY) ?? '[]');
  } catch {
    return [];
  }
};

export const saveToVault = <T extends { id: string }>(item: T) => {
  const vault = readVault<T>().filter((v) => v.id !== item.id);
  localStorage.setItem(VAULT_KEY, JSON.stringify([{ ...item, stolenAt: Date.now() }, ...vault]));
};

/** Let a meme go. */
export const removeFromVault = (id: string) => {
  localStorage.setItem(VAULT_KEY, JSON.stringify(readVault().filter((v) => v.id !== id)));
};
