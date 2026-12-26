import { useEffect, useMemo, useState } from 'react';
import { navigate } from '../router';
import { useStudentSession } from '../student/session';
import { GRADES, type FlatLesson } from './catalog/catalogData';
import { Catalog } from './catalog/Catalog';
import { LessonSheet } from './catalog/LessonSheet';
import { getLessonProgress, setLessonCompleted, useLessonProgress } from './progress';
import { gradeFromLabel, gradeLibraryHref, lessonHref } from './routes';
import type { GradeNumber } from './types';

/**
 * Lesson library ("ჩემი გაკვეთილები"): the edtech lesson-catalog redesign,
 * copied exactly from the prototype (src/lessons/catalog/*) and wired to
 * the real catalog and progress store. Selecting a lesson opens its sheet;
 * the sheet's button launches the lesson player.
 */
export function LessonLibrary({ selectedGrade }: { selectedGrade?: GradeNumber }) {
  const { student } = useStudentSession();
  const [grade, setGrade] = useState<GradeNumber>(() => selectedGrade ?? gradeFromLabel(student?.grade));
  useEffect(() => {
    setGrade(selectedGrade ?? gradeFromLabel(student?.grade));
  }, [selectedGrade, student?.grade]);
  const progress = useLessonProgress(false);
  const [active, setActive] = useState<FlatLesson | null>(null);

  const done = useMemo(() => {
    const out = new Set<string>();
    for (const g of GRADES) {
      for (const topic of g.topics) {
        for (const block of topic.blocks) {
          for (const lesson of block.lessons) {
            if (!lesson.planned && getLessonProgress(progress, lesson.id)?.status === 'completed') {
              out.add(lesson.id);
            }
          }
        }
      }
    }
    return out;
  }, [progress]);

  const toggle = (id: string) => setLessonCompleted(id, !done.has(id));

  return (
    <div className="cr-root min-h-dvh bg-paper text-ink">
      <Catalog
        gradeNum={grade}
        onGrade={(g) => {
          setGrade(g);
          navigate(gradeLibraryHref(g));
        }}
        done={done}
        onToggle={toggle}
        onOpen={setActive}
        onBack={() => navigate('/student')}
      />
      {active && (
        <LessonSheet
          item={active}
          done={done.has(active.lesson.id)}
          started={getLessonProgress(progress, active.lesson.id)?.status === 'started'}
          onToggle={() => toggle(active.lesson.id)}
          onClose={() => setActive(null)}
          onStart={() => navigate(lessonHref(active.lesson.id))}
        />
      )}
    </div>
  );
}
