import { lazy, Suspense, useEffect } from 'react';
import { NewLessonScreen } from './lessons/NewLessonScreen';
import { LessonsIndex } from './lessons/LessonsIndex';
import { isLocalPreviewPath, isStudentPath, useRawHashRoute } from './router';
import { PreviewChoice } from './preview/PreviewChoice';
import './preview/base.css';
import { LoadingScreen } from './components/LoadingScreen';

const Shell = lazy(() => import('./Shell').then(module => ({ default: module.Shell })));
const Landing = lazy(() => import('./LandingEntry'));
const StudentEntry = lazy(() => import('./student/StudentEntry'));
const PolicyPage = lazy(() => import('./legal/PolicyPage'));

/** Keep the public preview and marketing page independent of the heavier app. */
export function Entry() {
  const path = useRawHashRoute();
  const lessonMatch = /^\/lesson\/(.+)$/.exec(path);
  if (lessonMatch) return <NewLessonScreen id={decodeURIComponent(lessonMatch[1])} />;
  if (path === '/lessons') return <LessonsIndex />;
  const policy = path === '/policies' || path.startsWith('/policies/');
  const preview = path === '/spaces';
  const student = isStudentPath(path) || /^\/preview\/student(\/|$)/.test(path);
  const app = isLocalPreviewPath(path) || student || /^\/(teacher|parent|admin|account)(\/|$)/.test(path);
  useEffect(() => {
    if (!app && !policy) document.title = 'Axiom Academy — მათემატიკა და ლოგიკა';
  }, [app, policy]);
  if (preview) return <PreviewChoice />;
  return <Suspense fallback={<LoadingScreen />}>
    {policy ? <PolicyPage path={path} /> : student ? <StudentEntry /> : app ? <Shell /> : <Landing />}
  </Suspense>;
}
