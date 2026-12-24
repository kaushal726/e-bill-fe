export const UNITS = [
  { value: 'pcs', label: 'Pieces' },
  { value: 'box', label: 'Box' },
  { value: 'bag', label: 'Bag' },
  { value: 'bucket', label: 'Bucket' },
  { value: 'can', label: 'Can' },
  { value: 'roll', label: 'Roll' },
  { value: 'kg', label: 'Kilogram' },
  { value: 'litre', label: 'Litre' },
  { value: 'packet', label: 'Packet' },
  { value: 'dozen', label: 'Dozen' },
  { value: 'meter', label: 'Meter' },
  { value: 'other', label: 'Other' },
]

/** Keeps a unit that came from an Excel import selectable. */
export const unitOptions = (current: string) =>
  UNITS.some(({ value }) => value === current)
    ? UNITS
    : [{ value: current, label: current }, ...UNITS]
