import { GRADE1_ITEMS } from './grade1-test';
import { PlacementDiagnostic } from './PlacementDiagnostic';

/** Grade 1 uses the shared preview UI so all preview grades behave identically. */
export function Grade1Diagnostic({ preview }: { preview: boolean }) {
  return <PlacementDiagnostic grade={1} items={GRADE1_ITEMS} preview={preview} />;
}
