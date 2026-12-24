/**
 * ゲーム学習記録（共通）
 * Shared per-game progress: play count and correct/total answers, stored in localStorage.
 *
 * ProgressTracker は文字学習（ひらがな・カタカナ）専用のため、算数・漢字・時計などの
 * 学習系ゲームは、このモジュールの recordSession(gameId, result) で記録する。
 * 記録は年齢ページの「学習きろく」（data-game-progress-summary）に表示される。
 *
 * - 壊れた保存データは読み込み時に捨てる（形の正しい項目だけを残す）
 * - localStorage が使えない場合はメモリ上にだけ保持し、ゲームは止めない
 * - DOM は createElement / textContent だけで組み立てる（innerHTML は使わない）
 */

// 他のスクリプトとグローバル名が衝突しないよう、即時関数で包む
(function () {
    const GAME_PROGRESS_STORAGE_KEY = 'playful-learning-game-progress';
    const GAME_PROGRESS_VERSION = 1;
    const GAME_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

    const GAME_LABELS = {
        'math-battle': '算数バトル',
        'multiplication-battle': '九九バトル',
        'kanji-puzzle': '漢字パズル',
        'clock-game': '時計ゲーム',
        'quiz': 'なきごえクイズ',
        'classification-game': 'なかまさがし',
        'biology-quiz': 'せいぶつクイズ',
        'hiragana-learning': 'ひらがな・カタカナ',
        'color-shape-game': 'いろ・かたち',
        'pattern-game': 'つぎは なに？',
        'logic-puzzle': 'すいりパズル',
        'science-quiz': 'はかせクイズ',
        'number-bonds': 'いくつと いくつ',
    };

    const isCount = (value) => Number.isInteger(value) && value >= 0;

    class GameProgress {
        /**
         * @param {Object} [options]
         * @param {Storage} [options.storage] 保存先（省略時は localStorage）
         * @param {string} [options.storageKey]
         * @param {() => Date} [options.now]
         */
        constructor(options = {}) {
            this.storageKey = options.storageKey || GAME_PROGRESS_STORAGE_KEY;
            this.storageOverride = options.storage || null;
            this.now = options.now || (() => new Date());
            this.memoryRaw = null;
            this.listeners = new Set();
        }

        getStorage() {
            if (this.storageOverride) return this.storageOverride;
            try {
                return typeof localStorage !== 'undefined' ? localStorage : null;
            } catch {
                return null;
            }
        }

        readRaw() {
            // 書き込みに失敗してメモリに退避した後は、メモリ上のデータが最新（保存先の古いデータは使わない）
            if (this.memoryRaw !== null) return this.memoryRaw;
            const storage = this.getStorage();
            if (storage) {
                try {
                    return storage.getItem(this.storageKey);
                } catch {
                    // 読めない場合はメモリ上のデータを使う
                }
            }
            return this.memoryRaw;
        }

        writeRaw(raw) {
            const storage = this.getStorage();
            if (storage) {
                try {
                    storage.setItem(this.storageKey, raw);
                    this.memoryRaw = null;
                    return;
                } catch {
                    // 容量超過・プライベートモードなどはメモリ上に保持する
                }
            }
            this.memoryRaw = raw;
        }

        /** 保存データを読み込む。壊れている・形が違う項目は捨てる。 */
        load() {
            const games = Object.create(null);
            const raw = this.readRaw();
            if (typeof raw !== 'string') return { version: GAME_PROGRESS_VERSION, games };

            let parsed;
            try {
                parsed = JSON.parse(raw);
            } catch {
                return { version: GAME_PROGRESS_VERSION, games };
            }
            if (typeof parsed !== 'object' || parsed === null || parsed.version !== GAME_PROGRESS_VERSION
                || typeof parsed.games !== 'object' || parsed.games === null || Array.isArray(parsed.games)) {
                return { version: GAME_PROGRESS_VERSION, games };
            }

            Object.entries(parsed.games).forEach(([gameId, stat]) => {
                if (!GAME_ID_PATTERN.test(gameId) || typeof stat !== 'object' || stat === null) return;
                const { plays, correct, total, lastPlayed } = stat;
                if (!isCount(plays) || !isCount(correct) || !isCount(total) || correct > total) return;
                games[gameId] = {
                    plays,
                    correct,
                    total,
                    lastPlayed: typeof lastPlayed === 'string' && !Number.isNaN(Date.parse(lastPlayed)) ? lastPlayed : null,
                };
            });
            return { version: GAME_PROGRESS_VERSION, games };
        }

        /**
         * 1 セッション分の結果を記録する。
         * @param {string} gameId 例: 'math-battle'
         * @param {{correct: number, total: number}} result 正答数と回答数
         * @returns {Object|null} 更新後のそのゲームの記録。入力が不正なら null（何も保存しない）
         */
        recordSession(gameId, result) {
            if (typeof gameId !== 'string' || !GAME_ID_PATTERN.test(gameId)) return null;
            if (typeof result !== 'object' || result === null) return null;
            const { correct, total } = result;
            if (!isCount(correct) || !isCount(total) || total < 1 || correct > total) return null;

            const data = this.load();
            const prev = data.games[gameId] || { plays: 0, correct: 0, total: 0, lastPlayed: null };
            const next = {
                plays: prev.plays + 1,
                correct: prev.correct + correct,
                total: prev.total + total,
                lastPlayed: this.now().toISOString(),
            };
            data.games[gameId] = next;
            this.writeRaw(JSON.stringify(data));

            this.listeners.forEach((listener) => {
                try {
                    listener(gameId, { ...next });
                } catch (error) {
                    console.warn('GameProgress listener failed:', error);
                }
            });
            return { ...next };
        }

        getStats(gameId) {
            const stat = this.load().games[gameId];
            return stat ? { ...stat } : null;
        }

        getAllStats() {
            return this.load().games;
        }

        /** 記録が更新されたときに呼ばれる関数を登録する。戻り値は解除関数。 */
        subscribe(listener) {
            this.listeners.add(listener);
            return () => this.listeners.delete(listener);
        }

        /**
         * 回答を貯めて、まとまりごとに recordSession するヘルパー。
         * - answer(isCorrect): 回答を 1 件追加（flushEvery 件たまったら自動で記録）
         * - flush(): たまっている分を 1 セッションとして記録（0 件なら何もしない）
         * - dispose(): ページ離脱時の自動 flush を解除する
         * ページを離れる／隠れるときにも自動で flush する。
         */
        createSession(gameId, options = {}) {
            const flushEvery = Number.isInteger(options.flushEvery) && options.flushEvery > 0 ? options.flushEvery : 0;
            let correct = 0;
            let total = 0;

            const session = {
                answer: (isCorrect) => {
                    total += 1;
                    if (isCorrect) correct += 1;
                    if (flushEvery && total >= flushEvery) session.flush();
                },
                flush: () => {
                    if (total === 0) return null;
                    const result = { correct, total };
                    correct = 0;
                    total = 0;
                    return this.recordSession(gameId, result);
                },
                pending: () => ({ correct, total }),
                dispose: () => {},
            };

            if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
                const onHide = () => {
                    if (document.visibilityState === 'hidden') session.flush();
                };
                window.addEventListener('pagehide', session.flush);
                document.addEventListener('visibilitychange', onHide);
                session.dispose = () => {
                    window.removeEventListener('pagehide', session.flush);
                    document.removeEventListener('visibilitychange', onHide);
                };
            }
            return session;
        }

        /** 「学習きろく」を container に描画する。 */
        renderSummary(container, options = {}) {
            if (!container) return;
            const gameIds = Array.isArray(options.gameIds) && options.gameIds.length > 0
                ? options.gameIds
                : Object.keys(GAME_LABELS);
            const labels = { ...GAME_LABELS, ...(options.labels || {}) };
            const stats = this.load().games;
            const doc = container.ownerDocument;

            while (container.firstChild) container.removeChild(container.firstChild);

            const heading = doc.createElement('h3');
            heading.className = 'game-progress-title';
            heading.textContent = '📊 学習きろく';
            container.appendChild(heading);

            const hasAny = gameIds.some((id) => stats[id]);
            if (!hasAny) {
                const empty = doc.createElement('p');
                empty.className = 'game-progress-empty';
                empty.textContent = 'まだ きろくがありません。あそぶと ここに のこります！';
                container.appendChild(empty);
                return;
            }

            const list = doc.createElement('ul');
            list.className = 'game-progress-list';
            gameIds.forEach((id) => {
                const item = doc.createElement('li');
                item.className = 'game-progress-item';
                item.dataset.gameId = id;

                const name = doc.createElement('span');
                name.className = 'game-progress-name';
                name.textContent = labels[id] || id;
                item.appendChild(name);

                const detail = doc.createElement('span');
                detail.className = 'game-progress-detail';
                const stat = stats[id];
                if (stat) {
                    const percent = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
                    detail.textContent = `${stat.plays}かい あそんだ ／ せいかい ${stat.correct}/${stat.total}（${percent}%）`;
                } else {
                    detail.textContent = 'まだ あそんでいません';
                }
                item.appendChild(detail);
                list.appendChild(item);
            });
            container.appendChild(list);
        }

        /** 描画し、記録が更新されるたびに再描画する。戻り値は解除関数。 */
        mountSummary(container, options = {}) {
            this.renderSummary(container, options);
            return this.subscribe(() => this.renderSummary(container, options));
        }

        /** data-game-progress-summary を持つ要素をすべて自動で表示対象にする。 */
        autoMount(doc) {
            const targetDoc = doc || (typeof document !== 'undefined' ? document : null);
            if (!targetDoc) return 0;
            const containers = targetDoc.querySelectorAll('[data-game-progress-summary]');
            containers.forEach((container) => {
                const gameIds = (container.dataset.gameIds || '').split(',').map((s) => s.trim()).filter(Boolean);
                this.mountSummary(container, { gameIds });
            });
            return containers.length;
        }
    }

    const gameProgress = new GameProgress();

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = { GameProgress, gameProgress, GAME_LABELS, GAME_PROGRESS_STORAGE_KEY };
    } else if (typeof window !== 'undefined') {
        window.GameProgress = GameProgress;
        window.gameProgress = gameProgress;
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => gameProgress.autoMount(document));
        } else {
            gameProgress.autoMount(document);
        }
    }
})();
