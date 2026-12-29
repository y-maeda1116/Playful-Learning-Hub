# Playful-Learning-Hub

「わくわく学びランド」(Waku Waku Learning Land) is a web application designed for children to learn and play. It offers a variety of games and activities tailored to different age groups, from toddlers to pre-teens.

## Features

The website is structured by age group, and each page bundles several games that can be switched between via an in-page navigation.

*   **1-2 years old:** Sensory and early-counting play
    *   Animal Sound Quiz (どうぶつのなきごえクイズ) — spoken animal cries, from 2 up to 4 choices
    *   Counting Game (かずかぞえゲーム)
    *   Rhythm Game (リズムゲーム)
    *   Colors and Shapes (いろ・かたち) — find the color, shape, or size that is read aloud
*   **3-4 years old:** Games that nurture intellectual curiosity and early literacy
    *   Classification Game (なかまさがしゲーム) — 3 levels: same group, odd one out, riddles
    *   Hiragana Learning (ひらがな学習) — listen to a word, look at the picture, and choose the missing letter; pick あ–の, は–ん, or all letters
    *   Katakana Learning (カタカナ学習)
    *   Counting Game (かずかぞえゲーム)
    *   Tracing Play (なぞりあそび) — trace dotted lines and shapes
    *   What Comes Next (つぎは なに？) — find the rule in a row of pictures or numbers
    *   Memory Game (しんけいすいじゃく) — same pictures, things that go together, words and pictures
*   **5-6 years old:** Activities to prepare for elementary school
    *   Shopping Game (おかいものゲーム) — learn numbers through shopping
    *   Hiragana & Katakana Learning (ひらがな・カタカナ学習)
    *   Word Relay (ことばリレー) — shiritori word chain
    *   Clock Play (とけいあそび)
    *   Shape Puzzle (ずけいパズル) — find the pieces that make the shadow shape
    *   Biology Quiz (せいぶつクイズ) — 3 levels: names, how creatures live, surprising facts
    *   What Comes Next (つぎは なに？) — starts at level 2
    *   Logic Puzzle (すいりパズル) — work out the answer from clues, 4 levels
    *   Science Quiz (はかせクイズ) — body, earth and weather, space, how things work, society
    *   Number Bonds (いくつと いくつ) — make 5 and 10, then first addition and subtraction
    *   Memory Game (しんけいすいじゃく) — starts at level 3
*   **7-8 years old (1st-2nd Grade):** Games to solidify foundational academic skills
    *   Math Battle (算数バトル) — 4 levels: up to 20, up to 100, find the missing number, word problems
    *   Multiplication Battle (九九バトル)
    *   Kanji Puzzle (漢字パズル) — all grade 1 and 2 kanji: reading, choosing the kanji, putting parts together
    *   Word Relay (ことばリレー)
    *   Instrument Play (がっきたいきごう) — play piano and drums
    *   Coding Game (プログラミングあそび) — arrange blocks to move the character, 10 stages with rocks and repeats
    *   Logic Puzzle (すいりパズル) — starts at level 2
    *   Science Quiz (はかせクイズ)
*   **9-10 years old (3rd-4th Grade):** Games that develop practical skills
    *   Fraction Pizza (分数ピザ)
    *   Multiplication Battle (九九バトル)
    *   Kanji Puzzle (漢字パズル)
    *   Story Creator (ものがたりづくり) — branching stories with save
    *   Astronomy (ほしぞら観察) — explore a rotating starry sky
*   **11-12 years old (5th-6th Grade):** Activities that encourage inquiry-based learning
    *   Speed Calculation (速さ計算)
    *   Kanji Puzzle (漢字パズル)
    *   Chemistry Simulation (かがくじっけん) — mix chemicals and observe reactions
    *   Foreign Language Words (えいごのことば) — vocabulary quiz with pronunciation
