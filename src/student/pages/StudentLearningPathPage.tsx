import { usePractice } from '../../practice/PracticeProvider';
import { LearningPath } from '../../learning-path/LearningPath';
import { AdaptivePath } from '../../adaptive/AdaptivePath';
import { useStudentSession } from '../session';

export function StudentLearningPathPage() {
  const { student, mode } = useStudentSession();
  const { grade } = usePractice();
  if (!student) return null;
  return <LearningPath key={`${mode}:${student.id}`} grade={grade} studentId={student.id} preview={mode === 'test'} adaptive={<AdaptivePath />} />;
}
