import { Link } from '../router';
import { grade3FractionsLesson as g3frac } from './content/grade3';
import { SectionPlayer } from './SectionPlayer';
import { HomeworkPlayer } from './HomeworkPlayer';
import { useState } from 'react';

export function NewLessonScreen({ id }: { id: string }) {
  const lesson = id === g3frac.id ? g3frac : undefined;
  const [showHomework, setShowHomework] = useState(false);
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null);

  if (!lesson) {
    return (
      <div style={{ padding: 24, maxWidth: 640, margin: '0 auto', textAlign: 'center' }}>
        <h1>ეს გაკვეთილი ვერ მოიძებნა</h1>
        <Link to="/" style={{ display: 'inline-block', marginTop: 16 }}>უკან დაბრუნება</Link>
      </div>
    );
  }

  if (showHomework) {
    if (result) {
      return (
        <div style={{ padding: 24, maxWidth: 640, margin: '0 auto', textAlign: 'center' }}>
          <h2>შესრულებულია</h2>
          <p>{result.correct}/{result.total}</p>
          <Link to="/" style={{ display: 'inline-block', marginTop: 16 }}>უკან დაბრუნება</Link>
        </div>
      );
    }
    return (
      <HomeworkPlayer
        homework={lesson.homework}
        onComplete={(r) => setResult(r)}
      />
    );
  }

  return (
    <SectionPlayer
      lesson={lesson}
      onComplete={() => {
        if (lesson.homework.items.length > 0) setShowHomework(true);
      }}
    />
  );
}