*   **All ages (みんな):** Content playable across age groups
    *   Emotion Recognition (きもちあて) — match faces to feelings
    *   User-Created Quizzes (クイズをつくろう) — make and play your own quizzes

## School Courses (がっこうコース)

`school.html` teaches school subjects by grade, following the Japanese curriculum guidelines (小学校・中学校学習指導要領, 2017; 高等学校学習指導要領, 2018). Each unit has three steps: an explanation with things to move and try (かいせつ), five practice questions (れんしゅう), and a monster battle (バトル). Winning a battle earns up to three stars and a monster friend, saved in `localStorage`.

| Grade | Japanese (国語) | Math (算数) | Science (理科) | Social studies (社会) | English (英語) | Life studies (生活) |
|---|---|---|---|---|---|---|
| 1st (小1) | 17 units | 16 units | – | – | – | 11 units |
| 2nd (小2) | 19 units | 19 units | – | – | – | 10 units |
| 3rd (小3) | 15 units | 16 units | 10 units | 9 units | 9 units | – |
| 4th (小4) | 15 units | 16 units | 12 units | 10 units | 9 units | – |
| 5th (小5) | 14 units | 18 units | 11 units | 13 units | 8 units | – |
| 6th (小6) | 13 units | 12 units | 10 units | 13 units | 8 units | – |
| 7th (中1) | 14 units | 16 units | 14 units | 15 units | 14 units | – |
| 8th (中2) | 16 units | 14 units | 17 units | 17 units | 14 units | – |
| 9th (中3) | 16 units | 15 units | 20 units | 21 units | 14 units | – |

High school is organised by subject rather than by grade, so each course shows its subject name. The grade is the usual one; schools differ.

| Grade | Courses |
|---|---|
| 10th (高1) | Japanese (現代の国語・言語文化): 18 units / Math I・A (数学I・A): 22 units / Basic Chemistry (化学基礎): 13 units / Basic Biology (生物基礎): 12 units / Geography (地理総合): 13 units / Modern History (歴史総合): 15 units / English Communication I (英語コミュニケーションI): 16 units / Informatics I (情報I): 12 units |
| 11th (高2) | Japanese (論理国語・文学国語・古典): 18 units / Math II・B・Vectors (数学II・B・ベクトル): 26 units / Basic Physics (物理基礎): 13 units / Basic Earth Science (地学基礎): 12 units / Public (公共): 14 units / English Communication II (英語コミュニケーションII): 15 units |
| 12th (高3) | Japanese (論理国語・文学国語・古典探究): 16 units / Math III・C (数学III・C): 16 units / Physics (物理): 16 units / Chemistry (化学): 14 units / Biology (生物): 14 units / Geography (地理探究): 15 units / Japanese History (日本史探究): 16 units / World History (世界史探究): 17 units / Politics & Economics (政治・経済): 16 units / English Communication III (英語コミュニケーションIII): 15 units |

To add a course:

1.  Create `school/courses/<subject>-<grade>.js` (for example `math-5.js`; copy the shape of an existing one). Questions are plain objects or functions that build a new question from random numbers.
2.  Check that `grades` of its subject in `SUBJECTS` (`school/kit.js`) covers the grade, and add the file to the list at the top of `school/school.test.js`.
3.  Run the tests. They check that every question can be answered, recompute the math answers from the question text, and report kanji without a reading. Add missing readings to `school/furigana.js`.

In grades 1 and 2 the text is larger, each screen is read aloud automatically (this can be turned off), and every answer has its own 🔊 button, so children who are still learning to read can play.

Furigana is added automatically to kanji the grade has not learned yet (`school/kanji-grades.js`). Figures are drawn with SVG by `school/figures.js`, `school/figures-junior.js` and `school/figures-little.js`; no textbook text or images are used.

## Tech Stack

