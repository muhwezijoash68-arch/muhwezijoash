import { AcademyState, PlaygroundPayload } from '../types';

export const ASSETS = {
  heroFeature: '/assets/aistudio/1797140599986_b612caab.jpg',
  trackProgramming: '/src/assets/images/track_programming_craft_1797137709821.jpg',
  trackWebsites: '/src/assets/images/track_website_portfolios_1797137710069.jpg',
  instructorPortrait: '/assets/aistudio/1796323079565_e3371354.jpg',
};

export interface PlaygroundPreset {
  id: string;
  title: string;
  trackLabel: string;
  description: string;
  payload: PlaygroundPayload;
}

export const PLAYGROUND_PRESETS: PlaygroundPreset[] = [
  {
    id: 'preset-counter',
    title: 'Interactive Counter App',
    trackLabel: 'Programming',
    description: 'Practice state updates, event listeners, and DOM manipulation in vanilla JavaScript.',
    payload: {
      html: `<main class="card">
  <p class="eyebrow">Practice Lab</p>
  <h1>Session Rep Counter</h1>
  <p class="count" id="countValue">0</p>
  <div class="actions">
    <button id="decBtn" type="button">-1</button>
    <button id="resetBtn" type="button">Reset</button>
    <button id="incBtn" type="button" class="primary">+1 Rep</button>
  </div>
</main>`,
      css: `* { box-sizing: border-box; }
body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #090b0e;
  color: #f1f5f9;
  font-family: system-ui, -apple-system, sans-serif;
}
.card {
  width: min(360px, 90vw);
  padding: 28px;
  border-radius: 14px;
  background: #11151b;
  border: 1px solid #222935;
  text-align: center;
}
.eyebrow {
  margin: 0 0 6px;
  font-size: 12px;
  color: #94a3b8;
}
h1 {
  margin: 0;
  font-size: 20px;
}
.count {
  margin: 22px 0;
  font-size: 56px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: #e5a93b;
}
.actions {
  display: flex;
  gap: 10px;
  justify-content: center;
}
button {
  padding: 10px 16px;
  border-radius: 8px;
  border: 1px solid #2c3545;
  background: #171c24;
  color: #f1f5f9;
  font-weight: 600;
  cursor: pointer;
}
button.primary {
  background: #e5a93b;
  color: #090b0e;
  border-color: #e5a93b;
}`,
      js: `let count = 0;
const display = document.getElementById('countValue');
const incBtn = document.getElementById('incBtn');
const decBtn = document.getElementById('decBtn');
const resetBtn = document.getElementById('resetBtn');

function render() {
  display.textContent = String(count);
  console.log('Counter updated to:', count);
}

incBtn.addEventListener('click', () => { count += 1; render(); });
decBtn.addEventListener('click', () => { count = Math.max(0, count - 1); render(); });
resetBtn.addEventListener('click', () => { count = 0; render(); });`,
    },
  },
  {
    id: 'preset-portfolio',
    title: 'Responsive Portfolio Card',
    trackLabel: 'Websites & Portfolios',
    description: 'Build an editorial case-study showcase card using CSS Grid and clean typographic hierarchy.',
    payload: {
      html: `<section class="portfolio-wrap">
  <header class="intro">
    <p class="kicker">Student Showcase</p>
    <h1>Selected Website Projects</h1>
  </header>
  <div class="grid">
    <article class="project">
      <div class="thumb">01</div>
      <h2>Kampala Roast Co.</h2>
      <p>Single-page coffee roastery storefront with origin notes and wholesale inquiry form.</p>
      <a href="#preview" class="link" onclick="console.log('Opened Kampala Roast case study'); return false;">View Case Study</a>
    </article>
    <article class="project">
      <div class="thumb">02</div>
      <h2>Nile Architecture</h2>
      <p>Minimalist residential portfolio built on a 12-column CSS grid with responsive gallery.</p>
      <a href="#preview" class="link" onclick="console.log('Opened Nile Architecture case study'); return false;">View Case Study</a>
    </article>
  </div>
</section>`,
      css: `body {
  margin: 0;
  padding: 28px;
  background: #0b0e13;
  color: #f1f5f9;
  font-family: system-ui, -apple-system, sans-serif;
}
.portfolio-wrap { max-width: 760px; margin: 0 auto; }
.kicker { margin: 0 0 6px; font-size: 13px; color: #e5a93b; }
h1 { margin: 0 0 24px; font-size: 28px; letter-spacing: -0.02em; }
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 18px;
}
.project {
  padding: 20px;
  border-radius: 12px;
  background: #121720;
  border: 1px solid #222a38;
}
.thumb {
  height: 110px;
  border-radius: 8px;
  background: linear-gradient(135deg, #1b2230, #12161f);
  display: grid;
  place-items: center;
  font-size: 26px;
  font-weight: 700;
  color: #e5a93b;
  margin-bottom: 16px;
}
h2 { margin: 0 0 8px; font-size: 18px; }
p { margin: 0 0 14px; font-size: 14px; line-height: 1.55; color: #94a3b8; }
.link {
  color: #f1f5f9;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  border-bottom: 1px solid #e5a93b;
  padding-bottom: 2px;
}`,
      js: `console.log('Portfolio grid ready — try resizing the viewport width!');`,
    },
  },
  {
    id: 'preset-tasks',
    title: 'Interactive Study Checklist',
    trackLabel: 'Programming',
    description: 'Manage arrays, render dynamic lists, and persist item toggles cleanly in JavaScript.',
    payload: {
      html: `<div class="app">
  <h1>Lesson Checklist</h1>
  <form id="taskForm" class="row">
    <input id="taskInput" type="text" placeholder="Add a coding goal..." required />
    <button type="submit">Add</button>
  </form>
  <ul id="taskList"></ul>
</div>`,
      css: `body {
  margin: 0;
  padding: 28px;
  background: #090b0e;
  color: #f1f5f9;
  font-family: system-ui, -apple-system, sans-serif;
}
.app { max-width: 440px; margin: 0 auto; }
h1 { font-size: 22px; margin-bottom: 16px; }
.row { display: flex; gap: 8px; margin-bottom: 18px; }
input {
  flex: 1;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid #262f3e;
  background: #11151b;
  color: #f1f5f9;
}
button {
  padding: 10px 16px;
  border-radius: 8px;
  border: none;
  background: #e5a93b;
  color: #090b0e;
  font-weight: 600;
  cursor: pointer;
}
ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; }
li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 14px;
  border-radius: 8px;
  background: #11151b;
  border: 1px solid #222935;
  cursor: pointer;
}
li.done span { text-decoration: line-through; color: #64748b; }`,
      js: `const tasks = [
  { text: 'Write semantic HTML structure', done: true },
  { text: 'Build a responsive grid layout', done: false },
];
const list = document.getElementById('taskList');
const form = document.getElementById('taskForm');
const input = document.getElementById('taskInput');

function render() {
  list.innerHTML = '';
  tasks.forEach((task, idx) => {
    const li = document.createElement('li');
    if (task.done) li.className = 'done';
    li.innerHTML = '<span>' + task.text + '</span><small>' + (task.done ? 'Done' : 'Open') + '</small>';
    li.onclick = () => {
      tasks[idx].done = !tasks[idx].done;
      render();
    };
    list.appendChild(li);
  });
}

form.onsubmit = (e) => {
  e.preventDefault();
  if (!input.value.trim()) return;
  tasks.push({ text: input.value.trim(), done: false });
  console.log('Added task:', input.value.trim());
  input.value = '';
  render();
};

render();`,
    },
  },
];

