import { getGrade } from '../practice/curriculum';
import { GRADE1_ITEMS, orderGrade1Topics } from './grade1-test';
import { PlacementDiagnostic } from './PlacementDiagnostic';

/** Grade 1 uses the shared preview UI so both grades behave identically. */
export function Grade1Diagnostic({ preview }: { preview: boolean }) {
  return (
    <PlacementDiagnostic
      grade={1}
      items={GRADE1_ITEMS}
      order={(answers) => orderGrade1Topics(getGrade(1).topics, answers).map((topic) => topic.id)}
      preview={preview}
    />
  );
}
