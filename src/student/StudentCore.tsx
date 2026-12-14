import { Suspense, useEffect, useLayoutEffect, useState, type ComponentType, type ReactNode } from 'react';
import { PracticeProvider, usePractice } from '../practice/PracticeProvider';
import type { GradeId } from '../practice/types';
import { Link, navigate, useHashRoute } from '../router';
import { Homework } from './pages/Homework';
import { parseStudentGrade } from './parseStudentGrade';
import { Practice } from './pages/Practice';
import { Profile } from './pages/Profile';
import { Progress } from './pages/Progress';
import { Achievements } from './pages/Achievements';
import { Streaks } from './pages/Streaks';
import { StudentLayout } from './StudentLayout';
import { StudentSignIn } from './StudentSignIn';
import { StudentSessionProvider, useStudentSession } from './session';
import { supabaseConfiguration } from '../lib/supabase';
import { LoadingScreen } from '../components/LoadingScreen';
import { Grade1Diagnostic } from '../learning-path/Grade1Diagnostic';
import { Grade2Diagnostic } from '../learning-path/Grade2Diagnostic';
import { Grade3Diagnostic } from '../learning-path/Grade3Diagnostic';
import { Grade4Diagnostic } from '../learning-path/Grade4Diagnostic';

type StudentPages = { Dashboard: ComponentType; Lessons: ComponentType<{sub?: string}>; GradeSelection: ComponentType };

const TITLES: Record<string, string> = {
  '': 'მოსწავლის დაფა',
  lessons: 'ჩემი გაკვეთილები',
  homework: 'საშინაო დავალება',
  practice: 'ვარჯიში',
  progress: 'ჩემი პროგრესი',
  achievements: 'მიღწევები',
  streaks: 'სწავლის სერია',
  profile: 'ჩემი პროფილი',
  diagnostic: 'საწყისი შეფასება',
};

/** Public material has an isolated, non-persistent guest preview. */
export function RequireStudent({ children, publicPreview }: { children: ReactNode; publicPreview: boolean }) {
  const { student, mode, status, signedIn, practiceMemory, practiceRevision, retryStudentAccess } = useStudentSession();
  const client = supabaseConfiguration.client;
  const [learningGrade, setLearningGrade] = useState<{ owner: string; grade: GradeId } | null>(null);
  const [savingGrade, setSavingGrade] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);
  const [gradeLocked, setGradeLocked] = useState(false);
  if (!student) {
    if (publicPreview && status === 'ready' && !signedIn && mode !== 'invalid') {
      return <PracticeProvider key="guest" studentId="" mode="guest" initialGrade={1}>{children}</PracticeProvider>;
    }
    return <StudentSignIn />;
  }
  const initialGrade = parseStudentGrade(student.grade) ?? (learningGrade?.owner === student.id ? learningGrade.grade : null);

  const persistGrade = async (grade: GradeId) => {
    setSavingGrade(true);
    setGradeError(null);
    setGradeLocked(false);
    try {
      if (client && mode === 'connected') {
        const { error } = await client.rpc('set_own_grade', { p_grade: grade });
        if (error) {
          const message = String((error as { message?: unknown })?.message ?? error);
          if (message.toLowerCase().includes('locked')) {
            setGradeLocked(true);
            setGradeError('კლასი უკვე შენახულია და ვერ შეიცვლება');
          } else {
            setGradeError('კლასის შენახვა ვერ მოხერხდა. სცადე ხელახლა.');
          }
          return;
        }
        retryStudentAccess();
      } else {
        setLearningGrade({ owner: student.id, grade });
      }
    } catch {
      setGradeError('კლასის შენახვა ვერ მოხერხდა. სცადე ხელახლა.');
    } finally {
      setSavingGrade(false);
    }
  };

  if (!initialGrade) {
    return (
      <section className="student-page">
        <h1>აირჩიე შენი კლასი</h1>
        <p>ეს არის შენი სასწავლო გზის საწყისი წერტილი. კლასი შეინახება და განსაზღვრავს რომელი გაკვეთილები გექნება.</p>
        <p>კლასის შეცვლა შესაძლებელია მანამ, სანამ სწავლას დაიწყებ.</p>
        {gradeError && <p role="alert">{gradeError}</p>}
        <div>
          {([1, 2, 3, 4, 5, 6, 7, 8, 9] as GradeId[]).map((grade) => (
            <button type="button" className="btn btn-ghost" key={grade} disabled={savingGrade || gradeLocked} onClick={() => void persistGrade(grade)}>
              {grade} კლასი
            </button>
          ))}
        </div>
        <Link to="/">მთავარ გვერდზე დაბრუნება</Link>
      </section>
    );
  }
  return <PracticeProvider key={`${mode}:${student.id}`} studentId={student.id} practiceMemory={practiceMemory} practiceRevision={practiceRevision} mode={mode === 'connected' ? 'connected' : 'demo'} initialGrade={initialGrade}>{children}</PracticeProvider>;
}

