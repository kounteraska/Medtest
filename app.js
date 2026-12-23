const main = document.querySelector("main");
const file = document.querySelector("#file");
const statusText = document.querySelector("#status");
const escapeHTML = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const decks = JSON.parse(localStorage.getItem("medtest") || "null") ?? [
  {
    name: "Анатомия человека",
    demo: true,
    questions: parse(`
Сколько камер в сердце человека?
- Две
- Три
+ Четыре

Какие клетки крови переносят кислород?
+ Эритроциты
- Тромбоциты
- Лейкоциты

Какая кость самая длинная в теле человека?
- Плечевая
+ Бедренная
- Лучевая

Где происходит газообмен в лёгких?
- В трахее
- В бронхах
+ В альвеолах

Какая мышца играет основную роль при спокойном вдохе?
+ Диафрагма
- Трапециевидная
- Прямая мышца живота
`),
  },
  {
    name: "Медицинская латынь",
    demo: true,
    questions: parse(`
Как переводится «cor»?
+ Сердце
- Печень
- Глаз

Как переводится «os, ossis»?
- Кожа
+ Кость
- Кровь

Как переводится «ren»?
- Лёгкое
- Мышца
+ Почка`),
  },
];
function parse(text) {
  const questions = [];
  let current;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (!/^[+-]/.test(line)) {
      current = { title: line, answers: [], correct: [] };
      questions.push(current);
      continue;
    }
    const answer = line.slice(1).trim();
    if (!current || !answer)
      throw Error("Проверьте текст вопроса и варианта в строке «" + line + "».");
    if (line.startsWith("+")) current.correct.push(current.answers.length);
    current.answers.push(answer);
  }
  if (!questions.length) throw Error("В файле нет вопросов.");
  questions.forEach((q, i) => {
    if (q.answers.length < 2 || !q.correct.length)
      throw Error("Вопрос №" + (i + 1) + ". Нужны минимум два варианта и хотя бы один правильный ответ (+).");
  });
  return questions;
}
function save() {
  try {
    localStorage.setItem("medtest", JSON.stringify(decks));
    return true;
  } catch {
    alert(
      "Не удалось сохранить данные. Проверьте свободное место и разрешения браузера.",
    );
    return false;
  }
}
function show(html, { keepScroll = false } = {}) {
  main.innerHTML = html;
  document.body.classList.toggle("training", !!main.querySelector(".quiz"));
  if (!keepScroll) window.scrollTo(0, 0);
  const back = main.querySelector("#back");
  if (back) back.onclick = home;
}
const back = '<button id="back">‹　Мои тесты</button>';
const art = `<svg viewBox="0 0 240 200" fill="none" aria-hidden="true">
<circle cx="124" cy="106" r="90" fill="#ffffff12"/>
<g transform="rotate(-16 110 100)"><rect x="49" y="35" width="115" height="141" rx="17" fill="#c5b4ff" stroke="#e4daff" stroke-width="3"/></g>
<g transform="rotate(12 124 105)"><rect x="68" y="29" width="117" height="147" rx="16" fill="#4620ad" opacity=".3"/><rect x="68" y="23" width="117" height="147" rx="16" fill="white"/>
<path d="M92 54h46M92 77h71M92 98h57M92 119h36" stroke="#d6cbff" stroke-width="9" stroke-linecap="round"/>
<path d="M92 54h35" stroke="#855ef0" stroke-width="9" stroke-linecap="round"/></g>
<circle cx="167" cy="145" r="36" fill="#69efbd" stroke="#754be1" stroke-width="5"/>
<path d="m151 145 11 11 21-23" stroke="#31305d" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>
<path fill="#ffe582" d="m36 17 5 15 15 5-15 5-5 15-5-15-15-5 15-5zM213 80l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/></svg>`;
function home() {
  show(
    `<div class="hero">${art}<h1>Новый тест</h1><p>Загрузите DOCX или TXT и начните тренировку</p><button id="load">＋ Загрузить файл</button></div>
 <section><h2>Мои тесты</h2><button id="help">Формат файла</button></section>` +
      (decks
        .map(
          (d) =>
            `<div class="row"><button><i><svg width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="5" y="3" width="15" height="18" rx="3"/><path d="M9 8h7M9 12h7M9 16h4"/></svg></i><span><b>${escapeHTML(d.name)}</b><em>${d.demo ? "Пример · " : ""}Вопросов — ${d.questions.length}</em><em>${d.run ? (d.run.done ? "Результат — " + score(d.run) + "%" : "Продолжить · " + (d.run.index + 1) + " из " + d.run.items.length) : ""}</em></span></button><button aria-label="Действия">⋯</button></div>`,
        )
        .join("") || "<p>Здесь появятся загруженные тесты.</p>") +
      `<article class="install">
        <h2>Как установить MedTest на телефон</h2>
        <details>
          <summary>Android · Chrome</summary>
          <ol>
            <li>Откройте эту страницу в Chrome и нажмите ⋮.</li>
            <li>Выберите «Добавить на главный экран» → «Установить». В некоторых версиях сразу доступен пункт «Установить приложение».</li>
            <li>Подтвердите установку.</li>
          </ol>
        </details>
        <details>
          <summary>iPhone · Safari</summary>
          <ol>
            <li>Откройте эту страницу в Safari и нажмите «Поделиться» (квадрат со стрелкой вверх). Кнопка может быть в меню «…».</li>
            <li>Выберите «На экран Домой».</li>
            <li>Если есть переключатель «Открывать как веб-приложение», включите его. Нажмите «Добавить».</li>
          </ol>
        </details>
        <p>Для работы без интернета откройте MedTest с новой иконки при включённой сети и дождитесь надписи «Доступно офлайн».</p>
      </article>`,
  );
  document.querySelector("#load").onclick = () => file.click();
  document.querySelector("#help").onclick = help;
  main.querySelectorAll(".row").forEach((row, i) => {
    const d = decks[i];
    row.firstChild.onclick = () => (d.run ? play(d) : configure(d));
    row.lastChild.onclick = () => configure(d);
  });
}
function help() {
  show(
    back +
      `<article><h2>Документ Word (.docx)</h2>
<p>Каждый вопрос и каждый вариант пишите с новой строки. В строке «Ответ» укажите текст или номер. Несколько номеров разделите запятыми, а тексты — точками с запятой.</p>
<pre>1. Выберите кости предплечья.
1. Лучевая
2. Плечевая
3. Локтевая

Ответ: 1, 3</pre>
<a download href="example.docx">Скачать пример DOCX</a></article><article><h2>DOCX или TXT с отметками</h2><p>Отметьте каждый верный вариант плюсом, остальные минусом. Строка «Ответ» и пустые строки не нужны. Для TXT используйте UTF-8.</p><pre>Сколько камер в сердце человека?
- Две
- Три
+ Четыре</pre><a download href="example.txt">Скачать пример TXT</a></article>`,
  );
}
file.onchange = async () => {
  const f = file.files[0];
  if (!f) return;
  file.value = "";
  try {
    if (!/\.(docx|txt)$/i.test(f.name)) throw Error("Выберите DOCX или TXT.");
    const data = await f.arrayBuffer();
    const questions = /\.docx$/i.test(f.name)
      ? readWord(data)
      : parse(new TextDecoder("utf-8", { fatal: true }).decode(data));
    const d = { name: f.name.replace(/\.[^.]+$/, "") || "Мой тест", questions };
    decks.unshift(d);
    if (!save()) {
      decks.shift();
      return;
    }
    configure(d);
  } catch (e) {
    home();
    const notice = document.createElement("article");
    notice.setAttribute("role", "alert");
    notice.innerHTML = `<h2>Не удалось загрузить тест</h2><p></p>
      <p>Если файл в iCloud, скачайте его в «Файлы» и выберите снова. На iPhone откройте MedTest в Safari.</p>
      <button>Выбрать файл снова</button>`;
    notice.querySelector("p").textContent = e.name === "NotReadableError" || e.name === "NotFoundError"
      ? "Файл недоступен на устройстве." : e.message;
    notice.querySelector("button").onclick = () => file.click();
    main.prepend(notice);
  }
};
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function configure(d) {
  const n = d.questions.length;
  show(
    back +
      `<article><h2>${escapeHTML(d.name)}</h2><form>
 <label>Вопросов из ${n}<input name="count" type="number" min="1" max="${n}" required value="${n}"></label>
 <label>Перемешать вопросы<input name="mix" type="checkbox" checked></label>
 <label>Перемешать ответы<input name="options" type="checkbox" checked></label>
 <button class="primary">Начать тренировку</button></form></article><button id="remove">Удалить тест</button>`,
  );
  main.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    if (
      d.run &&
      !d.run.done &&
      !confirm("Начать заново? Текущая попытка будет удалена.")
    )
      return;
    const fields = e.target.elements;
    const ids = d.questions.map((_, i) => i);
    if (fields.mix.checked) shuffle(ids);
    start(d, ids.slice(0, +fields.count.value), fields.options.checked);
  };
  document.querySelector("#remove").onclick = () => {
    if (confirm("Удалить тест «" + d.name + "» и его результаты?")) {
      decks.splice(decks.indexOf(d), 1);
      save();
      home();
    }
  };
}
function start(d, ids, mix) {
  const items = ids.map((id) => {
    const order = d.questions[id].answers.map((_, i) => i);
    return { id, order: mix ? shuffle(order) : order };
  });
  d.run = { items, index: 0, mix };
  save();
  play(d);
}
// Old saved attempts and TXT files use scalar indices.
const indices = (value) => (Array.isArray(value) ? value : [value]);
function isCorrect(item, q) {
  const chosen = indices(item.choice),
    expected = indices(q.correct);
  return (
    chosen.length === expected.length &&
    expected.every((i) => chosen.includes(i))
  );
}
const errors = (d) =>
  d.run.items.filter((item) => !isCorrect(item, d.questions[item.id]));
