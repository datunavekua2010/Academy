import { Link } from '../../router';
import { LessonLibrary } from '../../lessons/LessonLibrary';
import { LessonScreen } from '../../lessons/LessonScreen';
import { parseLessonsRoute } from '../../lessons/routes';
import { UnitPage } from '../../lessons/UnitPage';
import { PageIntro } from './PageIntro';
import { useStudentSession } from '../session';

/** "My lessons": the interactive lesson library. Sub-routes: `#/student/lessons/<unit>` and `#/student/lessons/<lesson>`. */
export function Lessons({ sub = '' }: { sub?: string }) {
  const { student } = useStudentSession();
  const guest = !student;
  const route = parseLessonsRoute(sub);
  if (route.page === 'lesson') return <LessonScreen lessonId={route.lessonId} preview={false} guest={guest} />;
  if (route.page === 'unit') return <UnitPage unitId={route.unitId} preview={false} />;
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
    <div className="student-page lessons-page">
      <PageIntro
        eyebrow="ჩემი გაკვეთილები"
        title="გაკვეთილები და თემები"
        description="აქ ნახავ ინტერაქტიულ გაკვეთილებს თემების მიხედვით. თითოეული თემა ეყრდნობა წინა ცოდნას, ამიტომ თანმიმდევრობა მნიშვნელოვანია."
      />
      {guest && <p className="guest-preview-note">სტუმრად ხარ: გაკვეთილების გახსნა და სავარჯიშოების გაკეთება შეგიძლია — პროგრესი ანგარიშზე არ შეინახება.</p>}
      <LessonLibrary selectedGrade={route.grade} />
    </div>
  );
}
