import { useState } from 'react';
import { supabaseConfiguration } from '../lib/supabase';
import type { GradeId } from '../practice/types';
import { getGrade } from '../practice/curriculum';
import type { PathTopic } from './path';
import { Diagnostic, type DiagnosticResult } from './Diagnostic';
import { Grade1Diagnostic } from './Grade1Diagnostic';
import { Grade2Diagnostic } from './Grade2Diagnostic';
import { Grade3Diagnostic } from './Grade3Diagnostic';
import { Grade4Diagnostic } from './Grade4Diagnostic';
import { Link } from '../router';
import { getUnit } from '../lessons/catalog';
import './learning-path.css';
import type { ReactNode } from 'react';

interface Props { grade: GradeId; studentId: string; preview: boolean; adaptive?: ReactNode }

function PathTrack({ topics, grade, scores }: { topics: PathTopic[]; grade: GradeId; scores?: DiagnosticResult['scores'] }) {
  const units: Record<string, string> = grade === 1 ? { mdebareoba: 'g1-u01', ricxvebi20: 'g1-u02', datvla: 'g1-u11', ricxvebi100: 'g1-u12', Sedareba: 'g1-u13', Sekreba: 'g1-u14', Gamokleba: 'g1-u16', 'ateulebi-orcifra': 'g1-u17', 'Sereuli-amocanebi': 'g1-u18', 'raodenobis-modeli': 'g1-u19', 'kanonzomiereba': 'g1-u20', 'geometria': 'g1-u21', 'dro': 'g1-u22', 'fasebi': 'g1-u23', 'toli-nawilebi': 'g1-u25', 'logikuri-azrovneba': 'g1-u24' } : grade === 2 ? { 'g2-ricxvebi100': 'g2-u01', 'g2-datvla-mimdevroba': 'g2-u02', 'g2-ertnishna-moqmedebebi': 'g2-u03', 'g2-ornishna-sekreba': 'g2-u04', 'g2-ornishna-gamokleba': 'g2-u05', 'g2-shedareba-dalageba': 'g2-u06', 'g2-raodenobis-modelebi': 'g2-u07', 'g2-mravalnabijiani-amocanebi': 'g2-u08', 'g2-damrgvaleba': 'g2-u09', 'g2-monacemebi-albatoba': 'g2-u10', 'g2-gazomva-geometria': 'g2-u11', 'g2-fuli': 'g2-u12', 'g2-dro': 'g2-u13', 'g2-kanonzomiereba-logika': 'g2-u14', 'g2-wiladebi': 'g2-u15' } : grade === 3 ? { 'g3-ricxvebi100':'g3-u01', 'g3-tvla-mimdevrobebi':'g3-u02', 'g3-ertnishna-moqmedebebi':'g3-u03', 'g3-raodenobis-shedareba':'g3-u06', 'g3-gamravleba':'g3-u04', 'g3-gayofa':'g3-u05', 'g3-mravalmoqmedebiani':'g3-u07', 'g3-gantolebebi':'g3-u08', 'g3-damrgvaleba':'g3-u09', 'g3-monacemebi-albatoba':'g3-u12', 'g3-gazomva-geometria':'g3-u10', 'g3-fuli':'g3-u11', 'g3-dro-kalendari':'g3-u13', 'g3-kanonzomiereba-logika':'g3-u14', 'g3-wiladebi-shesavali':'g3-u15' } : grade === 4 ? { 'g4-ricxvebi-sistemebi':'g4-u01', 'g4-shekreba-gamokleba':'g4-u02', 'g4-gamravleba':'g4-u03', 'g4-gayofa':'g4-u04', 'g4-algebra':'g4-u05', 'g4-shedarebiti-amocanebi':'g4-u06', 'g4-mravalsapexuriani-amocanebi':'g4-u07', 'g4-monacemta-analizi':'g4-u08', 'g4-finansuri-tsigniereba-fuli':'g4-u09', 'g4-gazomva':'g4-u10', 'g4-geometria':'g4-u11', 'g4-dro':'g4-u12', 'g4-sichkare-mandzili':'g4-u22', 'g4-albatoba':'g4-u23', 'g4-tsiladebi':'g4-u24', 'g4-atwiladebi':'g4-u25', 'g4-logika':'g4-u26', 'g4-kanonzomierebebi':'g4-u27' } : grade === 5 ? {'g5-numbers-place-value':'g5-u20','g5-divisibility':'g5-u20','g5-add-sub-whole':'g5-u20','g5-multiplication':'g5-u20','g5-division':'g5-u20','g5-multi-step-speed':'g5-u20','g5-fractions-mixed':'g5-u20','g5-add-sub-fractions':'g5-u20','g5-multiply-fractions':'g5-u20','g5-divide-fractions':'g5-u20','g5-decimals':'g5-u20','g5-percents':'g5-u20','g5-measurement-scale':'g5-u20','g5-coordinate-plane':'g5-u20','g5-geometry':'g5-u20','g5-algebra-powers':'g5-u20','g5-data-chance':'g5-u20','g5-time-money':'g5-u20','g5-patterns-logic':'g5-u20'} : grade === 6 ? {'g6-numbers':'g6-u20','g6-whole-ops':'g6-u20','g6-negative-rational':'g6-u20','g6-fractions':'g6-u20','g6-decimals':'g6-u20','g6-fraction-decimal':'g6-u20','g6-percent':'g6-u20','g6-money':'g6-u20','g6-multistep':'g6-u20','g6-algebra':'g6-u20','g6-measure-time':'g6-u20','g6-coordinates':'g6-u20','g6-powers-roots':'g6-u20','g6-patterns-chance':'g6-u20','g6-statistics':'g6-u20','g6-angles-circles':'g6-u20','g6-triangles-quads':'g6-u20','g6-area-volume':'g6-u20'} : grade === 7 ? {'g7-numbers-ops':'g7-u20','g7-comparing':'g7-u20','g7-sets':'g7-u20','g7-sequences':'g7-u20','g7-powers-roots':'g7-u20','g7-expressions':'g7-u20','g7-equations':'g7-u20','g7-proportion-percent':'g7-u20','g7-multistep':'g7-u20','g7-number-line':'g7-u20','g7-data':'g7-u20','g7-probability':'g7-u20','g7-logic':'g7-u20','g7-lines-circles':'g7-u20','g7-triangles':'g7-u20','g7-quadrilaterals':'g7-u20'} : grade === 8 ? {'g8-real-numbers':'g8-u01','g8-exponents':'g8-u02','g8-roots-scientific-notation':'g8-u03','g8-expressions-polynomials':'g8-u04','g8-identities-factorization':'g8-u05','g8-linear-equations':'g8-u06','g8-inequalities':'g8-u07','g8-ratios-proportions-percentages':'g8-u08','g8-functions':'g8-u09','g8-linear-coordinate-geometry':'g8-u10','g8-linear-systems':'g8-u11','g8-angles-lines-polygons':'g8-u12','g8-triangles-congruence':'g8-u13','g8-similarity-transformations':'g8-u14','g8-pythagorean-measurement':'g8-u15','g8-statistics-probability-review':'g8-u16'} : {};
  return <ol className="learning-path-track" aria-label={scores ? 'თემები შეფასების შედეგებით' : 'პროგრამის თემები'} tabIndex={0}>
    {topics.map((topic, index) => <li key={topic.id} className={`learning-path-step step-${index % 4}`}>
      <span className="learning-path-node" aria-hidden="true"><span>{index + 1}</span></span>
      <span className="learning-path-label"><strong>{topic.title}</strong><small>{scores?.[topic.id]?.percent !== undefined ? `საწყისი შეფასება: ${scores[topic.id].percent}%` : scores ? 'ამ თემაზე კითხვა არ იყო' : 'თემა პროგრამიდან'}</small>{units[topic.id] && getUnit(units[topic.id]) && <Link to={`/student/lessons/${units[topic.id]}`}>გაკვეთილები →</Link>}{grade === 1 && topic.id === 'Sekreba' && <Link to="/student/lessons/g1-u15">შეკრების გაგრძელება →</Link>}</span>
    </li>)}
  </ol>;
}

