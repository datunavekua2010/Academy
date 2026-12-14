-- Trusted, private multiple-choice diagnostic ingestion.
-- Grade 2 diagnostic test: g2-hard-1, 29 questions.
begin;

do $$
begin
  if exists (select 1 from academy_private.diagnostic_tests where id = 'g2-hard-1') then
    raise exception 'diagnostic test g2-hard-1 already exists';
  end if;
end $$;

insert into academy_private.diagnostic_tests (id, grade, title, status, min_questions)
values ('g2-hard-1', 2, 'მე-2 კლასი — საწყისი შეფასება', 'draft', 1);

insert into academy_private.diagnostic_skills (test_id, topic_id, skill_id) values
  ('g2-hard-1', 'g2-ricxvebi100', 'count-on'),
  ('g2-hard-1', 'g2-ricxvebi100', 'place-value'),
  ('g2-hard-1', 'g2-shedareba-dalageba', 'ordering'),
  ('g2-hard-1', 'g2-datvla-mimdevroba', 'skip-counting'),
  ('g2-hard-1', 'g2-damrgvaleba', 'rounding'),
  ('g2-hard-1', 'g2-ertnishna-moqmedebebi', 'addition-to-20'),
  ('g2-hard-1', 'g2-ornishna-sekreba', 'two-digit-addition'),
  ('g2-hard-1', 'g2-ornishna-gamokleba', 'tens-subtraction'),
  ('g2-hard-1', 'g2-ertnishna-moqmedebebi', 'missing-addend'),
  ('g2-hard-1', 'g2-ertnishna-moqmedebebi', 'inverse'),
  ('g2-hard-1', 'g2-mravalnabijiani-amocanebi', 'addition-context'),
  ('g2-hard-1', 'g2-mravalnabijiani-amocanebi', 'subtraction-context'),
  ('g2-hard-1', 'g2-mravalnabijiani-amocanebi', 'part-whole'),
  ('g2-hard-1', 'g2-mravalnabijiani-amocanebi', 'comparison'),
  ('g2-hard-1', 'g2-mravalnabijiani-amocanebi', 'multi-step'),
  ('g2-hard-1', 'g2-kanonzomiereba-logika', 'patterns'),
  ('g2-hard-1', 'g2-gazomva-geometria', 'shapes'),
  ('g2-hard-1', 'g2-gazomva-geometria', 'length'),
  ('g2-hard-1', 'g2-dro', 'time'),
  ('g2-hard-1', 'g2-wiladebi', 'fractions'),
  ('g2-hard-1', 'g2-raodenobis-modelebi', 'part-whole'),
  ('g2-hard-1', 'g2-kanonzomiereba-logika', 'pattern-rule'),
  ('g2-hard-1', 'g2-mravalnabijiani-amocanebi', 'multi-step-q23'),
  ('g2-hard-1', 'g2-ertnishna-moqmedebebi', 'missing-addend-q24'),
  ('g2-hard-1', 'g2-raodenobis-modelebi', 'equal-groups'),
  ('g2-hard-1', 'g2-monacemebi-albatoba', 'data-reading'),
  ('g2-hard-1', 'g2-fuli', 'money-add'),
  ('g2-hard-1', 'g2-monacemebi-albatoba', 'data-count'),
  ('g2-hard-1', 'g2-wiladebi', 'fraction-reduction');

