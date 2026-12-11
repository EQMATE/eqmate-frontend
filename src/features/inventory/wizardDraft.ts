// In-memory keep of the create wizard's data while the user is on the receive form ("ไป >" of step 1).
// Memory only (implementation-plan §2.7, round B follow-up 7): it survives in-app navigation and is
// cleared on save and on discard; a reload empties the module, so the wizard restarts at step 1.
import type { CreateDraft } from './intake'

export type KeptWizard = {
  /** The item the wizard adds units to, or 'new'. */
  key: string
  draft: CreateDraft
  attempted: { 1: boolean; 2: boolean }
  nameTouched: boolean
}

let kept: KeptWizard | null = null

export function keepWizard(wizard: KeptWizard): void {
  kept = wizard
}

/** The kept wizard of `key`, if any. */
export function keptWizard(key: string): KeptWizard | null {
  return kept?.key === key ? kept : null
}

export function clearKeptWizard(): void {
  kept = null
}
