import { Link } from '../router';
import { googleAuthClient } from '../lib/googleAuth';
import { LoginLayout, RoleChoices } from './LoginPreview';
import './passwordRecovery.css';

export { GoogleAuthButton } from './GoogleAuthButton';

export function GoogleCallback({ result }: { result: 'ok' | 'error' }) {
  if (result === 'ok') {
    const enrollmentClient = googleAuthClient;
    return <LoginLayout>
      <p role="status" className="role-choice-intro">Google ანგარიში დადასტურდა. აირჩიეთ თქვენი სივრცე: მოსწავლე ან მშობელი.</p>
      <RoleChoices includeTeacher={false} enrollmentClient={enrollmentClient} />
      <div className="login-session-actions"><p>{enrollmentClient ? 'აირჩიეთ მოსწავლის ან მშობლის სივრცე. მოსწავლესთან დაკავშირებას ცალკე დადასტურება სჭირდება.' : 'აკადემიის როლი და კავშირები ცალკე დადასტურებას საჭიროებს.'}</p><Link to="/account/status">ანგარიშის ნომერი / ანგარიშიდან გასვლა</Link></div>
    </LoginLayout>;
  }
  return <main className="recovery-page"><section className="recovery-card"><h1>Google-ით შესვლა</h1>
    <p role="alert">Google-ით შესვლა ვერ დადასტურდა. სცადეთ ხელახლა იმავე ბრაუზერში ან შედით ელფოსტითა და პაროლით.</p>
    <p><Link to="/account/login">ანგარიშში შესვლა</Link> · <Link to="/">მთავარ გვერდზე დაბრუნება</Link> · <Link to="/account/status">ანგარიშის ნომერი / ანგარიშიდან გასვლა</Link></p>
  </section></main>;
}
