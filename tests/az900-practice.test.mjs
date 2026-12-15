import assert from "node:assert/strict";
import test from "node:test";
import { askTutor, beginPractice, gradePractice } from "../app/practice-actions.ts";
import { practiceBank } from "../lib/az900.ts";

test("las rondas cubren los tres dominios y omiten claves y explicaciones", async () => {
  for (const size of [5, 10]) {
    const round = await beginPractice(size);
    assert.equal(round.length, size);
    assert.equal(new Set(round.map(item => item.id)).size, size);
    assert.equal(new Set(round.map(item => item.domain)).size, 3);
    assert.ok(round.every(item => !("answer" in item) && !("explanation" in item)));
  }
  await assert.rejects(() => beginPractice(40));
});

test("corrige aciertos y errores y devuelve una buena práctica", async () => {
  const { question } = practiceBank[0];
  assert.equal((await gradePractice(question.id, question.options[0].id)).correct, true);
  const mistake = await gradePractice(question.id, question.options[1].id);
  assert.equal(mistake.correct, false);
  assert.equal(mistake.expected, question.options[0].text);
  assert.match(mistake.advice, /escalado/);
  await assert.rejects(() => gradePractice(question.id, "inexistente"));
});

test("el profesor compara servicios y admite que no tiene material", async () => {
  const matches = await askTutor("¿RBAC o Azure Policy?");
  assert.ok(matches.some(item => item.title.includes("RBAC")));
  assert.ok(matches.some(item => item.title === "Azure Policy con efecto Deny"));
  assert.deepEqual(await askTutor("¿Cómo preparo una tortilla?"), []);
});