function NotFound() {
  return (
    <div className="student-page">
      <div className="notfound-card">
        <span className="eyebrow">
          <span className="eyebrow-dot" /> გვერდი ვერ მოიძებნა
        </span>
        <h1>უჰ, ეს გვერდი არ არსებობს.</h1>
        <p>დაბრუნდი დაფაზე და აირჩიე სექცია.</p>
        <Link to="/student" className="btn btn-primary" style={{ marginTop: 14 }}>
          დაფაზე დაბრუნება
        </Link>
      </div>
    </div>
  );
}

/** The URL is the source of truth for a homework grade, including on reload/back. */
function GradeHomework({ grade }: { grade: GradeId }) {
  const { grade: currentGrade, setGrade, preview } = usePractice();
  useLayoutEffect(() => { setGrade(grade); }, [grade, setGrade]);
  if (currentGrade !== grade) return null;
  return preview || grade >= 8 ? <Practice onGradeChange={() => navigate('/student/practice')} /> : <Homework />;
}

function PlacementDiagnosticPage({ grade }: { grade: 1 | 2 | 3 | 4 }) {
  const { mode } = useStudentSession();
  return <div className="student-page">{grade === 1 ? <Grade1Diagnostic preview={mode === 'test'} /> : grade === 2 ? <Grade2Diagnostic preview={mode === 'test'} /> : grade === 3 ? <Grade3Diagnostic preview={mode === 'test'} /> : <Grade4Diagnostic preview={mode === 'test'} />}</div>;
}

function StudentRoutes({ Dashboard, Lessons, GradeSelection }: StudentPages) {
  const path = useHashRoute();
  const segment = path.replace(/^\/student\/?/, '').replace(/\/+$/, '');
  // Pages can own sub-routes (`lessons/<unit>`), so match on the first part.
  const [head, ...restParts] = segment.split('/');
  const rest = restParts.join('/');

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.title = `${(head === 'lessons' || head === 'homework' || !rest ? TITLES[head] : undefined) ?? 'გვერდი ვერ მოიძებნა'} — Axiom Academy`;
    // Move screen-reader / keyboard focus to the new page content.
    document.getElementById('student-main')?.focus({ preventScroll: true });
  }, [path, head, rest]);

  let page: ReactNode;
  switch (head) {
    case '':
      page = <Dashboard />;
      break;
    case 'lessons':
      page = <Lessons sub={rest} />;
      break;
    case 'homework': {
      const match = rest.match(/^grade\/([1-9])$/);
      page = !rest ? <GradeSelection /> : match ? <GradeHomework grade={Number(match[1]) as GradeId} /> : <NotFound />;
      break;
    }
    case 'diagnostic':
      page = rest === 'grade-1' ? <PlacementDiagnosticPage grade={1} /> : rest === 'grade-2' ? <PlacementDiagnosticPage grade={2} /> : rest === 'grade-3' ? <PlacementDiagnosticPage grade={3} /> : rest === 'grade-4' ? <PlacementDiagnosticPage grade={4} /> : <NotFound />;
      break;
    case 'practice':
      page = <Practice />;
      break;
    case 'progress':
      page = <Progress />;
      break;
    case 'achievements':
      page = <Achievements />;
      break;
    case 'streaks':
      page = <Streaks />;
      break;
    case 'profile':
      page = <Profile />;
      break;
    default:
      page = <NotFound />;
  }
  if (head !== 'lessons' && head !== 'homework' && head !== 'diagnostic' && rest) page = <NotFound />;

  return (
    <StudentLayout activeSection={head}>
      <RequireStudent publicPreview={head === 'practice' || head === 'lessons' || head === 'homework' || head === 'diagnostic'}><Suspense fallback={<LoadingScreen compact />}>{page}</Suspense></RequireStudent>
    </StudentLayout>
  );
}

export function StudentCore({ previewOnly = false, Dashboard, Lessons, GradeSelection }: { previewOnly?: boolean } & StudentPages) {
  return (
    <StudentSessionProvider previewOnly={previewOnly}>
      <StudentRoutes Dashboard={Dashboard} Lessons={Lessons} GradeSelection={GradeSelection} />
    </StudentSessionProvider>
  );
}
