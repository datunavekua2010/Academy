import { GRADE3_ITEMS } from './grade3-test';
import { PlacementDiagnostic } from './PlacementDiagnostic';

/** Grade 3 uses the shared preview UI so all preview grades behave identically. */
export function Grade3Diagnostic({ preview }: { preview: boolean }) {
  return <PlacementDiagnostic grade={3} items={GRADE3_ITEMS} preview={preview} />;
}