const score = (r) => Math.round((100 * r.correct) / r.items.length);
function play(d, options) {
  const r = d.run;
  if (r.done) {
    const wrong = errors(d);
    show(
      back +
        `<article><h2>${escapeHTML(d.name)}</h2><h1>${score(r)}%</h1><p>Всего — ${r.items.length} · Верно — ${r.correct} · Ошибок — ${wrong.length}</p>
  ${wrong.length ? '<button class="primary" id="retry">Повторить ошибки (' + wrong.length + ")</button>" : ""}
  <button id="again">Новая тренировка</button></article>`,
    );
    if (wrong.length)
      document.querySelector("#retry").onclick = () =>
        start(
          d,
          wrong.map((x) => x.id),
          r.mix,
        );
    document.querySelector("#again").onclick = () => configure(d);
    return;
  }
  const item = r.items[r.index],
    q = d.questions[item.id];
  const answered = item.choice !== undefined;
  const checkedCount = r.index + Number(answered);
  const correctCount = r.items.slice(0, checkedCount)
    .filter(entry => isCorrect(entry, d.questions[entry.id])).length;
  const accuracy = checkedCount ? Math.round(100 * correctCount / checkedCount) + "%" : "—";
  const expected = indices(q.correct);
  const multi = expected.length > 1;
  const selected = answered ? indices(item.choice) : item.pending || [];
  const feedback = isCorrect(item, q)
    ? "Верно!"
    : "Ошибка. Верные отмечены ✓";
  show(
    `<article class="quiz">
 <div class="quiz-top">${back}<span>Вопрос ${r.index + 1} из ${r.items.length}</span></div>
 <div class="stats" role="status">
   <span>Верно <strong>${correctCount}</strong></span>
   <span>Ошибок <strong>${checkedCount - correctCount}</strong></span>
   <span>Точность <strong>${accuracy}</strong></span>
 </div>
 <small>Проверено ${checkedCount} из ${r.items.length}</small>
 <progress aria-label="Проверено вопросов" value="${checkedCount}" max="${r.items.length}"></progress>
 <h2>${escapeHTML(q.title)}</h2>
 ${multi ? "<p>Выберите несколько вариантов</p>" : ""}` +
      item.order
        .map((i) => {
          const checked = selected.includes(i);
          const mark = !answered
            ? ""
            : expected.includes(i)
              ? "good"
              : checked
                ? "bad"
                : "";
          return `<label class="answer ${mark}">
  <input type="${multi ? "checkbox" : "radio"}" name="answer" value="${i}" ${checked ? "checked" : ""} ${answered ? "disabled" : ""}>
  <span>${mark === "good" ? "✓ " : mark === "bad" ? "✗ " : ""}${escapeHTML(q.answers[i])}</span></label>`;
        })
        .join("") +
      '<div class="quiz-actions">' +
      (answered
        ? `<strong role="status" class="${isCorrect(item,q) ? "good" : "bad"}">${feedback}</strong><button class="primary">${r.index === r.items.length - 1 ? "Результат" : "Дальше →"}</button>`
        : `<button class="primary" ${selected.length ? "" : "disabled"}>Проверить</button>`) +
      "</div></article>",
    options,
  );
  if (!answered) {
    const check = main.querySelector(".primary");
    for (const field of main.querySelectorAll(".answer input"))
      field.onchange = () => {
        item.pending = Array.from(
          main.querySelectorAll(".answer input:checked"),
          (el) => Number(el.value),
        );
        check.disabled = !item.pending.length;
        save();
      };
    check.onclick = () => {
      item.choice = item.pending;
      delete item.pending;
      save();
      play(d, { keepScroll: true });
    };
    return;
  }
  if (answered)
    main.querySelector(".primary").onclick = () => {
      if (++r.index === r.items.length) {
        r.done = true;
        r.correct = r.items.length - errors(d).length;
      }
      save();
      play(d);
    };
}
home();
async function offline() {
  try {
    const reg = await navigator.serviceWorker.register("./sw.js");
    const worker = reg.installing;
    if (worker)
      worker.onstatechange = () => {
        if (worker.state === "redundant")
          statusText.textContent = "Офлайн недоступен";
      };
    await navigator.serviceWorker.ready;
    statusText.textContent = "Доступно офлайн";
    statusText.className = "ready";
  } catch {
    statusText.textContent = "Офлайн недоступен";
  }
}
offline();

