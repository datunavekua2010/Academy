import { useMemo } from 'react';
import type { GradeId } from '../practice/types';
import { TEMPLATE_REGISTRY } from '../practice/templates/catalog';
import { drawTemplate, MAX_SECTIONS, validateSections, type ExerciseSection } from './testMakerData';
import { TestMakerBrowser } from './TestMakerBrowser';

function SectionEditor({ section, index, onChange, onRemove }: { section: ExerciseSection; index: number; onChange: (section: ExerciseSection) => void; onRemove: () => void }) {
  const options = useMemo(() => {
    if (!section.topicId || !section.subtopicId) return [];
    return TEMPLATE_REGISTRY.forSubtopic({ grade:section.grade as GradeId, topicId:section.topicId, subtopicId:section.subtopicId }).flatMap((template) => {
      // A particular seed may be unsuitable even when other real variants print correctly.
      for (const seed of [1, 2, 3, 4, 5]) {
        try { const question = drawTemplate(template.id,seed); return [{ id:template.id, question }]; } catch { /* Try another example. */ }
      }
      return [];
    });
  }, [section.grade,section.topicId,section.subtopicId]);
  const selected = options.find((option) => option.id === section.templateId);
  const noTemplates = Boolean(section.topicId && section.subtopicId) && !TEMPLATE_REGISTRY.hasTemplates({ grade: section.grade as GradeId, topicId: section.topicId, subtopicId: section.subtopicId });
  return <fieldset className="test-maker-section"><legend>სავარჯიშოს ტიპი {index+1}</legend>
    <TestMakerBrowser
      grade={section.grade as GradeId}
      onGradeChange={(next) => onChange({...section,grade:next,topicId:'',unitId:'',subtopicId:'',templateId:''})}
      selectedSubtopicId={section.subtopicId || undefined}
      canSelectSubtopic={(ref) => TEMPLATE_REGISTRY.hasTemplates(ref)}
      onSelectSubtopic={(ref) => onChange({...section,grade:ref.grade,topicId:ref.topicId,unitId:ref.unitId,subtopicId:ref.subtopicId,templateId:''})}
    />
    {section.subtopicId && !options.length && <p>{noTemplates ? 'ამ ქვეთემას ჯერ არ აქვს სავარჯიშო შაბლონები.' : 'ამ ქვეთემაში ქაღალდზე გამოსადეგი შაბლონი ვერ მოიძებნა.'}</p>}
    {options.length > 0 && <div className="test-maker-templates" role="group" aria-label="სავარჯიშოს შაბლონი">
      <p className="test-maker-templates-label">აირჩიეთ სავარჯიშოს შაბლონი</p>
      <div className="test-maker-template-list">
        {options.map((item) => {
          const active = item.id === section.templateId;
          return <button type="button" key={item.id} data-template-id={item.id} className={`test-maker-template-card${active ? ' is-selected' : ''}`} aria-pressed={active} onClick={() => onChange({...section,templateId:item.id})}>
            <span className="test-maker-template-prompt">{item.question.prompt}</span>
            {item.question.options.length > 0 && <ol type="A" className="test-maker-template-options">{item.question.options.map((option, index) => <li key={index}>{option}</li>)}</ol>}
          </button>;
        })}
      </div>
    </div>}
    {section.templateId && !selected && <p>შენახული შაბლონი: {section.templateId}</p>}
    <label className="test-maker-section-points">რაოდენობა<input type="number" step="1" min="1" max="100" value={section.quantity ?? ''} onChange={(e) => onChange({...section,quantity:e.target.value === '' ? null : Number(e.target.value)})} /></label>
    <p>{selected ? `არჩეულია: ${selected.question.prompt} · მოთხოვნილია ${section.quantity ?? '—'} დავალება` : 'აირჩიეთ ქვეთემა და შაბლონი.'}</p>
    <button type="button" className="teacher-danger" onClick={onRemove}>ტიპის ამოღება</button>
  </fieldset>;
}

export function ExerciseSections({ sections, onChange, onGenerate }: { sections: ExerciseSection[]; onChange: (sections: ExerciseSection[]) => void; onGenerate: () => void }) {
  let total: number | null = null;
  try { total = validateSections(sections,false); } catch { /* Show invalid input explicitly without altering it. */ }
  return <div><h3>სავარჯიშოს ტიპები</h3>
    <p className="teacher-notice">თითოეულ ტიპს ცალკე აირჩიეთ შაბლონი და რაოდენობა. მხარდაჭერილია მხოლოდ ქაღალდზე გამოსატანი დავალებები; სურათიანი და ინტერაქტიული შაბლონები გამოტოვებულია.</p>
    {sections.map((section,index) => <SectionEditor key={section.id} section={section} index={index} onChange={(next) => onChange(sections.map((s) => s.id === next.id ? next : s))} onRemove={() => onChange(sections.filter((s) => s.id !== section.id))} />)}
    {!sections.length && <p>დაამატეთ სავარჯიშოს ტიპი.</p>}
    <div className="test-maker-actions"><button type="button" className="teacher-button" disabled={sections.length >= MAX_SECTIONS} onClick={() => onChange([...sections,{id:crypto.randomUUID(),grade:1,topicId:'',unitId:'',subtopicId:'',templateId:'',quantity:1}])}>+ სავარჯიშოს ტიპის დამატება</button><button type="button" className="teacher-button" onClick={onGenerate}>ტესტის შექმნა</button></div>
    {total === null ? <p role="alert">მიუთითეთ თითოეული რაოდენობა 1-დან 100-მდე მთელ რიცხვად; ჯამი არ უნდა აღემატებოდეს 100-ს.</p> : <p aria-live="polite"><strong>{total} დავალება · {sections.length} სავარჯიშოს ტიპი</strong></p>}
  </div>;
}
