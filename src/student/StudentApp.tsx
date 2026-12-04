import { Dashboard } from './Dashboard';
import { Lessons } from './pages/Lessons';
import { GradeSelection } from './pages/GradeSelection';
import { StudentCore } from './StudentCore';
export { RequireStudent } from './StudentCore';

/** Eager composition for existing direct consumers. The routed entry loads pages on demand. */
export function StudentApp({ previewOnly = false }: { previewOnly?: boolean }) {
  return <StudentCore previewOnly={previewOnly} Dashboard={Dashboard} Lessons={Lessons} GradeSelection={GradeSelection} />;
}