async function downloadUpdate() {
  const reg = await navigator.serviceWorker.getRegistration();
  if (!reg) throw Error("No service worker");
  await reg.update();
  const worker = reg.installing || reg.waiting || reg.active;
  if (!worker) throw Error("No active worker");
  if (worker.state !== "activated") {
    await new Promise((resolve, reject) => {
      function check() {
        if (worker.state === "installed") worker.postMessage("activate");
        if (worker.state === "activated") resolve();
        if (worker.state === "redundant") reject();
      }
      worker.addEventListener("statechange", check);
      check();
    });
    return;
  }
  // Also fetch changes deployed without a new service worker version.
  await new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    channel.port1.onmessage = event => {
      channel.port1.close();
      if (event.data) resolve();
      else reject();
    };
    worker.postMessage("refresh", [channel.port2]);
  });
}

let updating = false;
async function refreshApp() {
  if (updating) return;
  updating = true;
  const message = document.createElement("div");
  message.className = "update-notice";
  message.setAttribute("role", "status");
  message.textContent = "Загружаем обновления…";
  document.body.append(message);
  let timer;
  try {
    await Promise.race([
      downloadUpdate(),
      new Promise((_, reject) => { timer = setTimeout(reject, 30000); }),
    ]);
    location.reload();
  } catch {
    message.textContent = "Обновление не удалось. Проверьте подключение и повторите.";
    setTimeout(() => message.remove(), 4000);
    updating = false;
  } finally {
    clearTimeout(timer);
  }
}

let corner, taps = 0, firstTap = 0;
for (const side of ["left", "right"]) {
  const zone = document.createElement("div");
  zone.className = "update-corner";
  zone.style[side] = "0";
  zone.onclick = () => {
    const now = performance.now();
    if (!taps || corner !== side || now - firstTap > 3000) {
      taps = 0;
      corner = side;
      firstTap = now;
    }
    if (++taps === 5) {
      taps = 0;
      refreshApp();
    }
  };
  document.body.append(zone);
}
