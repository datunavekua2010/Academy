import { lazy, Suspense, useEffect, useState } from 'react';
import { isLocalPreviewPath, isStudentPath, navigate, useRawHashRoute } from './router';
import { clearLandingRequest, shouldOpenStudentDashboard } from './lib/landingSession';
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
  const policy = path === '/policies' || path.startsWith('/policies/');
  const preview = path === '/spaces';
  const student = isStudentPath(path) || /^\/preview\/student(\/|$)/.test(path);
  const app = isLocalPreviewPath(path) || student || /^\/(teacher|parent|admin|account)(\/|$)/.test(path);
  const landingPath = !preview && !policy && !app;
  const loginPath = path === '/account/login';
  const checkKey = landingPath ? 'landing' : loginPath ? 'login' : null;
  const [checkedFor, setCheckedFor] = useState<string | null>(null);
  useEffect(() => {
    // Placeholder landing pages (see PLACEHOLDER_PAGES in App.tsx) set their own title.
    if (!app && !policy && path !== '/mastery-assessments' && path !== '/try-it-out') document.title = 'Axiom Academy — მათემატიკა და ლოგიკა';
  }, [app, policy, path]);
  useEffect(() => {
    if (app) clearLandingRequest();
  }, [app]);
  // A signed-in student who opens the site again goes straight to the dashboard.
  useEffect(() => {
    if (!checkKey) { setCheckedFor(null); return; }
    let active = true;
    void shouldOpenStudentDashboard(checkKey === 'landing').then(dashboard => {
      if (!active) return;
      if (dashboard) navigate('/student');
      else setCheckedFor(checkKey);
    });
    return () => { active = false; };
  }, [checkKey]);
  if (preview) return <PreviewChoice />;
  const pending = checkKey !== null && checkedFor !== checkKey;
  return <Suspense fallback={<LoadingScreen />}>
    {pending ? <LoadingScreen /> : policy ? <PolicyPage path={path} /> : student ? <StudentEntry /> : app ? <Shell /> : <Landing />}
  </Suspense>;
}
