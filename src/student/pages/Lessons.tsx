import { Link } from '../../router';
import { LessonLibrary } from '../../lessons/LessonLibrary';
import { LessonScreen } from '../../lessons/LessonScreen';
import { parseLessonsRoute } from '../../lessons/routes';
import { UnitPage } from '../../lessons/UnitPage';
import { PageIntro } from './PageIntro';
import { useStudentSession } from '../session';

/**
 * "My lessons": the lesson library (Axiom Learn).
 * Sub-routes: `#/student/lessons/<unit>` and `#/student/lessons/<lesson>`.
 */
export function Lessons({ sub = '' }: { sub?: string }) {
  const { student } = useStudentSession();
  const preview = !student;
  const route = parseLessonsRoute(sub);
  if (route.page === 'lesson') return <LessonScreen lessonId={route.lessonId} preview={preview} />;
  if (route.page === 'unit') return <UnitPage unitId={route.unitId} preview={preview} />;
  if (route.page === 'unknown') {
    return (
      <div className="student-page">
        <div className="notfound-card">
          <h1>ეს გვერდი არ არსებობს.</h1>
          <Link to="/student/lessons" className="btn btn-primary" style={{ marginTop: 14 }}>
            ჩემი გაკვეთილები
          </Link>
        </div>
      </div>
    );
  }
  return (
    <div className="student-page">
      <PageIntro
        eyebrow="ჩემი გაკვეთილები"
        title="გაკვეთილები და თემები"
        description="აქ ნახავ ინტერაქტიულ გაკვეთილებს და შენს მიმდინარე გაკვეთილებს. თითოეული თემა ეყრდნობა წინა ცოდნას, ამიტომ თანმიმდევრობა მნიშვნელოვანია."
      />
      {preview && <p className="guest-preview-note">სტუმრის რეჟიმი: დაათვალიერე გაკვეთილები. პასუხებისთვის საჭიროა აკადემიის ანგარიში.</p>}
      <LessonLibrary selectedGrade={route.grade} />
    </div>
  );
}

