import '../index.css';
import { lazy } from 'react';
import { StudentCore } from './StudentCore';

// The lesson library and dashboard are not needed to open a practice exercise.
const Dashboard = lazy(() => import('./Dashboard').then(module => ({default: module.Dashboard})));
const Lessons = lazy(() => import('./pages/Lessons').then(module => ({default: module.Lessons})));
const GradeSelection = lazy(() => import('./pages/GradeSelection').then(module => ({default: module.GradeSelection})));
import { isLocalPreviewPath, useRawHashRoute } from '../router';

/** Load the student area without downloading the teacher, parent and admin apps. */
export default function StudentEntry() {
  const preview = isLocalPreviewPath(useRawHashRoute());
  return <StudentCore key={preview ? 'student-preview' : 'student-account'} previewOnly={preview} Dashboard={Dashboard} Lessons={Lessons} GradeSelection={GradeSelection} />;
}
