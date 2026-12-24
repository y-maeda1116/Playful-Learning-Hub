/**
 * まちがえた問題の復習
 * Brings back questions the child missed, until they are answered correctly twice
 *
 * - まちがえた問題を localStorage に覚え、3 問に 1 回の割合でもう一度出す
 * - まちがえずに 2 回答えられたら、覚えた問題から外す
 * - localStorage が使えない場合はメモリ上にだけ保持し、ゲームは止めない
 */
(function () {
    const REVIEW_STORAGE_KEY = 'playful-learning-review';
    /** 何回正解したら復習を終えるか */
    const CORRECT_TO_CLEAR = 2;
    /** 何問に 1 回、復習の問題を出すか */
    const REVIEW_INTERVAL = 3;

    class ReviewQueue {
        constructor(gameId) {
            this.gameId = gameId;
            this.asked = 0;
            this.items = this.load();
        }

        readAll() {
            try {
                const parsed = JSON.parse(localStorage.getItem(REVIEW_STORAGE_KEY));
                if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
            } catch {
                // 壊れている・読めない場合は空から始める
            }
            return {};
        }

        load() {
            const saved = new Map(Object.entries(this.readAll())).get(this.gameId);
            const items = new Map();
            if (saved && typeof saved === 'object') {
                Object.entries(saved).forEach(([key, left]) => {
                    if (Number.isInteger(left) && left > 0 && left <= CORRECT_TO_CLEAR) items.set(key, left);
                });
            }
            return items;
        }

        save() {
            try {
                const all = new Map(Object.entries(this.readAll()));
                all.set(this.gameId, Object.fromEntries(this.items));
                localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(Object.fromEntries(all)));
            } catch {
                // 保存できなくても、このページにいる間は this.items で覚えている
            }
        }

        /**
         * 最初の回答の結果を覚える。
         * @returns {boolean} 復習していた問題を、これで克服したら true
         */
        record(key, isCorrect) {
            if (!isCorrect) {
                this.items.set(key, CORRECT_TO_CLEAR);
                this.save();
                return false;
            }
            if (!this.items.has(key)) return false;
            const left = this.items.get(key) - 1;
            if (left > 0) {
                this.items.set(key, left);
            } else {
                this.items.delete(key);
            }
            this.save();
            return left === 0;
        }

        /**
         * 次の問題の候補をしぼる。復習の番なら復習する問題だけ、そうでなければ全部を返す。
         * @param {Array} pool 候補（直前の問題は呼ぶ側で除いておく）
         * @param {(item: any) => string} keyOf record に渡すのと同じ名前を返す関数
         */
        narrow(pool, keyOf) {
            this.asked++;
            if (this.asked % REVIEW_INTERVAL !== 0) return pool;
            const due = pool.filter(item => this.items.has(keyOf(item)));
            return due.length > 0 ? due : pool;
        }
    }

    if (typeof window !== 'undefined') {
        window.createReviewQueue = gameId => new ReviewQueue(gameId);
    }
    if (typeof module !== 'undefined') {
        module.exports = { ReviewQueue, REVIEW_STORAGE_KEY };
    }
})();
