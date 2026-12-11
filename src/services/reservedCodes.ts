/**
 * MOCK ONLY (implementation-plan §2.7, decision 2): item codes and asset IDs that the borrowing and
 * handover mock data already use. Inventory never issues them again (e.g. the next camera code skips
 * DC-002 / DC-003). `reservedCodes.test.ts` fails when those mocks use a code missing from this list.
 * Lives outside features/ because features must not import each other.
 */
export const RESERVED_CODES: readonly string[] = [
  'AU-003',
  'CAM-001',
  'CAM-002',
  'CAM-003',
  'CH-010',
  'DC-001',
  'DC-002',
  'DC-003',
  'LT-001',
  'MIC-001',
  'MIC-002',
]

const reserved = new Set(RESERVED_CODES.map((code) => code.toUpperCase()))

export const isReservedCode = (code: string): boolean => reserved.has(code.trim().toUpperCase())
