import { Link } from '../router';
import { grade3FractionsLesson as g3frac } from './content/grade3';

const grades = [1, 2, 3, 4, 5, 6, 7, 8];

export function LessonsIndex() {
  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <h1>გაკვეთილები</h1>
      {grades.map((grade) => {
        const lessons = grade === g3frac.grade ? [g3frac] : [];
        if (lessons.length === 0) return null;
        return (
          <section key={grade} style={{ marginTop: 24 }}>
            <h2>{grade} კლასი</h2>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {lessons.map((lesson) => (
                <li key={lesson.id} style={{ marginBottom: 8 }}>
                  <Link to={`/lesson/${lesson.id}`} style={{ color: '#1F2A44', textDecoration: 'underline' }}>
                    {lesson.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {grades.every((g) => (g === g3frac.grade ? 1 : 0) === 0) && <p>გაკვეთილები ჯერ არ არის.</p>}
    </div>
  );
}