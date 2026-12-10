import week1 from './lessons/week1.txt?raw';
import week2 from './lessons/week2.txt?raw';
import week3 from './lessons/week3.txt?raw';
import week4 from './lessons/week4.txt?raw';
import final from './lessons/final.txt?raw';

export type Grammar = { explanation: string; arabic: string; question: string; answer: string };
export type Reading = { title: string; text: string; arabic: string; question: string; model: string };
export type Lesson = {
  day: number;
  grammar: Grammar[];
  words: {word: string; arabic: string}[];
  readings: Reading[];
  listening: {title: string; text: string; question: string; model: string};
  writing: {task: string; model: string};
  speaking: string;
  expressions: string[];
};

function fields(line: string, count: number, separator = '|') {
  const values = line.split(separator).map(value => value.trim());
  if (values.length !== count || values.some(value => !value)) throw new Error('Invalid lesson entry: ' + line);
  return values;
}

function parseLesson(block: string): Lesson {
  const lines = block.split(/\r?\n/);
  if (lines.length !== 9) throw new Error('Expected nine lines for day ' + lines[0]);
  const [day, rule1, rule2, vocabulary, text1, text2, audio, composition, conversation] = lines;
  const [speaking, expressions] = fields(conversation, 2);
  const grammar = [rule1, rule2].map(line => {
    const [explanation, arabic, question, answer] = fields(line, 4);
    return {explanation, arabic, question, answer};
  });
  const words = fields(vocabulary, 15, ';').map(item => {
    const [word, arabic] = fields(item, 2, '=');
    return {word, arabic};
  });
  const readings = [text1, text2].map(line => {
    const [title, text, arabic, question, model] = fields(line, 5);
    return {title, text, arabic, question, model};
  });
  const [title, text, question, model] = fields(audio, 4);
  const [task, writingModel] = fields(composition, 2);
  return {
    day: Number(day), grammar, words, readings,
    listening: {title, text, question, model},
    writing: {task, model: writingModel}, speaking, expressions: fields(expressions, 5, ';'),
  };
}

const lessons = [week1, week2, week3, week4, final]
  .flatMap(part => part.trim().split(/\r?\n(?=\d{2}\r?\n)/).map(parseLesson));

if (lessons.length !== 29 || lessons.some((lesson, index) => lesson.day !== index + 2)) {
  throw new Error('Expected lessons 02 through 30 in sequence.');
}

export const lessonsByDay = new Map(lessons.map(lesson => [lesson.day, lesson]));
