import { getGrade } from '../practice/curriculum';
import { GRADE3_ITEMS, orderGrade3Topics } from './grade3-test';
import { PlacementDiagnostic } from './PlacementDiagnostic';

/** Same isolated, tab-local preview contract as Grades 1 and 2. */
export function Grade3Diagnostic({ preview }: { preview: boolean }) {
  return (
    <PlacementDiagnostic
      grade={3}
      items={GRADE3_ITEMS}
      order={(answers) => orderGrade3Topics(getGrade(3).topics, answers).map((topic) => topic.id)}
      preview={preview}
    />
  );
}
