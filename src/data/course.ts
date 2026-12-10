import index from './course/index.json';
import type sampleDay from './course/tag-01.json';

export const moduleKeys = ['grammatik', 'wortschatz', 'lesen', 'hoeren', 'schreiben', 'sprechen', 'tageszusammenfassung'] as const;
export type ModuleKey = typeof moduleKeys[number];

export const courseIndex = index;
export const curriculum = index.days.map(day => ({...day, day: day.dayNumber, theme: day.themeDE}));
type Module<T> = {id: string; titleDE: string; durationMinutes: number; maxScore: number; learningObjectives: string[];
  lesson: T; exercises: CourseExercise[]; scoringRules: {maxPoints: number; mode: string; awardedPoints: string}};
export type CourseExercise = {
  id: string; questionDE: string; instructionDE: string; instructionAR: string; maxPoints: number;
  type: string; difficulty: string; evaluationMode: string; correctAnswers?: string[]; options?: string[];
  explanationDE?: string; modelAnswerDE?: string; evaluationCriteriaDE?: string[]; correctionPromptDE?: string;
  relatedIds: string[];
};
type Sample = typeof sampleDay;
type Word = {
  id: string; termDE: string; meaningAR: string; article?: string; wordClass?: string; entryStatus: string;
  formDE?: string; synonymsDE?: string[]; definitionDE?: string; exampleDE?: string; exampleAR?: string; collocationsDE?: string[];
};
type Phrase = {id: string; expressionDE: string; entryStatus: string; usageDE?: string; exampleDE?: string; supportAR?: string};
type Grammar = {id: string; titleDE: string; explanationDE: string; explanationAR: string;
  exampleTaskDE: string; exampleSolutionDE: string; examples?: {de: string; ar: string}[]};
type ExternalEpisode = {titleDE: string; url: string; videoId: string; embedUrl: string; verificationStatus: string; linkedToScoredExercises: boolean};

type CourseDay = Omit<Sample, 'modules'> & {
  assessmentNoticeDE?: string;
  modules: {
    grammatik: Module<{units: Grammar[]}>;
    wortschatz: Module<Omit<Sample['modules']['wortschatz']['lesson'], 'entries' | 'redemittel'> & {entries: Word[]; redemittel: Phrase[]}>;
    lesen: Module<Sample['modules']['lesen']['lesson']>;
    hoeren: Module<Omit<Sample['modules']['hoeren']['lesson'], 'resource'> & {
      resource: Omit<Sample['modules']['hoeren']['lesson']['resource'], 'externalEpisode'> & {externalEpisode: ExternalEpisode | null};
    }>;
    schreiben: Module<Sample['modules']['schreiben']['lesson']>;
    sprechen: Module<Sample['modules']['sprechen']['lesson']>;
    tageszusammenfassung: Module<Omit<Sample['modules']['tageszusammenfassung']['lesson'], 'revisionTextAR'> & {revisionTextAR?: string}>;
  };
};

const files = import.meta.glob<CourseDay>('./course/tag-*.json', {import: 'default'});

export function loadCourseDay(day: number) {
  const path = './course/tag-' + String(day).padStart(2, '0') + '.json';
  const load = files[path];
  if (!load) return Promise.reject(new Error('Lerntag nicht gefunden.'));
  return load();
}
export type { CourseDay };
