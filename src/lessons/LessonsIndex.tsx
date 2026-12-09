import { Link } from '../router';
import { lessonsForGrade } from './content';

const grades = [1, 2, 3, 4, 5, 6, 7, 8];

export function LessonsIndex() {
  return (
    <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>
      <h1>გაკვეთილები</h1>
      {grades.map((grade) => {
        const lessons = lessonsForGrade(grade);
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
      {grades.every((g) => lessonsForGrade(g).length === 0) && <p>გაკვეთილები ჯერ არ არის.</p>}
    </div>
  );
}