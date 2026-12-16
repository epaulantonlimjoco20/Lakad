// Preserve a working session when the browser disables persistent storage.
const memory = new Map<string, string>();
let limited = false;
export const storage = {
  getItem(k: string) {
    if (memory.has(k)) return memory.get(k)!;
    try {
      return window.localStorage.getItem(k);
    } catch {
      limited = true;
      return null;
    }
  },
  setItem(k: string, v: string) {
    try {
      window.localStorage.setItem(k, v);
      memory.delete(k);
    } catch {
      memory.set(k, v);
      limited = true;
    }
  },
  removeItem(k: string) {
    memory.delete(k);
    try {
      window.localStorage.removeItem(k);
    } catch {
      limited = true;
    }
  },
  get limited() {
    return limited;
  },
};
