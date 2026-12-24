function initShoppingGame() {
    const gameContainer = document.getElementById('shopping-game');
    if (!gameContainer) {
        return;
    }

    const products = [
        { name: 'りんご', emoji: '🍎', price: 1 },
        { name: 'バナナ', emoji: '🍌', price: 2 },
        { name: 'クッキー', emoji: '🍪', price: 3 },
        { name: 'ぎゅうにゅう', emoji: '🥛', price: 4 },
        { name: 'パン', emoji: '🍞', price: 5 },
        { name: 'たまご', emoji: '🥚', price: 6 },
    ];

    /** unit は値段の単位、min〜max は目標（unit の何倍か） */
    const levels = [
        { label: '10円まで', unit: 1, min: 3, max: 10 },
        { label: '10円ずつ', unit: 10, min: 3, max: 10 },
        { label: '150円まで', unit: 10, min: 8, max: 15 },
    ];

    let level = levels[0];
    let items = [];
    let targetAmount = 0;
    let cart = [];
    let answered = false;
    let nextTimer = null;

    function speak(text) {
        if (typeof window.speakJapanese === 'function') window.speakJapanese(text);
    }

    function startGame() {
        gameContainer.innerHTML = `
            <div class="level-selector" role="group" aria-label="むずかしさ"></div>
            <div id="game-board">
                <div id="mission-panel">
                    <p>もくひょうきんがく</p>
                    <h2 id="target-amount"></h2>
                </div>
                <div id="cart-panel">
                    <p>えらんだもの</p>
                    <div id="cart-items"></div>
                    <p>ごうけい: <span id="current-total">0</span>円</p>
                </div>
            </div>
            <div id="item-shelf"></div>
            <div id="game-controls">
                <button id="check-answer-btn">できた！</button>
                <button id="reset-cart-btn">やりなおし</button>
            </div>
            <p id="game-message"></p>
        `;
        const selector = gameContainer.querySelector('.level-selector');
        levels.forEach((entry, index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'level-btn';
            button.textContent = `${'⭐'.repeat(index + 1)} ${entry.label}`;
            button.addEventListener('click', () => {
                level = entry;
                setupNewRound();
            });
            selector.appendChild(button);
        });

        document.getElementById('check-answer-btn').addEventListener('click', checkAnswer);
        document.getElementById('reset-cart-btn').addEventListener('click', () => {
            if (answered) return;
            cart = [];
            render();
        });
        setupNewRound();
    }

    function setupNewRound() {
        clearTimeout(nextTimer);
        answered = false;
        cart = [];
        items = products.map(product => ({ ...product, price: product.price * level.unit }));
        targetAmount = (Math.floor(Math.random() * (level.max - level.min + 1)) + level.min) * level.unit;
        gameContainer.querySelectorAll('.level-btn').forEach((button, index) => {
            button.setAttribute('aria-pressed', String(levels.indexOf(level) === index));
        });
        render();
    }

    function render() {
        const targetAmountEl = document.getElementById('target-amount');
        const itemShelfEl = document.getElementById('item-shelf');
        const cartItemsEl = document.getElementById('cart-items');
        const currentTotalEl = document.getElementById('current-total');
        const gameMessageEl = document.getElementById('game-message');

        targetAmountEl.textContent = `${targetAmount}円`;
        gameMessageEl.textContent = '';
        itemShelfEl.innerHTML = '';
        cartItemsEl.innerHTML = '';

        items.forEach(item => {
            const itemEl = document.createElement('div');
            itemEl.classList.add('shop-item');
            itemEl.innerHTML = `<span class="item-emoji">${item.emoji}</span><span class="item-price">${item.price}円</span>`;
            itemEl.addEventListener('click', () => addToCart(item));
            itemShelfEl.appendChild(itemEl);
        });

        let currentTotal = 0;
        cart.forEach((item, index) => {
            const cartItemEl = document.createElement('div');
            cartItemEl.classList.add('cart-item');
            cartItemEl.textContent = item.emoji;
            cartItemEl.addEventListener('click', () => removeFromCart(index));
            cartItemsEl.appendChild(cartItemEl);
            currentTotal += item.price;
        });

        currentTotalEl.textContent = currentTotal;
    }

    function addToCart(item) {
        if (answered) return;
        cart.push(item);
        render();
    }

    function removeFromCart(index) {
        if (answered) return;
        cart.splice(index, 1);
        render();
    }

    function checkAnswer() {
        if (answered) return;
        const currentTotal = cart.reduce((sum, item) => sum + item.price, 0);
        const gameMessageEl = document.getElementById('game-message');
        const difference = targetAmount - currentTotal;
        if (difference === 0) {
            answered = true;
            gameMessageEl.textContent = 'せいかい！ぴったりだね！ ⭐️';
            nextTimer = setTimeout(setupNewRound, 2500);
        } else if (difference > 0) {
            gameMessageEl.textContent = `あと ${difference}円 たりないよ。`;
        } else {
            gameMessageEl.textContent = `${-difference}円 おおいよ。どれを もどそうかな？`;
        }
        speak(gameMessageEl.textContent.replace(' ⭐️', ''));
    }

    startGame();
}

// Browser environment
if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initShoppingGame);
}

// Node.js for testing
if (typeof module !== 'undefined') {
    module.exports = { initShoppingGame };
}