insert into academy_private.diagnostic_questions (test_id, id, topic_id, skill_id, position, prompt, options, answer, points) values
  ('g2-hard-1', 'q01', 'g2-ricxvebi100', 'count-on', 1, 'რომელი რიცხვი მოდის 39-ის შემდეგ?', '["49","38","30","40"]'::jsonb, '40', 1.00),
  ('g2-hard-1', 'q02', 'g2-ricxvebi100', 'place-value', 2, 'რომელ რიცხვს აქვს 5 ათეული და 8 ერთეული?', '["85","503","58","508"]'::jsonb, '58', 1.00),
  ('g2-hard-1', 'q03', 'g2-shedareba-dalageba', 'ordering', 3, 'რომელი რიგია დალაგებული უმცირესიდან უდიდესამდე?', '["24, 42, 39, 51","24, 39, 42, 51","42, 24, 39, 51","51, 42, 39, 24"]'::jsonb, '24, 39, 42, 51', 1.00),
  ('g2-hard-1', 'q04', 'g2-datvla-mimdevroba', 'skip-counting', 4, 'რომელი რიცხვი აკლია? 14, 18, 22, ___, 30', '["26","25","28","24"]'::jsonb, '26', 1.00),
  ('g2-hard-1', 'q05', 'g2-damrgvaleba', 'rounding', 5, 'რომელი რიცხვია 50-თან ყველაზე ახლოს?', '["38","57","63","46"]'::jsonb, '46', 1.00),
  ('g2-hard-1', 'q06', 'g2-ertnishna-moqmedebebi', 'addition-to-20', 6, 'გამოთვალე: 7 + 6 = ?', '["12","13","11","14"]'::jsonb, '13', 1.00),
  ('g2-hard-1', 'q07', 'g2-ornishna-sekreba', 'two-digit-addition', 7, 'გამოთვალე: 28 + 15 = ?', '["33","42","43","53"]'::jsonb, '43', 1.00),
  ('g2-hard-1', 'q08', 'g2-ornishna-gamokleba', 'tens-subtraction', 8, 'გამოთვალე: 54 − 20 = ?', '["34","44","74","36"]'::jsonb, '34', 1.00),
  ('g2-hard-1', 'q09', 'g2-ertnishna-moqmedebebi', 'missing-addend', 9, 'იპოვე გამოტოვებული რიცხვი: ___ + 17 = 40', '["17","23","21","27"]'::jsonb, '23', 1.00),
  ('g2-hard-1', 'q10', 'g2-ertnishna-moqmedebebi', 'inverse', 10, 'რომელი ტოლობა ამოწმებს, რომ 62 − 28 = 34 სწორია?', '["34 − 28 = 62","62 + 34 = 28","62 − 34 = 38","34 + 28 = 62"]'::jsonb, '34 + 28 = 62', 1.00),
  ('g2-hard-1', 'q11', 'g2-mravalnabijiani-amocanebi', 'addition-context', 11, 'მაიას 16 სტიკერი აქვს. მეგობარმა კიდევ 9 აჩუქა. რამდენი სტიკერი აქვს ახლა მაიას?', '["25","23","24","26"]'::jsonb, '25', 1.00),
  ('g2-hard-1', 'q12', 'g2-mravalnabijiani-amocanebi', 'subtraction-context', 12, 'სკოლის ღონისძიებაზე 35 ბავშვია. თუ 12 წავიდა, რამდენი დარჩა?', '["27","33","23","47"]'::jsonb, '23', 1.00),
  ('g2-hard-1', 'q13', 'g2-mravalnabijiani-amocanebi', 'part-whole', 13, 'კალათაში 18 ვაშლი და 14 მსხალია. სულ რამდენი ხილია?', '["30","32","22","34"]'::jsonb, '32', 1.00),
  ('g2-hard-1', 'q14', 'g2-mravalnabijiani-amocanebi', 'comparison', 14, 'გიორგის 42 ბურთულა აქვს. ნიკას 17-ით ნაკლები აქვს, ვიდრე გიორგის. რამდენი ბურთულა აქვს ნიკას?', '["35","29","25","59"]'::jsonb, '25', 1.00),
  ('g2-hard-1', 'q15', 'g2-mravalnabijiani-amocanebi', 'multi-step', 15, 'მაღაზიაში 24 წითელი და 18 ლურჯი საჰაერო ბურთია. გაიყიდა 15 ბურთი. რამდენი დარჩა?', '["27","17","33","57"]'::jsonb, '27', 1.00),
  ('g2-hard-1', 'q16', 'g2-kanonzomiereba-logika', 'patterns', 16, 'რომელი რიცხვი მოდის შემდეგ? 3, 6, 9, 12, ___', '["13","14","16","15"]'::jsonb, '15', 1.00),
  ('g2-hard-1', 'q17', 'g2-gazomva-geometria', 'shapes', 17, 'რომელ ფიგურას აქვს ზუსტად 3 გვერდი?', '["მართკუთხედი","სამკუთხედი","წრე","კვადრატი"]'::jsonb, 'სამკუთხედი', 1.00),
  ('g2-hard-1', 'q18', 'g2-gazomva-geometria', 'length', 18, 'ერთი ლენტი 35 სმ-ია, მეორე — 20 სმ. რამდენით გრძელია პირველი ლენტი?', '["15 სმ","10 სმ","20 სმ","55 სმ"]'::jsonb, '15 სმ', 1.00),
  ('g2-hard-1', 'q19', 'g2-dro', 'time', 19, 'საათი 4:00-ს აჩვენებს. რომელ დროს აჩვენებს 3 საათის შემდეგ?', '["6:00","8:00","7:00","4:30"]'::jsonb, '7:00', 1.00),
  ('g2-hard-1', 'q20', 'g2-wiladebi', 'fractions', 20, 'ფიგურა დაყოფილია 4 ტოლ ნაწილად. ორი ნაწილი შეფერილია. ფიგურის რა ნაწილია შეფერილი?', '["ერთი მეოთხედი","სამი მეოთხედი","მთელი","ნახევარი"]'::jsonb, 'ნახევარი', 1.00),
  ('g2-hard-1', 'q21', 'g2-raodenobis-modelebi', 'part-whole', 21, 'ორი რიცხვის ჯამი 30-ია. ერთი მათგანი 12-ია. რომელია მეორე რიცხვი?', '["12","18","16","22"]'::jsonb, '18', 1.00),
  ('g2-hard-1', 'q22', 'g2-kanonzomiereba-logika', 'pattern-rule', 22, 'რომელი რიცხვი არ ერგება კანონზომიერებას? 10, 20, 30, 45, 50', '["10","30","45","50"]'::jsonb, '45', 1.00),
  ('g2-hard-1', 'q23', 'g2-mravalnabijiani-amocanebi', 'multi-step-q23', 23, 'ანას 27 მძივი აქვს. 8 მძივი სამაჯურზე გამოიყენა, შემდეგ კიდევ 12 იყიდა. რამდენი მძივი აქვს ახლა?', '["19","35","47","31"]'::jsonb, '31', 1.00),
  ('g2-hard-1', 'q24', 'g2-ertnishna-moqmedebebi', 'missing-addend-q24', 24, 'შეავსე გამოტოვებული რიცხვი: 36 + ___ = 52', '["16","14","18","26"]'::jsonb, '16', 1.00),
  ('g2-hard-1', 'q25', 'g2-raodenobis-modelebi', 'equal-groups', 25, 'სამ ბავშვს ერთად 24 ფანქარი აქვს. თითოეულს ერთნაირი რაოდენობა აქვს. რამდენი ფანქარი აქვს თითოეულს?', '["6","8","7","9"]'::jsonb, '8', 1.00),
  ('g2-hard-1', 'q26', 'g2-monacemebi-albatoba', 'data-reading', 26, 'დიაგრამაზე ნაჩვენებია ხილის რაოდენობა: ვაშლი 5, მსხალი 3, ბანანი 4. რომელი ხილი ყველაზე მეტია?', '["ვაშლი","მსხალი","ბანანი","ვაშლი და ბანანი"]'::jsonb, 'ვაშლი', 1.00),
  ('g2-hard-1', 'q27', 'g2-fuli', 'money-add', 27, 'ფურცელი ღირს 7 თეთრი, კალამი — 12 თეთრი. რამდენი თეთრი დაგჭირდება ორივეს საყიდლად?', '["17","19","12","7"]'::jsonb, '17', 1.00),
  ('g2-hard-1', 'q28', 'g2-monacemebi-albatoba', 'data-count', 28, 'კლასში 18 ბიჭი და 15 გოგოა. რამდენი მოსწავლეა სულ?', '["33","30","28","35"]'::jsonb, '33', 1.00),
  ('g2-hard-1', 'q29', 'g2-wiladebi', 'fraction-reduction', 29, 'რომელი წილადი უდრის 2/4-ს?', '["1/2","1/4","3/4","2/4"]'::jsonb, '1/2', 1.00);

update academy_private.diagnostic_tests set status = 'published' where id = 'g2-hard-1';

commit;