export const INITIAL_ACADEMY_STATE: AcademyState = {
  version: 1,
  profile: {
    schoolName: 'Joat Wix',
    instructorName: 'Joash Muhwezi',
    instructorRole: 'Founder & Lead Instructor',
    instructorBio:
      'I built Joat Wix so anyone—from first-time learners to self-taught builders—can learn how real software and polished websites are crafted step by step. Every lesson pairs plain-language explanation with live code you can edit right in your browser.',
    heroHeadline: 'Learn how to program and build websites that stand out.',
    heroSubheadline:
      'Structured video and written lessons, an instant browser code playground, graded quizzes, and completion certificates—taught directly from the Joat Wix studio.',
    schoolNotice: 'Open browser preview — all progress, quizzes, and Studio edits save locally on your device.',
    contactEmail: 'muhwezijoash68@gmail.com',
  },
  courses: [
    {
      id: 'course-prog-foundations',
      title: 'Programming Logic with JavaScript',
      track: 'programming',
      level: 'Beginner',
      summary:
        'Start from zero. Master variables, conditions, loops, and functions by writing small working programs right inside the browser.',
      coverImage: ASSETS.trackProgramming,
      status: 'published',
      lessons: [
        {
          id: 'lesson-js-variables',
          title: 'Variables, Values & Mental Models',
          summary: 'How computers store information in named labels using const and let, and how to inspect outputs.',
          durationMinutes: 14,
          chapters: [
            {
              id: 'ch-1',
              title: 'What is a variable?',
              timestampSec: 0,
              caption: 'Think of a variable as a labeled drawer holding a piece of data—text, numbers, or true/false flags.',
              codeSnippet: `const schoolName = "Joat Wix";\nlet completedLessons = 1;\nconsole.log(schoolName, completedLessons);`,
            },
            {
              id: 'ch-2',
              title: 'Choosing const vs. let',
              timestampSec: 45,
              caption: 'Use const by default when a value stays fixed, and switch to let only when you intend to reassign it.',
              codeSnippet: `const passingScore = 70;\nlet currentScore = 65;\ncurrentScore = 85; // allowed with let`,
            },
            {
              id: 'ch-3',
              title: 'Combining strings cleanly',
              timestampSec: 95,
              caption: 'Template literals using backticks let you blend text and live variables without clumsy plus signs.',
              codeSnippet: `const student = "Amina";\nconst greeting = \`Welcome to \${schoolName}, \${student}!\`;\nconsole.log(greeting);`,
            },
          ],
          sections: [
            {
              id: 'sec-1',
              heading: 'Storing state with const and let',
              body: 'Every program works by remembering values and transforming them. In modern JavaScript, `const` declares a binding that cannot be reassigned later, while `let` creates a binding you plan to update—such as a score counter or active page number.',
              codeLabel: 'variables.js',
              code: `const track = "How to Program";\nlet lessonsCompleted = 0;\n\nlessonsCompleted = lessonsCompleted + 1;\nconsole.log(\`\${track}: \${lessonsCompleted} finished\`);`,
            },
            {
              id: 'sec-2',
              heading: 'Primitive data types you will use daily',
              body: 'Start by getting comfortable with three core types: Strings (text wrapped in quotes), Numbers (integers and decimals without quotes), and Booleans (`true` or `false` switches that drive decisions in your app).',
              codeLabel: 'types.js',
              code: `const courseTitle = "Programming Logic"; // String\nconst lessonCount = 3;                 // Number\nconst isPublished = true;              // Boolean`,
            },
          ],
          keyTakeaways: [
            'Default to const so values cannot change accidentally.',
            'Use let for counters, timers, and values that update over time.',
            'Wrap template literals in backticks (`...`) to embed ${variables} cleanly.',
          ],
          starterCode: {
            html: `<div class="panel">
  <h2>Student Badge Generator</h2>
  <p id="badgeOutput">Loading...</p>
</div>`,
            css: `body { background: #090b0e; color: #f1f5f9; font-family: system-ui, sans-serif; padding: 24px; }
.panel { background: #11151b; border: 1px solid #222935; border-radius: 12px; padding: 20px; max-width: 420px; }
h2 { margin: 0 0 8px; font-size: 18px; color: #e5a93b; }
p { margin: 0; font-size: 15px; line-height: 1.5; }`,
            js: `const school = "Joat Wix";
let studentName = "New Learner";
let lessonsFinished = 1;

const message = \`\${studentName} has completed \${lessonsFinished} lesson at \${school}.\`;
document.getElementById("badgeOutput").textContent = message;
console.log(message);`,
          },
          quiz: [
            {
              id: 'q-var-1',
              prompt: 'Which keyword should you choose by default when declaring a value that will not be reassigned?',
              options: ['var', 'const', 'let', 'static'],
              correctIndex: 1,
              explanation: 'Using const by default prevents accidental reassignment and signals clear intent to anyone reading your code.',
            },
            {
              id: 'q-var-2',
              prompt: 'What characters wrap a JavaScript template literal so you can embed ${variable} inside text?',
              options: ['Single quotes', 'Double quotes', 'Backticks (`)', 'Square brackets'],
              correctIndex: 2,
              explanation: 'Backticks enable template literals, allowing clean multi-line strings and ${expression} interpolation.',
            },
            {
              id: 'q-var-3',
              prompt: 'What data type is the value true without quotes?',
              options: ['String', 'Number', 'Boolean', 'Array'],
              correctIndex: 2,
              explanation: 'Unquoted true and false are Boolean values used for conditions and toggles.',
            },
          ],
        },
        {
          id: 'lesson-js-conditions',
          title: 'Decisions, Comparisons & Loops',
          summary: 'Make your programs respond intelligently using if/else branches and repeat work cleanly with loops.',
          durationMinutes: 18,
          chapters: [
            {
              id: 'ch-1',
              title: 'Comparing values strictly',
              timestampSec: 0,
              caption: 'Always prefer === over == so JavaScript checks both value and data type without surprise conversions.',
              codeSnippet: `const score = 85;\nif (score >= 70) {\n  console.log("Passed quiz!");\n}`,
            },
            {
              id: 'ch-2',
              title: 'Repeating work with for...of',
              timestampSec: 55,
              caption: 'Instead of copying the same line five times, iterate over an array of items in one clean block.',
              codeSnippet: `const topics = ["HTML", "CSS", "JavaScript"];\nfor (const topic of topics) {\n  console.log("Learning:", topic);\n}`,
            },
          ],
          sections: [
            {
              id: 'sec-1',
              heading: 'Branching logic with if and else',
              body: 'Conditions let your code choose different paths depending on user input or progress. Pair strict equality (`===`) and comparison operators (`>=`, `<`) with clear `if / else` blocks.',
              codeLabel: 'gradeCheck.js',
              code: `const score = 78;\nif (score >= 70) {\n  console.log("Certificate unlocked");\n} else {\n  console.log("Review lesson and try again");\n}`,
            },
            {
              id: 'sec-2',
              heading: 'Looping through lists of data',
              body: 'Arrays hold ordered lists of items—like lessons in a course. A `for...of` loop visits every item once so you can render cards, sum totals, or filter matching entries.',
              codeLabel: 'loops.js',
              code: `const durations = [14, 18, 22];\nlet totalMinutes = 0;\nfor (const mins of durations) {\n  totalMinutes += mins;\n}\nconsole.log("Course length:", totalMinutes, "min");`,
            },
          ],
          keyTakeaways: [
            'Use === for strict comparisons instead of ==.',
            'for...of loops give a readable way to process every element in an array.',
            'Keep conditions flat and descriptive so another developer can scan them in seconds.',
          ],
          starterCode: {
            html: `<div class="box">
  <h2>Quiz Score Evaluator</h2>
  <ul id="results"></ul>
</div>`,
            css: `body { background: #090b0e; color: #f1f5f9; font-family: system-ui, sans-serif; padding: 24px; }
.box { background: #11151b; border: 1px solid #222935; border-radius: 12px; padding: 20px; max-width: 420px; }
ul { padding-left: 18px; line-height: 1.8; }`,
            js: `const scores = [55, 72, 91, 68];
const list = document.getElementById("results");

for (const score of scores) {
  const status = score >= 70 ? "Passed" : "Needs Review";
  const item = document.createElement("li");
  item.textContent = \`Score \${score}% — \${status}\`;
  list.appendChild(item);
}
console.log("Evaluated", scores.length, "attempts");`,
          },
          quiz: [
            {
              id: 'q-cond-1',
              prompt: 'Why is === preferred over == in JavaScript?',
              options: [
                'It runs faster on mobile phones only',
                'It checks both value and type without implicit coercion',
                'It is required for loops',
                'It automatically converts strings to numbers',
              ],
              correctIndex: 1,
              explanation: 'Strict equality (===) avoids subtle bugs caused by JavaScript silently converting types like "5" == 5.',
            },
            {
              id: 'q-cond-2',
              prompt: 'Which loop gives you direct access to each item inside an array without manually managing an index variable?',
              options: ['for...of', 'while(true)', 'switch', 'break'],
              correctIndex: 0,
              explanation: 'for...of iterates directly over iterable values such as arrays.',
            },
            {
              id: 'q-cond-3',
              prompt: 'If score is 70, what does the condition (score >= 70) evaluate to?',
              options: ['false', 'undefined', 'true', '70'],
              correctIndex: 2,
              explanation: 'The >= operator checks greater than or equal to, so 70 >= 70 is true.',
            },
          ],
        },
        {
          id: 'lesson-js-functions',
          title: 'Functions & Reusable Building Blocks',
          summary: 'Package repeated logic into clean functions with inputs, return values, and predictable behavior.',
          durationMinutes: 16,
          chapters: [
            {
              id: 'ch-1',
              title: 'Inputs and Return Values',
              timestampSec: 0,
              caption: 'A function takes parameters in, runs focused steps, and hands back a result with return.',
              codeSnippet: `function formatDuration(mins) {\n  return \`\${mins} min read\`;\n}`,
            },
            {
              id: 'ch-2',
              title: 'Composing small helpers',
              timestampSec: 60,
              caption: 'Small, single-purpose functions make larger applications easy to test and maintain.',
              codeSnippet: `const calcPercent = (done, total) => Math.round((done / total) * 100);`,
            },
          ],
          sections: [
            {
              id: 'sec-1',
              heading: 'Writing clear, predictable functions',
              body: 'Whenever you notice yourself repeating a calculation or formatting step, extract it into a named function. Give functions action-oriented names like `calculateProgress` or `formatEmail`.',
              codeLabel: 'helpers.js',
              code: `function calculateProgress(completed, total) {\n  if (total === 0) return 0;\n  return Math.round((completed / total) * 100);\n}\n\nconsole.log(calculateProgress(2, 3) + "%");`,
            },
          ],
          keyTakeaways: [
            'Guard against edge cases (like dividing by zero) at the top of a function.',
            'Return values rather than hardcoding DOM writes inside math helpers.',
            'Arrow functions keep short inline callbacks concise.',
          ],
          starterCode: {
            html: `<div class="card">
  <h2>Progress Calculator</h2>
  <p id="summary"></p>
</div>`,
            css: `body { background: #090b0e; color: #f1f5f9; font-family: system-ui, sans-serif; padding: 24px; }
.card { background: #11151b; border: 1px solid #222935; border-radius: 12px; padding: 20px; max-width: 420px; }`,
            js: `function calculateProgress(done, total) {
  if (total <= 0) return 0;
  return Math.round((done / total) * 100);
}

const pct = calculateProgress(2, 3);
document.getElementById("summary").textContent = \`Course completion: \${pct}%\`;
console.log("Calculated completion:", pct + "%");`,
          },
          quiz: [
            {
              id: 'q-fn-1',
              prompt: 'What keyword sends a computed value back to the code that called a function?',
              options: ['send', 'output', 'return', 'break'],
              correctIndex: 2,
              explanation: 'The return statement ends function execution and specifies the value returned to the caller.',
            },
            {
              id: 'q-fn-2',
              prompt: 'Why check if total === 0 before dividing completed / total?',
              options: [
                'To prevent NaN or Infinity errors when a course has zero lessons',
                'Because JavaScript cannot multiply zero',
                'To convert percentages into strings',
                'It is optional syntax sugar',
              ],
              correctIndex: 0,
              explanation: 'Guarding against division by zero prevents Infinity or NaN from appearing in your UI.',
            },
          ],
        },
      ],
    },
    {
      id: 'course-web-dom',
      title: 'Interactive DOM & Browser Apps',
      track: 'programming',
      level: 'Intermediate',
      summary:
        'Connect JavaScript to live web pages. Query elements, handle clicks and forms, and update interfaces without page reloads.',
      coverImage: ASSETS.trackProgramming,
      status: 'published',
      lessons: [
        {
          id: 'lesson-dom-events',
          title: 'Selecting Elements & Event Listeners',
          summary: 'Wire buttons, inputs, and keyboard actions directly to JavaScript state changes.',
          durationMinutes: 19,
          chapters: [
            {
              id: 'ch-1',
              title: 'Querying the DOM tree',
              timestampSec: 0,
              caption: 'Use document.querySelector to grab any HTML element using standard CSS selectors.',
              codeSnippet: `const btn = document.querySelector('#saveBtn');`,
            },
            {
              id: 'ch-2',
              title: 'Listening for user actions',
              timestampSec: 50,
              caption: 'Attach addEventListener("click", handler) so your app reacts the instant a learner clicks.',
              codeSnippet: `btn.addEventListener('click', () => {\n  console.log('Saved!');\n});`,
            },
          ],
          sections: [
            {
              id: 'sec-1',
              heading: 'From static HTML to reactive UI',
              body: 'The browser turns your HTML into a live tree called the Document Object Model (DOM). By pairing `querySelector` with `addEventListener`, your JavaScript can listen for clicks, form submissions, and typing.',
              codeLabel: 'events.js',
              code: `const form = document.querySelector('#subscribeForm');\nform.addEventListener('submit', (event) => {\n  event.preventDefault();\n  console.log('Handled without reloading page');\n});`,
            },
          ],
          keyTakeaways: [
            'Call event.preventDefault() inside form submit handlers to avoid full page reloads.',
            'Prefer textContent over innerHTML when inserting user-provided strings.',
            'Keep DOM updates grouped inside a single render function.',
          ],
          starterCode: {
            html: `<div class="wrap">
  <h2>Live Greeting Preview</h2>
  <input id="nameInput" placeholder="Type your name..." value="Joash" />
  <p id="preview"></p>
</div>`,
            css: `body { background: #090b0e; color: #f1f5f9; font-family: system-ui, sans-serif; padding: 24px; }
.wrap { max-width: 420px; background: #11151b; border: 1px solid #222935; padding: 20px; border-radius: 12px; }
input { width: 100%; padding: 10px; border-radius: 8px; border: 1px solid #2b3444; background: #090b0e; color: #fff; margin: 10px 0; }`,
            js: `const input = document.getElementById('nameInput');
const preview = document.getElementById('preview');

function update() {
  const name = input.value.trim() || 'Developer';
  preview.textContent = \`Hello, \${name}! Welcome to DOM scripting.\`;
}

input.addEventListener('input', update);
update();`,
          },
          quiz: [
            {
              id: 'q-dom-1',
              prompt: 'Why should you use textContent instead of innerHTML when displaying text typed by a user?',
              options: [
                'textContent automatically translates languages',
                'textContent prevents raw HTML/script injection (XSS)',
                'innerHTML only works on buttons',
                'textContent adds bold styling automatically',
              ],
              correctIndex: 1,
              explanation: 'textContent inserts plain text safely without parsing HTML tags or executing scripts.',
            },
            {
              id: 'q-dom-2',
              prompt: 'What does event.preventDefault() do inside a form submit listener?',
              options: [
                'Clears all form inputs',
                'Stops the browser from reloading or navigating the page',
                'Deletes the form element',
                'Disables the submit button permanently',
              ],
              correctIndex: 1,
              explanation: 'Calling preventDefault() lets your JavaScript validate and handle the form smoothly in place.',
            },
          ],
        },
        {
          id: 'lesson-dom-arrays',
          title: 'Array Methods: Map, Filter & Reduce',
          summary: 'Transform collections of courses, subscribers, or tasks cleanly using functional array methods.',
          durationMinutes: 20,
          chapters: [
            {
              id: 'ch-1',
              title: 'Filtering matching items',
              timestampSec: 0,
              caption: 'Use .filter() to return a fresh array containing only items that pass a test.',
              codeSnippet: `const beginner = courses.filter(c => c.level === 'Beginner');`,
            },
            {
              id: 'ch-2',
              title: 'Transforming items with .map()',
              timestampSec: 65,
              caption: 'Use .map() to convert each raw object into a clean summary or UI element.',
              codeSnippet: `const titles = courses.map(c => c.title);`,
            },
          ],
          sections: [
            {
              id: 'sec-1',
              heading: 'Non-destructive data pipelines',
              body: 'Modern JavaScript interfaces rely heavily on `.filter()`, `.map()`, and `.reduce()`. Because they return new arrays instead of mutating the original list, your UI state stays predictable.',
              codeLabel: 'catalogFilter.js',
              code: `const courses = [\n  { title: 'JS Logic', track: 'programming', mins: 48 },\n  { title: 'Portfolio Grid', track: 'websites', mins: 42 }\n];\nconst webOnly = courses.filter(c => c.track === 'websites');`,
            },
          ],
          keyTakeaways: [
            '.filter() keeps items where the callback returns true.',
            '.map() creates a 1-to-1 transformed array of the same length.',
            '.reduce() collapses a list into a single summary value like total minutes.',
          ],
          starterCode: {
            html: `<div class="panel">
  <h2>Published Courses Summary</h2>
  <p id="stats"></p>
  <ul id="titles"></ul>
</div>`,
            css: `body { background: #090b0e; color: #f1f5f9; font-family: system-ui, sans-serif; padding: 24px; }
.panel { background: #11151b; border: 1px solid #222935; padding: 20px; border-radius: 12px; max-width: 440px; }`,
            js: `const catalog = [
  { title: 'JS Logic', published: true, mins: 48 },
  { title: 'Portfolio Grids', published: true, mins: 42 },
  { title: 'Draft Workshop', published: false, mins: 30 }
];

const live = catalog.filter(c => c.published);
const totalMins = live.reduce((sum, c) => sum + c.mins, 0);

document.getElementById('stats').textContent = \`\${live.length} live courses · \${totalMins} total mins\`;
const ul = document.getElementById('titles');
live.map(c => c.title).forEach(title => {
  const li = document.createElement('li');
  li.textContent = title;
  ul.appendChild(li);
});`,
          },
          quiz: [
            {
              id: 'q-arr-1',
              prompt: 'Which method returns a single aggregated number—like total lesson minutes—from an array?',
              options: ['.map()', '.filter()', '.reduce()', '.slice()'],
              correctIndex: 2,
              explanation: '.reduce() accumulates array items step-by-step into a single summary output.',
            },
            {
              id: 'q-arr-2',
              prompt: 'If an array has 5 items, how many items will .map() return?',
              options: ['Always 1', 'Always 5', 'Between 0 and 5', '0'],
              correctIndex: 1,
              explanation: '.map() transforms every element 1-to-1, producing a new array with the exact same length.',
            },
          ],
        },
        {
          id: 'lesson-dom-storage',
          title: 'Saving State with localStorage',
          summary: 'Persist learner preferences and progress across browser refreshes using JSON serialization.',
          durationMinutes: 15,
          chapters: [
            {
              id: 'ch-1',
              title: 'Serializing with JSON.stringify',
              timestampSec: 0,
              caption: 'localStorage stores text strings, so convert JavaScript objects using JSON.stringify before saving.',
              codeSnippet: `localStorage.setItem('profile', JSON.stringify({ name: 'Amina' }));`,
            },
          ],
          sections: [
            {
              id: 'sec-1',
              heading: 'Safe reading and writing',
              body: 'Always wrap `JSON.parse()` inside a `try/catch` block when reading from storage so corrupted data never crashes your application.',
              codeLabel: 'storage.js',
              code: `function loadNotes() {\n  try {\n    return JSON.parse(localStorage.getItem('notes') || '[]');\n  } catch {\n    return [];\n  }\n}`,
            },
          ],
          keyTakeaways: [
            'Convert objects to strings with JSON.stringify before calling setItem.',
            'Always wrap JSON.parse in try/catch with a clean fallback value.',
          ],
          starterCode: {
            html: `<div class="panel">
  <h2>JSON Serialization Demo</h2>
  <pre id="out"></pre>
</div>`,
            css: `body { background: #090b0e; color: #f1f5f9; font-family: system-ui, sans-serif; padding: 24px; }
.panel { background: #11151b; border: 1px solid #222935; padding: 20px; border-radius: 12px; }
pre { color: #e5a93b; }`,
            js: `const state = { track: "Programming", completed: 3 };
const serialized = JSON.stringify(state, null, 2);
const parsed = JSON.parse(serialized);
document.getElementById('out').textContent = serialized;
console.log('Restored track:', parsed.track);`,
          },
          quiz: [
            {
              id: 'q-st-1',
              prompt: 'Why do we call JSON.stringify() before storing an object in localStorage?',
              options: [
                'Because localStorage only stores string values',
                'To encrypt passwords automatically',
                'To compress images',
                'Because arrays cannot exist in JavaScript',
              ],
              correctIndex: 0,
              explanation: 'Web Storage APIs store key/value pairs strictly as strings.',
            },
          ],
        },
      ],
    },
    {
      id: 'course-prog-architecture',
      title: 'Clean Code & Debugging Habits',
      track: 'programming',
      level: 'Intermediate',
      summary:
        'Learn how experienced developers read stack traces, isolate bugs quickly, and structure projects so they stay easy to change.',
      coverImage: ASSETS.trackProgramming,
      status: 'published',
      lessons: [
        {
          id: 'lesson-dbg-console',
          title: 'Reading Errors & Isolating Bugs',
          summary: 'Turn cryptic red console messages into clear clues you can solve in minutes.',
          durationMinutes: 15,
          chapters: [
            {
              id: 'ch-1',
              title: 'Anatomy of a stack trace',
              timestampSec: 0,
              caption: 'Read the error type, the plain message, and the exact line number where execution stopped.',
              codeSnippet: `try {\n  JSON.parse("{broken}");\n} catch (err) {\n  console.error("Caught:", err.message);\n}`,
            },
          ],
          sections: [
            {
              id: 'sec-1',
              heading: 'Reproduce, narrow down, verify',
              body: 'Great debugging is calm detective work. Reproduce the bug reliably, narrow down the failing line with targeted `console.log` checkpoints or `try/catch`, fix the root cause, and test edge cases.',
              codeLabel: 'debug.js',
              code: `function safeDivide(a, b) {\n  if (b === 0) {\n    console.warn('Attempted division by zero');\n    return 0;\n  }\n  return a / b;\n}`,
            },
          ],
          keyTakeaways: [
            'Read the first line of an error message carefully before editing code.',
            'Handle expected errors explicitly with guard clauses and try/catch.',
          ],
          starterCode: {
            html: `<div class="card"><h2>Defensive Helper Check</h2><p id="res"></p></div>`,
            css: `body { background: #090b0e; color: #f1f5f9; font-family: system-ui, sans-serif; padding: 24px; }
.card { background: #11151b; border: 1px solid #222935; padding: 20px; border-radius: 12px; }`,
            js: `function parsePrice(raw) {
  const num = Number(raw);
  if (Number.isNaN(num)) {
    console.warn('Invalid price input:', raw);
    return 0;
  }
  return num;
}
document.getElementById('res').textContent = 'Parsed total: $' + parsePrice('49');`,
          },
          quiz: [
            {
              id: 'q-dbg-1',
              prompt: 'What is the first step in systematic debugging?',
              options: [
                'Rewrite the entire file from scratch',
                'Reproduce the issue reliably and read the exact error message',
                'Delete all CSS styles',
                'Ignore warnings',
              ],
              correctIndex: 1,
              explanation: 'Reproducing the exact failure and reading the error location lets you isolate the root cause fast.',
            },
          ],
        },
        {
          id: 'lesson-dbg-modules',
          title: 'Organizing Code into Clean Modules',
          summary: 'Split data, formatting helpers, and view rendering so each file has one clear job.',
          durationMinutes: 14,
          chapters: [
            {
              id: 'ch-1',
              title: 'Separation of concerns',
              timestampSec: 0,
              caption: 'Keep data models, business logic, and UI presentation neatly separated.',
              codeSnippet: `// Good: pure helper returns formatted data\nconst formatName = (s) => s.trim().toUpperCase();`,
            },
          ],
          sections: [
            {
              id: 'sec-1',
              heading: 'Small pieces, loosely joined',
              body: 'When a file grows past 250 lines doing five unrelated tasks, bugs hide easily. Group related functions together and give every helper a single responsibility.',
              codeLabel: 'structure.js',
              code: `const formatCurrency = (amount) => \`$\${amount.toFixed(2)}\`;\nconsole.log(formatCurrency(25));`,
            },
          ],
          keyTakeaways: [
            'Keep data formatting separate from DOM rendering.',
            'Choose clear names over clever abbreviations.',
          ],
          starterCode: {
            html: `<div class="card"><h2>Clean Formatter Output</h2><p id="out"></p></div>`,
            css: `body { background: #090b0e; color: #f1f5f9; font-family: system-ui, sans-serif; padding: 24px; }
.card { background: #11151b; border: 1px solid #222935; padding: 20px; border-radius: 12px; }`,
            js: `const formatMinutes = (m) => m >= 60 ? \`\${Math.floor(m/60)}h \${m%60}m\` : \`\${m}m\`;
document.getElementById('out').textContent = 'Course duration: ' + formatMinutes(95);`,
          },
          quiz: [
            {
              id: 'q-mod-1',
              prompt: 'What does "separation of concerns" encourage?',
              options: [
                'Putting all HTML, CSS, and JavaScript inside one massive function',
                'Giving each module or function one clear, focused responsibility',
                'Hiding error messages from developers',
                'Avoiding functions altogether',
              ],
              correctIndex: 1,
              explanation: 'Focused modules are easier to read, test, and reuse.',
            },
          ],
        },
      ],
    },
    {
      id: 'course-web-html-css',
      title: 'Website Structure & Semantic HTML',
      track: 'websites',
      level: 'Beginner',
      summary:
        'Learn how modern websites are structured from the ground up—headers, navigation, sections, typography, and accessible forms.',
      coverImage: ASSETS.trackWebsites,
      status: 'published',
      lessons: [
        {
          id: 'lesson-web-semantic',
          title: 'Page Anatomy: Header, Main & Footer',
          summary: 'Build well-structured pages that search engines, screen readers, and visitors navigate effortlessly.',
          durationMinutes: 15,
          chapters: [
            {
              id: 'ch-1',
              title: 'Why semantic tags matter',
              timestampSec: 0,
              caption: 'Use <header>, <nav>, <main>, <article>, and <footer> instead of anonymous <div> soup.',
              codeSnippet: `<header><nav>...</nav></header>\n<main><section>...</section></main>\n<footer>...</footer>`,
            },
            {
              id: 'ch-2',
              title: 'Heading hierarchy',
              timestampSec: 55,
              caption: 'Every page should have one clear <h1> followed by logical <h2> and <h3> section headings.',
              codeSnippet: `<h1>Joash Studio</h1>\n<h2>Selected Work</h2>`,
            },
          ],
          sections: [
            {
              id: 'sec-1',
              heading: 'Structuring a real website skeleton',
              body: 'Before picking colors or animations, sketch the document outline. Semantic HTML gives your website built-in keyboard navigation, SEO clarity, and clean layout hooks.',
              codeLabel: 'index.html',
              code: `<header>\n  <a href="/">Joat Wix</a>\n  <nav><a href="#work">Work</a> <a href="#about">About</a></nav>\n</header>\n<main>\n  <h1>Building Websites That Convert</h1>\n</main>`,
            },
          ],
          keyTakeaways: [
            'Use one <h1> per page for the primary headline.',
            'Wrap main content in <main> and site-wide links in <nav>.',
            'Semantic tags improve SEO and accessibility with zero extra code.',
          ],
          starterCode: {
            html: `<header class="topbar">
  <strong>Studio Name</strong>
  <nav>
    <a href="#work">Work</a>
    <a href="#about">About</a>
    <a href="#contact">Contact</a>
  </nav>
</header>
<main class="hero">
  <h1>Clean, fast websites built with purpose.</h1>
  <p>Edit this headline in the HTML tab to see your page update instantly.</p>
</main>`,
            css: `body { margin: 0; background: #090b0e; color: #f1f5f9; font-family: system-ui, sans-serif; }
.topbar { display: flex; justify-content: space-between; align-items: center; padding: 18px 28px; border-bottom: 1px solid #222935; }
nav { display: flex; gap: 20px; }
nav a { color: #94a3b8; text-decoration: none; font-size: 14px; }
nav a:hover { color: #e5a93b; }
.hero { max-width: 680px; padding: 56px 28px; }
h1 { font-size: 36px; line-height: 1.15; margin: 0 0 14px; }
p { color: #94a3b8; font-size: 16px; line-height: 1.6; }`,
            js: `console.log('Semantic site structure loaded');`,
          },
          quiz: [
            {
              id: 'q-sem-1',
              prompt: 'How many primary <h1> headings should a standard web page have?',
              options: ['Zero', 'One clear main <h1>', 'At least five', 'One inside every button'],
              correctIndex: 1,
              explanation: 'A single <h1> establishes the primary topic of the page for readers and search engines.',
            },
            {
              id: 'q-sem-2',
              prompt: 'Which HTML element wraps the primary navigation links in a header?',
              options: ['<section>', '<nav>', '<aside>', '<figure>'],
              correctIndex: 1,
              explanation: 'The <nav> element explicitly marks major navigation links.',
            },
          ],
        },
        {
          id: 'lesson-web-flexbox-grid',
          title: 'Responsive Layouts with Flexbox & CSS Grid',
          summary: 'Create multi-column website layouts that adapt smoothly from widescreen monitors to mobile phones.',
          durationMinutes: 21,
          chapters: [
            {
              id: 'ch-1',
              title: 'Flexbox for one-dimensional bars',
              timestampSec: 0,
              caption: 'Use display: flex for navigation bars, button rows, and aligned card headers.',
              codeSnippet: `.nav-bar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}`,
            },
            {
              id: 'ch-2',
              title: 'CSS Grid for multi-card galleries',
              timestampSec: 65,
              caption: 'auto-fit and minmax() give you responsive card grids without dozens of media queries.',
              codeSnippet: `.gallery {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 20px;\n}`,
            },
          ],
          sections: [
            {
              id: 'sec-1',
              heading: 'Choosing Flexbox vs. Grid',
              body: 'Think in dimensions: Flexbox shines along a single row or column (navbars, toolbars), while CSS Grid excels at two-dimensional page grids and asymmetric feature blocks.',
              codeLabel: 'layout.css',
              code: `.bento {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 16px;\n}`,
            },
          ],
          keyTakeaways: [
            'Use Flexbox for single-axis alignment and spacing.',
            'Use CSS Grid with repeat(auto-fit, minmax(...)) for fluid responsive galleries.',
          ],
          starterCode: {
            html: `<section class="grid">
  <article class="tile"><h3>01. Strategy</h3><p>Clear structure and user goals.</p></article>
  <article class="tile"><h3>02. Design</h3><p>Readable typography and contrast.</p></article>
  <article class="tile"><h3>03. Launch</h3><p>Fast loading on mobile & desktop.</p></article>
</section>`,
            css: `body { margin: 0; padding: 24px; background: #090b0e; color: #f1f5f9; font-family: system-ui, sans-serif; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; }
.tile { background: #11151b; border: 1px solid #222935; border-radius: 12px; padding: 18px; }
h3 { margin: 0 0 8px; color: #e5a93b; font-size: 16px; }
p { margin: 0; color: #94a3b8; font-size: 14px; line-height: 1.5; }`,
            js: `console.log('Responsive CSS Grid active');`,
          },
          quiz: [
            {
              id: 'q-lay-1',
              prompt: 'Which CSS layout system is designed primarily for two-dimensional rows and columns?',
              options: ['CSS Grid', 'Float left', 'Inline block', 'Table border'],
              correctIndex: 0,
              explanation: 'CSS Grid manages both rows and columns simultaneously.',
            },
            {
              id: 'q-lay-2',
              prompt: 'What does gap: 16px control inside a flex or grid container?',
              options: [
                'The font size',
                'Consistent spacing between child items without extra outer margins',
                'Border thickness',
                'Page zoom',
              ],
              correctIndex: 1,
              explanation: 'The gap property inserts clean spacing strictly between adjacent grid/flex tracks.',
            },
          ],
        },
      ],
    },
    {
      id: 'course-web-portfolio',
      title: 'Online Portfolios & Wix-Style Site Craft',
      track: 'websites',
      level: 'Beginner',
      summary:
        'Plan, design, and assemble a personal portfolio or small-business website—covering section flow, visual hierarchy, and conversion forms.',
      coverImage: ASSETS.trackWebsites,
      status: 'published',
      lessons: [
        {
          id: 'lesson-port-story',
          title: 'Structuring a High-Converting Homepage',
          summary: 'Organize your Hero, Proof, Services, and Contact sections so visitors understand your value in five seconds.',
          durationMinutes: 17,
          chapters: [
            {
              id: 'ch-1',
              title: 'Above-the-fold clarity',
              timestampSec: 0,
              caption: 'State who you help, what you build, and one clear next action without clutter.',
              codeSnippet: `<h1>Websites for Growing Studios</h1>\n<a href="#book">Start a Project</a>`,
            },
          ],
          sections: [
            {
              id: 'sec-1',
              heading: 'The 4-part site blueprint',
              body: 'Great portfolio and Wix-style websites follow a natural narrative: Proposition (Hero), Capabilities (What you do), Proof (Projects & Testimonials), and Action (Subscribe or Contact form).',
              codeLabel: 'blueprint.html',
              code: `<section id="hero">...</section>\n<section id="services">...</section>\n<section id="projects">...</section>\n<section id="contact">...</section>`,
            },
          ],
          keyTakeaways: [
            'Lead with one strong headline and one primary button.',
            'Place concrete project outcomes right next to your claims.',
          ],
          starterCode: {
            html: `<main class="page">
  <section class="hero">
    <p class="eyebrow">Portfolio Blueprint</p>
    <h1>I design clear websites for local founders.</h1>
    <button onclick="console.log('Contact clicked')">Request a Website</button>
  </section>
</main>`,
            css: `body { margin: 0; background: #090b0e; color: #f1f5f9; font-family: system-ui, sans-serif; padding: 32px; }
.hero { max-width: 560px; }
.eyebrow { color: #e5a93b; font-size: 13px; margin: 0 0 8px; }
h1 { font-size: 32px; line-height: 1.18; margin: 0 0 18px; }
button { background: #e5a93b; color: #090b0e; border: none; padding: 12px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; }`,
            js: `console.log('Portfolio hero blueprint loaded');`,
          },
          quiz: [
            {
              id: 'q-port-1',
              prompt: 'How many primary call-to-action buttons should dominate a single hero section?',
              options: ['One clear primary CTA', 'Five equal bright buttons', 'None', 'Ten links'],
              correctIndex: 0,
              explanation: 'One clear focal CTA eliminates hesitation and guides visitors cleanly.',
            },
          ],
        },
        {
          id: 'lesson-port-forms',
          title: 'Designing Lead Capture & Subscribe Sections',
          summary: 'Build accessible email subscription forms with clear validation and instant confirmation states.',
          durationMinutes: 15,
          chapters: [
            {
              id: 'ch-1',
              title: 'Labels, validation & feedback',
              timestampSec: 0,
              caption: 'Every input needs an explicit label and helpful feedback when submitted.',
              codeSnippet: `<label for="email">Email</label>\n<input id="email" type="email" required />`,
            },
          ],
          sections: [
            {
              id: 'sec-1',
              heading: 'Frictionless subscribing',
              body: 'Keep forms short: name, email, and an optional preference. Always confirm submission visibly so visitors know their subscription succeeded.',
              codeLabel: 'subscribe.html',
              code: `<form>\n  <input type="email" placeholder="you@example.com" required />\n  <button type="submit">Subscribe</button>\n</form>`,
            },
          ],
          keyTakeaways: [
            'Use type="email" for native mobile keyboards and format checks.',
            'Display an immediate confirmation message after form submission.',
          ],
          starterCode: {
            html: `<form id="subForm" class="sub">
  <h2>Join Weekly Web Notes</h2>
  <input id="email" type="email" placeholder="you@example.com" required />
  <button type="submit">Subscribe</button>
  <p id="status"></p>
</form>`,
            css: `body { background: #090b0e; color: #f1f5f9; font-family: system-ui, sans-serif; padding: 24px; }
.sub { max-width: 360px; display: grid; gap: 10px; background: #11151b; border: 1px solid #222935; padding: 20px; border-radius: 12px; }
input { padding: 10px; border-radius: 8px; border: 1px solid #2b3444; background: #090b0e; color: #fff; }
button { padding: 10px; border-radius: 8px; border: none; background: #e5a93b; color: #090b0e; font-weight: 600; cursor: pointer; }
#status { color: #22a06b; font-size: 14px; margin: 0; }`,
            js: `document.getElementById('subForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value;
  document.getElementById('status').textContent = 'Subscribed: ' + email;
  console.log('Captured subscriber:', email);
});`,
          },
          quiz: [
            {
              id: 'q-frm-1',
              prompt: 'Why use type="email" on an email input field?',
              options: [
                'It turns text amber',
                'It gives mobile users an @ keyboard and validates basic email syntax',
                'It sends emails without a server',
                'It hides the typed characters',
              ],
              correctIndex: 1,
              explanation: 'type="email" improves mobile usability and provides built-in browser format validation.',
            },
          ],
        },
      ],
    },
    {
      id: 'course-web-launch',
      title: 'Publishing, Domain Setup & SEO Essentials',
      track: 'websites',
      level: 'Intermediate',
      summary:
        'Prepare any portfolio or business site for the public internet—meta tags, OpenGraph previews, mobile testing, and speed checks.',
      coverImage: ASSETS.trackWebsites,
      status: 'published',
      lessons: [
        {
          id: 'lesson-seo-meta',
          title: 'Titles, Descriptions & Social Share Cards',
          summary: 'Make your links look sharp when shared on WhatsApp, LinkedIn, or Google Search.',
          durationMinutes: 14,
          chapters: [
            {
              id: 'ch-1',
              title: 'Head tags that matter',
              timestampSec: 0,
              caption: 'Set <title>, meta description, and og:title on every public page.',
              codeSnippet: `<title>Joat Wix — Portfolio</title>\n<meta name="description" content="Programming & web craft." />`,
            },
          ],
          sections: [
            {
              id: 'sec-1',
              heading: 'Pre-launch checklist',
              body: 'Before sharing your URL, check four details: clear `<title>`, concise 150-character description, descriptive `alt` text on every image, and zero horizontal overflow on a 375px phone screen.',
              codeLabel: 'head.html',
              code: `<meta property="og:title" content="My Portfolio" />\n<meta property="og:description" content="Selected websites and apps." />`,
            },
          ],
          keyTakeaways: [
            'Keep page titles under 60 characters so they never truncate in search results.',
            'Test every site at both 1440px desktop and 375px mobile widths.',
          ],
          starterCode: {
            html: `<div class="preview">
  <p class="url">https://joatwix.academy</p>
  <h3>Joat Wix — Learn How to Program & Build Websites</h3>
  <p class="desc">Structured programming and portfolio-building courses with live sandboxes and certificates.</p>
</div>`,
            css: `body { background: #090b0e; color: #f1f5f9; font-family: system-ui, sans-serif; padding: 24px; }
.preview { max-width: 520px; background: #11151b; border: 1px solid #222935; border-radius: 12px; padding: 20px; }
.url { margin: 0 0 6px; font-size: 12px; color: #94a3b8; }
h3 { margin: 0 0 8px; color: #e5a93b; font-size: 18px; }
.desc { margin: 0; font-size: 14px; color: #cbd5e1; line-height: 1.5; }`,
            js: `console.log('Search preview snippet rendered');`,
          },
          quiz: [
            {
              id: 'q-seo-1',
              prompt: 'Which attribute provides text alternatives for images if they fail to load or for screen readers?',
              options: ['title', 'alt', 'href', 'class'],
              correctIndex: 1,
              explanation: 'The alt attribute describes image content for accessibility tools and fallback states.',
            },
          ],
        },
        {
          id: 'lesson-seo-speed',
          title: 'Image Optimization & Launch Verification',
          summary: 'Keep pages crisp and fast with aspect-ratio sizing, clean typography, and accessible contrast.',
          durationMinutes: 13,
          chapters: [
            {
              id: 'ch-1',
              title: 'Contrast & Touch Targets',
              timestampSec: 0,
              caption: 'Ensure buttons are at least 44px tall on mobile and text meets 4.5:1 contrast.',
              codeSnippet: `.cta-btn {\n  min-height: 44px;\n  padding: 10px 20px;\n}`,
            },
          ],
          sections: [
            {
              id: 'sec-1',
              heading: 'Polishing the final 10%',
              body: 'Users judge credibility within seconds. Verify contrast ratios, prevent layout shifts by sizing media containers consistently, and check every button click before publishing.',
              codeLabel: 'polish.css',
              code: `.media-frame {\n  aspect-ratio: 16 / 9;\n  overflow: hidden;\n}`,
            },
          ],
          keyTakeaways: [
            'Use aspect-ratio containers so pages never jump while images load.',
            'Verify every link, form, and button works before sharing publicly.',
          ],
          starterCode: {
            html: `<div class="card">
  <div class="frame">16:9 Media Frame</div>
  <h2>Accessible Contrast & Spacing</h2>
</div>`,
            css: `body { background: #090b0e; color: #f1f5f9; font-family: system-ui, sans-serif; padding: 24px; }
.card { max-width: 400px; background: #11151b; border: 1px solid #222935; border-radius: 12px; padding: 16px; }
.frame { aspect-ratio: 16/9; background: #171c24; border-radius: 8px; display: grid; place-items: center; color: #e5a93b; margin-bottom: 12px; }`,
            js: `console.log('Launch polish check complete');`,
          },
          quiz: [
            {
              id: 'q-spd-1',
              prompt: 'Why set an explicit aspect-ratio on image containers?',
              options: [
                'It prevents sudden layout shifts while media loads',
                'It turns PNG files into SVG files',
                'It disables mobile scrolling',
                'It changes font weight',
              ],
              correctIndex: 0,
              explanation: 'Reserving space with aspect-ratio prevents page content from jumping unexpectedly.',
            },
          ],
        },
      ],
    },
  ],
  subscribers: [
    {
      id: 'sub-1',
      name: 'Grace Namukasa',
      email: 'grace.n@example.com',
      trackPreference: 'How to Program',
      plan: 'Weekly Digest',
      subscribedAt: '2026-12-08T09:15:00.000Z',
    },
    {
      id: 'sub-2',
      name: 'Daniel Okello',
      email: 'daniel.okello@example.com',
      trackPreference: 'Website Building',
      plan: 'Open Access',
      subscribedAt: '2026-12-10T14:30:00.000Z',
    },
    {
      id: 'sub-3',
      name: 'Sarah Kigozi',
      email: 'sarah.k@example.com',
      trackPreference: 'Both Tracks',
      plan: 'Cohort Waitlist',
      subscribedAt: '2026-12-11T17:45:00.000Z',
    },
  ],
  qnaThreads: [
    {
      id: 'qna-1',
      courseId: 'course-prog-foundations',
      lessonId: 'lesson-js-variables',
      authorName: 'Grace Namukasa',
      title: 'When should I switch from const to let in real projects?',
      body: 'If I have an array and push new items into it, does that require let or can it stay const?',
      createdAt: '2026-12-09T11:20:00.000Z',
      upvotes: 6,
      upvotedByMe: false,
      resolved: true,
      replies: [
        {
          id: 'rep-1',
          authorName: 'Joash Muhwezi',
          authorRole: 'instructor',
          body: 'Great question! Keep the array as const—pushing items modifies the contents inside the box, not which box the variable points to. Only use let when reassigning the variable itself (like count = count + 1).',
          createdAt: '2026-12-09T12:05:00.000Z',
        },
      ],
    },
    {
      id: 'qna-2',
      courseId: 'course-web-html-css',
      lessonId: 'lesson-web-flexbox-grid',
      authorName: 'Daniel Okello',
      title: 'How do I stop cards from getting too narrow on tablets?',
      body: 'My portfolio cards look good on laptop, but on a small tablet they squeeze to 150px wide.',
      createdAt: '2026-12-11T16:10:00.000Z',
      upvotes: 3,
      upvotedByMe: false,
      resolved: false,
      replies: [],
    },
  ],
  progress: {
    learnerName: 'Guest Learner',
    completedLessonIds: [],
    quizAttempts: {},
    certificates: {},
  },
};
