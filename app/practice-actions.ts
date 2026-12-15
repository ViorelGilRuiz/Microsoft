"use server";

import { domains, learn, practiceBank, shuffled } from "../lib/az900.ts";
import { isAnswerCorrect } from "../lib/exam-engine.ts";

export async function beginPractice(size: number) {
  if (size !== 5 && size !== 10) throw new Error("Tamaño de ronda no válido");
  const counts = size === 5 ? [1, 2, 2] : [3, 4, 3];
  return shuffled(domains.flatMap((domain, index) =>
    shuffled(practiceBank.filter(({ question }) => question.domain === domain)).slice(0, counts[index])
  )).map(({ question }) => ({ ...question, options: shuffled(question.options) }));
}

export async function gradePractice(id: string, option: string) {
  const item = practiceBank.find(({ question }) => question.id === id);
  if (!item || typeof option !== "string") throw new Error("Respuesta no válida");
  const expected = item.question.options[0];
  return {
    correct: isAnswerCorrect(item.question, option, [expected.id]), expected: expected.text,
    explanation: item.explanation, advice: item.advice, source: learn(item.module),
  };
}

const stop = new Set("que cual como por para puedo cuando donde quiero azure microsoft mejor usar una del los las sobre con deberia entre diferencia".split(" "));
const words = (value: string) => value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").match(/[a-z0-9]+/g) ?? [];

export async function askTutor(query: string) {
  if (typeof query !== "string" || query.length > 240) throw new Error("Consulta no válida");
  const terms = [...new Set(words(query))].filter(term => term.length >= 3 && !stop.has(term));
  return practiceBank.map(item => {
    const primary = new Set(words(item.question.id + " " + item.answer));
    const context = new Set(words(item.question.prompt + " " + item.explanation));
    const relevance = terms.reduce((sum, term) => sum + (primary.has(term) ? 4 : context.has(term) ? 1 : 0), 0);
    return { item, relevance };
  }).filter(({ relevance }) => relevance > 0).sort((a, b) => b.relevance - a.relevance).slice(0, 3)
    .map(({ item }) => ({ title: item.answer, explanation: item.explanation, advice: item.advice, source: learn(item.module) }));
}
