/**
 * Legacy choice questions sometimes say „ჩაწერე“ (write) or „დაალაგე“ (order)
 * while they show four options. Align the wording with the real answer type
 * instead of hiding a useful authored question.
 */
export function normalizeChoiceWording(prompt: string): string {
  let text = prompt;
  if (/ჩაწერე|შეიყვანე|დაწერე პასუხი/.test(text) && !/აირჩიე/.test(text)) {
    text = text
      .replace(/დაწერე პასუხი/g, 'აირჩიე პასუხი')
      .replace(/ჩაწერე/g, 'აირჩიე')
      .replace(/შეიყვანე/g, 'აირჩიე');
  }
  if (/დაალაგე/.test(text) && !/რომელია|რომელი ვარიანტი|აირჩიე/.test(text)) {
    text = text.replace(/(^|\s)დაალაგე/g, '$1აირჩიე სწორი რიგი');
  }
  return text;
}
