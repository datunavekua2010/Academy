import { getGrade } from '../practice/curriculum';
import { GRADE4_ITEMS, orderGrade4Topics } from './grade4-test';
import { PlacementDiagnostic } from './PlacementDiagnostic';

/** Same isolated, tab-local preview contract as Grades 1 to 3. */
export function Grade4Diagnostic({ preview }: { preview: boolean }) {
  return (
    <PlacementDiagnostic
      grade={4}
      items={GRADE4_ITEMS}
      order={(answers) => orderGrade4Topics(getGrade(4).topics, answers).map((topic) => topic.id)}
      preview={preview}
    />
  );
}
