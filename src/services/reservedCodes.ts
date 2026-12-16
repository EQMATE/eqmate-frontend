/**
 * MOCK ONLY (implementation-plan §2.7, decision 2): item codes and asset IDs that the borrowing and
 * handover mock data use. Inventory never issues them again (e.g. the next camera code skips
 * DC-002 / DC-003), even after the item is deleted, because borrowing records keep referring to them.
 * Since round E0 most of them are also real inventory items / units (features/inventory/mocks.ts);
 * `CH-010` is not (it is stock FN-002). `reservedCodes.test.ts` fails when those mocks use a code
 * missing from this list. Lives outside features/ because features must not import each other.
 */
export const RESERVED_CODES: readonly string[] = [
  'AU-003',
  'CAM-002',
  'CAM-003',
  'CAM-004',
  'CH-010',
  'DC-001',
  'DC-002',
  'DC-003',
  'EOS-001',
  'EOS-002',
  'EOS-003',
  'EOS-004',
  'EOS-005',
  'EOS-006',
  'LT-001',
  'MEM-010',
  'MIC-001',
  'MIC-002',
  'OF-001',
  'OF-002',
  'WMIC-001',
  'WMIC-002',
]

const reserved = new Set(RESERVED_CODES.map((code) => code.toUpperCase()))

export const isReservedCode = (code: string): boolean => reserved.has(code.trim().toUpperCase())
