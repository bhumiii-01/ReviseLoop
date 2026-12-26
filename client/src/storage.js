// Browser storage can be unavailable, so failures are ignored.
export function read(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

export function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The value simply will not be remembered.
  }
}
