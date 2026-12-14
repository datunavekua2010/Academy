import { LandingPage } from './landing/LandingPage';

/**
 * The public marketing route (`/`, outside `/student`, `/teacher`, `/parent`,
 * `/admin` and `/account`) renders the landing page only.
 */
export default function App() {
  return <LandingPage />;
}
