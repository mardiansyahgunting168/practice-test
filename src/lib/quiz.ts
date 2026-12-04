import type { Question } from './courses';

interface QuizData {
  slug: string;
  sessions: { number: number; title: string }[];
  questions: Question[];
}

/** One question in a run, with its options in display order. */
interface Item {
  q: Question;
  order: number[]; // order[displayIndex] = original option index
  picked?: number; // original option index chosen
}

const LETTERS = ['A', 'B', 'C', 'D'];

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function box(title: string, text: string): HTMLElement {
  return el('div', { className: 'box' }, el('strong', {}, title), el('p', {}, text));
}

/** localStorage that never throws (private mode, quota, disabled storage). */
const store = {
  get<T>(key: string, fallback: T): T {
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* progress just won't persist */
    }
  },
};

export function startQuiz() {
  const data: QuizData = JSON.parse(document.getElementById('quiz-data')!.textContent!);
  const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const sessionTitle = new Map(data.sessions.map((s) => [s.number, s.title]));
  const byId = new Map(data.questions.map((q) => [q.id, q]));
  const keyLast = `latihan:${data.slug}:last`;
  const keyWrong = `latihan:${data.slug}:wrong`;

  // Ids answered wrong and not yet answered right since.
  const missed = new Set<string>(store.get<string[]>(keyWrong, []).filter((id) => byId.has(id)));

  const views = { setup: $('setup'), quiz: $('quiz'), result: $('result') };
  const show = (name: keyof typeof views) => {
    for (const [k, v] of Object.entries(views)) v.hidden = k !== name;
    window.scrollTo(0, 0);
  };

  // ---------- Setup ----------
  const form = $<HTMLFormElement>('setup-form');
  const scope = $<HTMLSelectElement>('scope');

  function fillScope(selected?: string) {
    const count = (n: number) => data.questions.filter((q) => q.session === n).length;
    scope.replaceChildren(
      el('option', { value: 'all' }, `Semua sesi (${data.questions.length} soal)`),
      ...data.sessions
        .filter((s) => count(s.number) > 0)
        .map((s) => el('option', { value: String(s.number) }, `Sesi ${s.number}: ${s.title} (${count(s.number)} soal)`)),
      el('option', { value: 'missed', disabled: missed.size === 0 }, `Soal yang pernah salah (${missed.size})`),
    );
    if (selected && [...scope.options].some((o) => o.value === selected && !o.disabled)) scope.value = selected;
  }

  function showLastScore() {
    const last = store.get<{ correct: number; total: number } | null>(keyLast, null);
    const p = $('last-score');
    p.hidden = !last;
    if (last) p.textContent = `Skor terakhir: ${last.correct} dari ${last.total} benar`;
  }

  fillScope(new URLSearchParams(location.search).get('sesi') ?? undefined);
  showLastScore();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const s = String(f.get('scope'));
    let pool =
      s === 'all'
        ? data.questions
        : s === 'missed'
          ? data.questions.filter((q) => missed.has(q.id))
          : data.questions.filter((q) => q.session === Number(s));
    if (f.get('shuffle')) pool = shuffle(pool);
    const n = f.get('count') === 'all' ? pool.length : Number(f.get('count'));
    run(pool.slice(0, n));
  });

  // ---------- Quiz ----------
  let items: Item[] = [];
  let index = 0;

  function run(questions: Question[]) {
    if (questions.length === 0) return;
    items = questions.map((q) => ({ q, order: shuffle([0, 1, 2, 3]) }));
    index = 0;
    show('quiz');
    renderQuestion();
  }

  const correctCount = () => items.filter((it) => it.picked === it.q.answer).length;

  function renderQuestion() {
    const it = items[index];
    $('progress-bar').style.width = `${(index / items.length) * 100}%`;
    $('counter').textContent = `Soal ${index + 1} dari ${items.length}`;
    $('tally').textContent = `${correctCount()} benar`;
    $('q-session').textContent = `Sesi ${it.q.session} · ${sessionTitle.get(it.q.session) ?? ''}`;
    $('q-text').textContent = it.q.question;
    $('feedback').replaceChildren();
    $('next').hidden = true;

    $('options').replaceChildren(
      ...it.order.map((orig, i) =>
        el(
          'button',
          { type: 'button', className: 'option', onclick: () => answer(orig) },
          el('span', { className: 'letter' }, LETTERS[i]),
          el('span', { className: 'text' }, it.q.options[orig]),
        ),
      ),
    );
    $('q-text').focus({ preventScroll: true });
  }

  function answer(orig: number) {
    const it = items[index];
    if (it.picked !== undefined) return;
    it.picked = orig;
    const ok = orig === it.q.answer;

    if (ok) missed.delete(it.q.id);
    else missed.add(it.q.id);
    store.set(keyWrong, [...missed]);

    const buttons = [...$('options').children] as HTMLButtonElement[];
    buttons.forEach((b, i) => {
      const o = it.order[i];
      b.disabled = true;
      if (o === it.q.answer) {
        b.classList.add('correct');
        b.querySelector('.letter')!.textContent = '✓';
      } else if (o === orig) {
        b.classList.add('wrong');
        b.querySelector('.letter')!.textContent = '✗';
      } else b.classList.add('dim');
    });

    const correctLetter = LETTERS[it.order.indexOf(it.q.answer)];
    $('feedback').replaceChildren(
      ...(ok
        ? [
            el('p', { className: 'verdict' }, '✓ Benar!'),
            el('details', {}, el('summary', {}, 'Lihat logika jawaban'), el('p', {}, it.q.explanation)),
          ]
        : [
            el('p', { className: 'verdict' }, `✗ Kurang tepat. Jawaban benar: ${correctLetter}`),
            box('Hint', it.q.hint),
            box('Logika jawaban', it.q.explanation),
          ]),
    );

    $('tally').textContent = `${correctCount()} benar`;
    const next = $<HTMLButtonElement>('next');
    next.textContent = index + 1 < items.length ? 'Soal berikutnya →' : 'Lihat hasil';
    next.hidden = false;
    next.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function nextQuestion() {
    if (items[index].picked === undefined) return;
    if (index + 1 < items.length) {
      index++;
      renderQuestion();
      window.scrollTo(0, 0);
    } else finish();
  }

  $('next').addEventListener('click', nextQuestion);
  $('finish').addEventListener('click', () => {
    if (items.some((it) => it.picked !== undefined)) finish();
    else show('setup');
  });

  document.addEventListener('keydown', (e) => {
    if (views.quiz.hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    const choice = ['1', '2', '3', '4'].indexOf(k) >= 0 ? Number(k) - 1 : ['a', 'b', 'c', 'd'].indexOf(k);
    if (choice >= 0 && items[index].picked === undefined) answer(items[index].order[choice]);
    else if ((k === 'enter' || k === 'arrowright') && items[index].picked !== undefined) {
      e.preventDefault();
      nextQuestion();
    }
  });

  // ---------- Result ----------
  function finish() {
    const done = items.filter((it) => it.picked !== undefined);
    const correct = done.filter((it) => it.picked === it.q.answer).length;
    const wrong = done.filter((it) => it.picked !== it.q.answer);
    const pct = Math.round((correct / done.length) * 100);
    store.set(keyLast, { correct, total: done.length, at: Date.now() });

    $('score-num').textContent = `${correct}/${done.length}`;
    $('score-msg').textContent =
      pct >= 80
        ? `${pct}% benar. Mantap, kamu siap ujian!`
        : pct >= 60
          ? `${pct}% benar. Sudah lumayan, ulangi soal yang salah.`
          : `${pct}% benar. Baca lagi materinya, lalu coba lagi.`;

    const sessions = [...new Set(done.map((it) => it.q.session))].sort((a, b) => a - b);
    $('by-session').replaceChildren(
      ...sessions.map((n) => {
        const inSession = done.filter((it) => it.q.session === n);
        const ok = inSession.filter((it) => it.picked === it.q.answer).length;
        return el(
          'li',
          {},
          el('span', {}, `Sesi ${n}: ${sessionTitle.get(n) ?? ''}`),
          el('span', { className: 'bar-wrap' }, `${ok}/${inSession.length}`),
        );
      }),
    );

    const retry = $<HTMLButtonElement>('retry-wrong');
    retry.hidden = wrong.length === 0;
    retry.textContent = `Ulangi ${wrong.length} soal yang salah`;
    retry.onclick = () => run(shuffle(wrong.map((it) => it.q)));

    $('review-wrap').hidden = wrong.length === 0;
    $('review').replaceChildren(
      ...wrong.map((it) =>
        el(
          'details',
          { className: 'review-item' },
          el('summary', {}, it.q.question),
          el('p', {}, `Jawabanmu: ${it.q.options[it.picked!]}`),
          el('p', {}, el('strong', {}, `Jawaban benar: ${it.q.options[it.q.answer]}`)),
          box('Hint', it.q.hint),
          box('Logika jawaban', it.q.explanation),
        ),
      ),
    );

    show('result');
  }

  $('restart').addEventListener('click', () => {
    fillScope(scope.value);
    showLastScore();
    show('setup');
  });
}
