import "../styles.css";
import { MODULE_CONTENT } from "../content";
import { mountChrome } from "../lib/layout";
import { markQuiz, markStarted, neighbors } from "../lib/progress";
import { renderVideos } from "../lib/video";
import { mountSim } from "../sims";

const id = document.body.dataset.module || "";
const content = MODULE_CONTENT[id];
if (!content) {
  document.body.textContent = "Unknown module";
  throw new Error("unknown module");
}

markStarted(id);
const nav = neighbors(id);
const main = mountChrome({
  title: content.title,
  prev: nav.prev,
  next: nav.next,
});

const h1 = document.createElement("h1");
h1.textContent = content.title;
const lede = document.createElement("p");
lede.className = "lede";
lede.textContent = content.lede;

const diagram = document.createElement("section");
diagram.className = "card diagram";
diagram.innerHTML = `<h2>Picture</h2>${content.diagramSvg}`;

const prose = document.createElement("section");
prose.className = "card";
for (const para of content.body) {
  const p = document.createElement("p");
  p.textContent = para;
  prose.append(p);
}
if (content.callout) {
  const c = document.createElement("p");
  c.className = "callout";
  c.textContent = content.callout;
  prose.append(c);
}
if (content.playground) {
  const a = document.createElement("a");
  a.className = "btn primary";
  a.href = content.playground.href;
  a.textContent = content.playground.label;
  prose.append(a);
}

const sim = document.createElement("section");
sim.className = "card";
sim.innerHTML = "<h2>Try it</h2>";
const simRoot = document.createElement("div");
sim.append(simRoot);
mountSim(id, simRoot);

const takes = document.createElement("section");
takes.className = "card";
takes.innerHTML = "<h2>Takeaways</h2>";
const ul = document.createElement("ul");
ul.className = "takeaways";
for (const t of content.takeaways) {
  const li = document.createElement("li");
  li.textContent = t;
  ul.append(li);
}
takes.append(ul);

const quiz = document.createElement("section");
quiz.className = "card";
quiz.innerHTML = "<h2>Quiz</h2><p class='muted'>Instant feedback. Finishing the quiz marks this module done.</p>";
const answers: Array<number | null> = content.quiz.map(() => null);
content.quiz.forEach((item, qi) => {
  const block = document.createElement("div");
  block.className = "quiz-q";
  const q = document.createElement("p");
  q.textContent = `${qi + 1}. ${item.q}`;
  block.append(q);
  item.choices.forEach((choice, ci) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn choice";
    btn.textContent = choice;
    btn.addEventListener("click", () => {
      if (answers[qi] != null) return;
      answers[qi] = ci;
      [...block.querySelectorAll("button")].forEach((b, bi) => {
        b.classList.remove("correct", "wrong");
        if (bi === item.answer) b.classList.add("correct");
        if (bi === ci && ci !== item.answer) b.classList.add("wrong");
        (b as HTMLButtonElement).disabled = true;
      });
      fb.textContent = ci === item.answer ? `Correct. ${item.explain}` : `Not quite. ${item.explain}`;
      maybeFinish();
    });
    block.append(btn);
  });
  const fb = document.createElement("p");
  fb.className = "feedback muted";
  block.append(fb);
  quiz.append(block);
});

const doneNote = document.createElement("p");
doneNote.dataset.quizDone = "1";
quiz.append(doneNote);

function maybeFinish(): void {
  if (answers.some((a) => a == null)) return;
  const score = answers.reduce<number>((s, a, i) => s + (a === content.quiz[i].answer ? 1 : 0), 0);
  markQuiz(id, score, content.quiz.length);
  doneNote.textContent = `Module marked done. Score ${score}/${content.quiz.length}.`;
}

const sources = document.createElement("section");
sources.className = "card";
sources.innerHTML = "<h2>Sources</h2>";
const sl = document.createElement("ul");
sl.className = "sources";
for (const s of content.sources) {
  const li = document.createElement("li");
  const a = document.createElement("a");
  a.href = s.href;
  a.rel = "noopener noreferrer";
  a.target = "_blank";
  a.textContent = s.label;
  li.append(a);
  sl.append(li);
}
sources.append(sl);

const videos = document.createElement("section");
videos.className = "card";
videos.innerHTML = "<h2>Videos</h2>";
const slot = document.createElement("div");
slot.id = "videos";
videos.append(slot);
renderVideos(slot, content.videos);

main.append(h1, lede, diagram, prose, sim, takes, quiz, sources, videos);