*   Vanilla JavaScript (CommonJS modules), HTML, and CSS — no build step
*   [Vitest](https://vitest.dev/) with [jsdom](https://github.com/jsdom/jsdom) for unit testing
*   Shared infrastructure for sound (`shared/audio-manager/`), Japanese read-aloud (`shared/speech/`, Web Speech API), progress tracking (`shared/progress-tracker/`), badges (`shared/badge-system/`), and gamification (`shared/gamification-system/`)

## Learning Progress

Progress is saved in the browser (`localStorage`) in two separate ways. Nothing is sent to a server.

| Mechanism | Used by | Where it is shown |
|---|---|---|
| `shared/progress-tracker/` + `shared/progress-integration/` (per-character stats, badges, gamification) | Hiragana/Katakana learning (`games/hiragana-learning/`), on `ages-3-4.html` and `ages-5-6.html` | The learning summary on those pages |
| `shared/game-progress/` (play count and correct/total answers per game) | Math Battle (`math-battle`), Multiplication Battle (`multiplication-battle`), Kanji Puzzle (`kanji-puzzle`), Clock Game (`clock-game`), Animal Sound Quiz (`quiz`), Classification Game (`classification-game`), Biology Quiz (`biology-quiz`), Hiragana/Katakana (`hiragana-learning`), Colors and Shapes (`color-shape-game`), What Comes Next (`pattern-game`), Logic Puzzle (`logic-puzzle`), Science Quiz (`science-quiz`), Number Bonds (`number-bonds`) | "学習きろく" panel on `ages-1-2.html`, `ages-3-4.html`, `ages-5-6.html`, `ages-7-8.html`, `ages-9-10.html`, and `ages-11-12.html` |

Known limitations:

*   Writing practice and word building inside the Hiragana/Katakana game are not recorded. Only the letter questions are.
*   Badges and gamification need the `progressTracker` option of the Hiragana game, which the age pages do not pass.

All other games do not record progress yet. `games/emotion-game/` only references the shared modules in a comment and does not use them.

To record progress from another game, create a session and report answers (`gameProgress` is provided by `shared/game-progress/game-progress.js`; load that script before the game script):

```js
const progress = gameProgress.createSession('my-game-id', { flushEvery: 5 });
progress.answer(isCorrect); // call on every answer; a session is saved every 5 answers
progress.flush();           // or save the pending answers as one session right now
// Direct call: gameProgress.recordSession('my-game-id', { correct: 3, total: 5 })
```

Then add the game id to a `data-game-ids` list in the "学習きろく" element of the age page and a label in `GAME_LABELS`.

### Reviewing missed questions

`shared/review-queue/` remembers missed questions in `localStorage` and brings one back every third question until it is answered correctly twice. The Animal Sound Quiz, Classification Game, Biology Quiz, Hiragana/Katakana, Colors and Shapes, Kanji Puzzle, and Science Quiz games use it.

## Project Structure

*   `index.html` — landing page linking to each age group
*   `ages-*.html` — one page per age group, wiring together the games for that age
*   `all-ages.html` — all-ages content (e.g. emotion recognition)
*   `games/<module>/` — individual game modules (each with a matching `.test.js`)
*   `shared/<module>/` — shared infrastructure modules
*   `css/` — stylesheets (`style.css`, `hiragana-learning.css`)
*   `dev/` — development/debug pages (`debug-mobile.html`, `test-runner.html`, etc.)
*   `element-symbol-puzzle/` — TypeScript game (element symbol puzzle), bundled with Vite

## Development

To get started with development, you'll need to have Node.js and npm installed.

1.  Clone the repository:
    ```bash
    git clone https://github.com/y-maeda1116/Playful-Learning-Hub.git
    ```
2.  Install the dependencies:
    ```bash
    npm install
    ```
3.  Run the tests:
    ```bash
    npm test
    ```

To preview the app, open `index.html` in a browser, or serve the directory with any static file server.

## Testing

Every game and shared module has a companion `*.test.js` file (one per module), run with Vitest in a jsdom environment:


```bash
npm test
```

## License

This project is licensed under the ISC License.
