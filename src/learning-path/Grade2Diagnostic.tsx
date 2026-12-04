import { getGrade } from '../practice/curriculum';
import { GRADE2_ITEMS, orderGrade2Topics } from './grade2-test';
import { PlacementDiagnostic } from './PlacementDiagnostic';

/** Same isolated, tab-local preview contract as Grade 1. */
export function Grade2Diagnostic({ preview }: { preview: boolean }) {
  return (
    <PlacementDiagnostic
      grade={2}
      items={GRADE2_ITEMS}
      order={(answers) => orderGrade2Topics(getGrade(2).topics, answers).map((topic) => topic.id)}
      preview={preview}
    />
  );
}
