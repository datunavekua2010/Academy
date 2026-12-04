/** Encouragement only: no answer or hint is supplied. */
export function Encouragement({ correct }: { correct: boolean }) {
  return (
    <div className="answer-encouragement">
      <span className="encouragement-spark" aria-hidden="true">✦</span>
      <p>{correct ? 'ყოჩაღ! ძალიან კარგად გამოგივიდა!' : 'არაუშავს, შეცდომებიც სწავლის ნაწილია. განაგრძე, შენ შეძლებ!'}</p>
    </div>
  );
}
