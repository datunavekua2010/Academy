import { useEffect, useState } from 'react';
import { Link } from '../../router';
import { LessonLibrary } from '../../lessons/LessonLibrary';
import { LessonScreen } from '../../lessons/LessonScreen';
import { parseLessonsRoute } from '../../lessons/routes';
import { UnitPage } from '../../lessons/UnitPage';
import { PageIntro } from './PageIntro';
import { useStudentSession } from '../session';
import { supabaseConfiguration } from '../../lib/supabase';
import { topicsForGrade } from '../../lessons/catalog';
import { gradeFromLabel, unitHref } from '../../lessons/routes';

type PathItem = {
  topicId: string;
  title: string;
  position: number;
  status: 'done' | 'current' | 'locked';
  prerequisite: string | null;
  lessons: number;
  completed: number;
};

type PathAccess = {
  hasGrade: boolean;
  hasPath: boolean;
  hasTest: boolean;
  allowed: boolean;
};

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

  const client = supabaseConfiguration.client;
  const [path, setPath] = useState<PathItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [access, setAccess] = useState<PathAccess | null>(null);
  const [accessLoading, setAccessLoading] = useState(false);

  useEffect(() => {
    if (preview || !client || typeof client.rpc !== 'function') return undefined;
    let cancelled = false;
    setAccessLoading(true);
    void (async () => {
      try {
        const { data, error } = await client.rpc('student_path_access');
        if (cancelled) return;
        if (!error && data) setAccess(data as PathAccess);
      } catch {
        if (!cancelled) setAccess(null);
      } finally {
        if (!cancelled) setAccessLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [preview, client]);

  useEffect(() => {
    if (preview || !client || typeof client.rpc !== 'function') return undefined;
    if (!access || !access.allowed) return undefined;
    let cancelled = false;
    setLoading(true);
    void (async () => {
      try {
        const { data, error } = await client.rpc('student_path_state');
        if (cancelled) return;
        if (!error && Array.isArray(data)) setPath(data as PathItem[]);
      } catch {
        if (!cancelled) setPath([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [preview, client, access]);

  const grade = gradeFromLabel(student?.grade);
  const catalogTopics = topicsForGrade(grade);

  // Preview/guest/local test account: keep the original library.
  if (preview || !client || typeof client.rpc !== 'function') {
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

  if (accessLoading || access === null) {
    return (
      <div className="student-page">
        <PageIntro
          eyebrow="ჩემი გაკვეთილები"
          title="გაკვეთილები და თემები"
          description="აქ ნახავ ინტერაქტიულ გაკვეთილებს და შენს მიმდინარე გაკვეთილებს. თითოეული თემა ეყრდნობა წინა ცოდნას, ამიტომ თანმიმდევრობა მნიშვნელოვანია."
        />
        <p>იტვირთება...</p>
      </div>
    );
  }

  if (!access.allowed) {
    const diagnosticHref = access.hasGrade ? `/student/diagnostic/grade-${grade}` : '/student/homework';
    return (
      <div className="student-page">
        <PageIntro
          eyebrow="ჩემი გაკვეთილები"
          title="გაკვეთილები და თემები"
          description="აქ ნახავ ინტერაქტიულ გაკვეთილებს და შენს მიმდინარე გაკვეთილებს. თითოეული თემა ეყრდნობა წინა ცოდნას, ამიტომ თანმიმდევრობა მნიშვნელოვანია."
        />
        <div className="student-path-gate-card">
          <h2 className="student-path-gate-title">ჯერ ტესტი უნდა ჩაწერო</h2>
          <p className="student-path-gate-body">
            სასწავლო გზა გაიხსნება მას შემდეგ, რაც საწყის ტესტს ჩაწერ და შენი გზა შეიქმნება.
          </p>
          <Link to={diagnosticHref} className="btn btn-primary student-path-gate-btn">
            ტესტის დაწყება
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
      <section className="student-path-card" aria-labelledby="path-title">
        <h2 id="path-title">შენი გზა</h2>
        {loading && <p>იტვირთება...</p>}
        {!loading && path.length === 0 && <p>გზა ჯერ არ არის ხელმისაწვდომი.</p>}
        <ol className="student-path-timeline">
          {path.map((item, index) => {
            const catalogTopic = catalogTopics[item.position];
            const isLast = index === path.length - 1;
            const solidLine = item.status !== 'locked';
            const dotClass =
              item.status === 'done'
                ? 'student-path-dot student-path-dot--done'
                : item.status === 'current'
                ? 'student-path-dot student-path-dot--current'
                : 'student-path-dot student-path-dot--locked';
            const statusLabel =
              item.status === 'done' ? 'დასრულებული' : item.status === 'current' ? 'მიმდინარე' : 'ჩაკეტილი';

            return (
              <li key={item.topicId} className={`student-path-row student-path-row--${item.status}`}>
                <div className="student-path-rail">
                  <span className={dotClass} aria-hidden="true">
                    {item.status === 'done' ? '✓' : item.status === 'locked' ? '🔒' : ''}
                  </span>
                  {!isLast && (
                    <span
                      className={`student-path-line ${solidLine ? 'student-path-line--solid' : 'student-path-line--dashed'}`}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="student-path-content">
                  <div className="student-path-header">
                    <span className="student-path-status">{statusLabel}</span>
                    <span className="student-path-title">{item.title}</span>
                  </div>
                  <span className="student-path-progress">
                    {item.completed} / {item.lessons} გაკვეთილი
                  </span>
                  {item.status === 'current' && (
                    <Link
                      to={catalogTopic && catalogTopic.units.length > 0 ? unitHref(catalogTopic.units[0].id) : '/student/lessons'}
                      className="btn btn-primary student-path-continue"
                    >
                      გაგრძელება
                    </Link>
                  )}
                  {item.status === 'current' && catalogTopic && catalogTopic.units.length > 0 && (
                    <ul className="lib-units" style={{ marginTop: 8 }}>
                      {catalogTopic.units.map((unit) => (
                        <li key={unit.id}>
                          <Link to={unitHref(unit.id)} className="lib-unit">
                            <span className="lib-unit-code">{unit.code}</span>
                            <span className="lib-unit-title">{unit.title}</span>
                            <span className="lib-unit-go" aria-hidden="true">→</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
