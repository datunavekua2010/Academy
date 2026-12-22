import { GRADE4_ITEMS } from './grade4-test';
import { PlacementDiagnostic } from './PlacementDiagnostic';

/** Grade 4 uses the shared preview UI so all preview grades behave identically. */
export function Grade4Diagnostic({ preview }: { preview: boolean }) {
  return <PlacementDiagnostic grade={4} items={GRADE4_ITEMS} preview={preview} />;
}
