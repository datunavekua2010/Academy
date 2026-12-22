import { GRADE2_ITEMS } from './grade2-test';
import { PlacementDiagnostic } from './PlacementDiagnostic';

/** Grade 2 uses the shared preview UI so all preview grades behave identically. */
export function Grade2Diagnostic({ preview }: { preview: boolean }) {
  return <PlacementDiagnostic grade={2} items={GRADE2_ITEMS} preview={preview} />;
}
