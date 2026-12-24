const KEY_BYTES = 16

/**
 * One key per opened form. The server keeps the first save it gets for a key, so pressing Save
 * again after the network dropped does not create a second bill or payment.
 */
export const createSaveKey = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(KEY_BYTES)), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
