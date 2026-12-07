import { QUESTIONS } from './content';
import type { Question } from './content';
import { LIBRARY_CARDS } from './library';

export const ALL_QUESTIONS: Question[] = [...QUESTIONS, ...LIBRARY_CARDS.map((card) => card.question)];

export const questionText = (id: string) => ALL_QUESTIONS.find((question) => question.id === id)?.text ?? id;
