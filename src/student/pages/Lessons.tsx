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

  useEffect(() => {
    if (preview || !client || typeof client.rpc !== 'function') return undefined;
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
  }, [preview, client]);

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

  return (
    <div className="student-page">
      <PageIntro
        eyebrow="ჩემი გაკვეთილები"
        title="გაკვეთილები და თემები"
        description="აქ ნახავ ინტერაქტიულ გაკვეთილებს და შენს მიმდინარე გაკვეთილებს. თითოეული თემა ეყრდნობა წინა ცოდნას, ამიტომ თანმიმდევრობა მნიშვნელოვანია."
      />
      <section className="student-page" aria-labelledby="path-title">
        <h2 id="path-title">შენი გზა</h2>
        {loading && <p>იტვირთება...</p>}
        {!loading && path.length === 0 && <p>გზა ჯერ არ არის ხელმისაწვდომი.</p>}
        <ol className="path-list" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {path.map((item) => {
            const catalogTopic = catalogTopics[item.position];
            const prevTitle = item.prerequisite ? path.find((p) => p.topicId === item.prerequisite)?.title ?? null : null;
            const buttonStyle = {
              minHeight: 56,
              border: '1px solid var(--line, #cfd3da)',
              boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
              width: '100%',
              textAlign: 'left' as const,
              padding: '10px 14px',
              borderRadius: 10,
              background: item.status === 'locked' ? '#f2f2f2' : item.status === 'current' ? '#eef4ff' : '#f6fff6',
              color: item.status === 'locked' ? '#888' : '#111',
            };
            const statusLabel =
              item.status === 'done' ? 'დასრულებული' : item.status === 'current' ? 'მიმდინარე' : 'ჩაკეტილი';

            const header = (
              <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span style={{ fontWeight: 700 }}>{statusLabel}</span>
                <span>{item.title}</span>
                {item.status === 'current' && <span style={{ fontSize: 13, opacity: 0.8 }}>გააგრძელე</span>}
                {item.status === 'locked' && prevTitle && <span style={{ fontSize: 13, opacity: 0.8 }}>ჯერ გაიარე: {prevTitle}</span>}
              </span>
            );

            return (
              <li key={item.topicId} style={{ marginBottom: 12 }}>
                {item.status === 'locked' ? (
                  <div className="path-topic-btn" style={buttonStyle} aria-disabled="true">
                    {header}
                  </div>
                ) : catalogTopic && catalogTopic.units.length > 0 ? (
                  <Link to={unitHref(catalogTopic.units[0].id)} className="path-topic-btn" style={buttonStyle}>
                    {header}
                  </Link>
                ) : (
                  <div className="path-topic-btn" style={buttonStyle}>{header}</div>
                )}
                {item.status === 'current' && catalogTopic && (
                  <ul className="lib-units" style={{ marginTop: 8 }}>
                    {catalogTopic.units.map((unit) => {
                      return (
                        <li key={unit.id}>
                          <Link to={unitHref(unit.id)} className="lib-unit">
                            <span className="lib-unit-code">{unit.code}</span>
                            <span className="lib-unit-title">{unit.title}</span>
                            <span className="lib-unit-go" aria-hidden="true">→</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