/** The diagnostic saves its result on the student's account. It does not
 * create a learning path and it does not reorder the programme topics:
 * the list below always stays in curriculum order, with a saved percentage
 * shown next to a topic only where the test covered that topic. */
export function LearningPath(props: Props) {
  // The fixed Grade 1–4 assessments are preview-only. Signed-in students use
  // the account-connected diagnostic RPC, like Grades 5–8, so results persist.
  if (props.preview && props.grade === 1) return <Grade1Diagnostic key={props.studentId} preview />;
  if (props.preview && props.grade === 2) return <Grade2Diagnostic key={props.studentId} preview />;
  if (props.preview && props.grade === 3) return <Grade3Diagnostic key={props.studentId} preview />;
  if (props.preview && props.grade === 4) return <Grade4Diagnostic key={props.studentId} preview />;
  return <LegacyLearningPath {...props} />;
}

function LegacyLearningPath({ grade, preview, adaptive }: Props) {
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const client = preview ? null : supabaseConfiguration.client;
  const topics = getGrade(grade).topics.map((topic, position) => ({ id: topic.id, title: topic.title, position }));

  return <section className="learning-path" aria-labelledby="learning-path-title">
    <div className="learning-path-heading">
      <div><p className="dash-overline">დიაგნოსტიკა</p><h2 id="learning-path-title">საწყისი შეფასება და თემები</h2></div>
      <span className="learning-path-grade">{grade} კლასი</span>
    </div>
    {adaptive}
    {result
      ? <p className="learning-path-track-caption" role="status"><strong>შედეგი შენახულია</strong> · თემები პროგრამის რიგითაა; შეფასება რიგს არ ცვლის.</p>
      : <p className="learning-path-track-caption" role="status"><strong>პროგრამის თემები</strong> · ჯერ არ არის შენახული და არ აჩვენებს სისუსტეებს ან ათვისებას.</p>}
    <PathTrack grade={grade} topics={topics} scores={result?.scores} />
    {result && <div className="learning-path-notice" role="status">
      <strong>შეფასების შედეგი შენახულია შენს ანგარიშზე</strong>
      <p>პროცენტები მხოლოდ ამ ტესტის პასუხებს აჩვენებს და არ ნიშნავს, რომ თემები ათვისებულია. სასწავლო გზა არ შეიქმნა და თემების რიგი პროგრამის მიხედვით რჩება.</p>
    </div>}
    {!result && (preview
      ? <div className="learning-path-message"><p>ეს სანიმუშო სიაა. ანგარიშზე მიბმული საწყისი შეფასება ხელმისაწვდომია შესვლის შემდეგ და მისი შედეგები ანგარიშზე ინახება.</p></div>
      : client
        ? <Diagnostic client={client} onFinished={setResult} />
        : <div role="alert" className="learning-path-message"><p>საწყისი შეფასება ამჟამად მიუწვდომელია. შენი შედეგები არ შეცვლილა.</p></div>)}
  </section>;
}
