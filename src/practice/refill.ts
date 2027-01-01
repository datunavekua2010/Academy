import { shownKey } from './identity';
import type { SessionState } from './session';

/** Avoid queued and answered IDs AND displayed content when requesting a refill. */
export function refillAvoid(state: SessionState): Set<string> {
  const avoid = new Set(Object.keys(state.questions));
  for (const question of Object.values(state.questions)) avoid.add(shownKey(question));
  for (const id of state.skippedIds ?? []) avoid.add(id);
  for (const shown of state.skippedShown ?? []) avoid.add(shown);
  for (const answer of state.answers) {
    if (!answer.prompt) { avoid.add(answer.questionId); continue; }
    avoid.add(shownKey({ prompt: answer.prompt, visual: answer.visual, orderItems: answer.orderItems }));
    const question = state.questions[answer.questionId];
    avoid.add(answer.shown ?? (question ? shownKey(question) : shownKey({ prompt: answer.prompt, visual: answer.visual, orderItems: answer.orderItems })));
  }
  return avoid;
}
