// ===== ANIMEXU APP - MAIN JAVASCRIPT =====

// ===== STATE MANAGEMENT =====
let currentUser = null;
let userData = null;
let currentPage = 'home';
let puzzleMode = 'exclusive';
let puzzleGame = null;
let currentAnime = null;
let currentEpisode = 1;

// ===== OWNER CONFIG =====
const OWNER_CODE = 'ANIMEKU2024';
const OWNER_USERNAME = 'owner';
const OWNER_PASSWORD = 'owner123';

// ===== TAG SYSTEM =====
function getUserTag(level) {
    if (level >= 50 && level <= 900) return 'SEPUH';
    if (level >= 41 && level <= 50) return 'WIBU PEMULA';
    if (level >= 31 && level <= 40) return 'WIBU BIASA';
    if (level >= 21 && level <= 30) return 'WIBU';
    if (level >= 11 && level <= 20) return 'KARBIT';
    if (level >= 1 && level <= 10) return 'KARBITAN';
    return 'KARBITAN';
}

// ===== SPLASH SCREEN =====
window.addEventListener('load', () => {
    setTimeout(() => {
        document.getElementById('splash-screen').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('splash-screen').style.display = 'none';
            checkAuthState();
        }, 500);
    }, 2000);
});

// ===== AUTH STATE =====
function checkAuthState() {
    auth.onAuthStateChanged((user) => {
        if (user) {
            currentUser = user;
            loadUserData(user.uid);
        } else {
            showAuthScreen();
        }
    });
}

function showAuthScreen() {
    document.getElementById('auth-screen').classList.remove('hidden');
    document.getElementById('main-app').classList.add('hidden');
}

function showMainApp() {
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('main-app').classList.remove('hidden');
}

// ===== AUTH TABS =====
function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');

    if (tab === 'member') {
        document.getElementById('member-auth').classList.remove('hidden');
        document.getElementById('owner-auth').classList.add('hidden');
    } else {
        document.getElementById('member-auth').classList.add('hidden');
        document.getElementById('owner-auth').classList.remove('hidden');
    }
}

// ===== GOOGLE LOGIN =====
function googleLogin() {
    const provider = new firebase.auth.GoogleAuthProvider();
    auth.signInWithPopup(provider)
        .then((result) => {
            const user = result.user;
            createUserData(user.uid, {
                name: user.displayName,
                email: user.email,
                photoURL: user.photoURL,
                role: 'member',
                level: 1,
                xp: 0,
                coins: 1000,
                tag: 'KARBITAN',
                id: generateUserId()
            });
        })
        .catch((error) => {
            alert('Error: ' + error.message);
        });
}

// ===== EMAIL/PASSWORD AUTH =====
function memberLogin() {
    const email = document.getElementById('member-email').value;
    const password = document.getElementById('member-password').value;

    if (!email || !password) {
        alert('Isi email dan password!');
        return;
    }

    auth.signInWithEmailAndPassword(email, password)
        .catch((error) => {
            alert('Error: ' + error.message);
        });
}

function memberRegister() {
    const email = document.getElementById('member-email').value;
    const password = document.getElementById('member-password').value;

    if (!email || !password) {
        alert('Isi email dan password!');
        return;
    }

    auth.createUserWithEmailAndPassword(email, password)
        .then((result) => {
            const user = result.user;
            createUserData(user.uid, {
                name: email.split('@')[0],
                email: email,
                photoURL: 'https://via.placeholder.com/100',
                role: 'member',
                level: 1,
                xp: 0,
                coins: 1000,
                tag: 'KARBITAN',
                id: generateUserId()
            });
        })
        .catch((error) => {
            alert('Error: ' + error.message);
        });
}

// ===== OWNER LOGIN =====
function ownerLogin() {
    const username = document.getElementById('owner-username').value;
    const password = document.getElementById('owner-password').value;
    const code = document.getElementById('owner-code').value;

    if (username === OWNER_USERNAME && password === OWNER_PASSWORD && code === OWNER_CODE) {
        // Create owner session
        const ownerData = {
            uid: 'owner_' + Date.now(),
            name: 'Owner',
            email: 'owner@animeku.com',
            photoURL: 'https://via.placeholder.com/100',
            role: 'owner',
            level: 999,
            xp: 999999,
            coins: 999999999,
            tag: 'OWNER',
            id: 'OWNER001'
        };

        currentUser = { uid: ownerData.uid };
        userData = ownerData;

        // Save to localStorage for persistence
        localStorage.setItem('animeku_owner', JSON.stringify(ownerData));

        showMainApp();
        updateUI();
        loadAnimeData();
    } else {
        alert('Username, password, atau kode owner salah!');
    }
}

// ===== USER DATA MANAGEMENT =====
function generateUserId() {
    return 'AK' + Math.random().toString(36).substr(2, 6).toUpperCase();
}

function createUserData(uid, data) {
    db.ref('users/' + uid).set(data)
        .then(() => {
            console.log('User data created');
        })
        .catch((error) => {
            console.error('Error:', error);
        });
}

function loadUserData(uid) {
    // Check if owner login
    const ownerData = localStorage.getItem('animeku_owner');
    if (ownerData) {
        userData = JSON.parse(ownerData);
        currentUser = { uid: userData.uid };
        showMainApp();
        updateUI();
        loadAnimeData();
        return;
    }

    db.ref('users/' + uid).once('value')
        .then((snapshot) => {
            if (snapshot.exists()) {
                userData = snapshot.val();
                showMainApp();
                updateUI();
                loadAnimeData();
            } else {
                // Create new user data
                const newUserData = {
                    name: currentUser.displayName || 'User',
                    email: currentUser.email,
                    photoURL: currentUser.photoURL || 'https://via.placeholder.com/100',
                    role: 'member',
                    level: 1,
                    xp: 0,
                    coins: 1000,
                    tag: 'KARBITAN',
                    id: generateUserId()
                };
                createUserData(uid, newUserData);
                userData = newUserData;
                showMainApp();
                updateUI();
                loadAnimeData();
            }
        })
        .catch((error) => {
            console.error('Error:', error);
        });
}

// ===== UPDATE UI =====
function updateUI() {
    if (!userData) return;

    // Update header
    document.getElementById('user-coins').textContent = userData.coins || 0;
    document.getElementById('header-avatar').src = userData.photoURL || 'https://via.placeholder.com/40';

    // Update profile
    document.getElementById('profile-name').textContent = userData.name || 'User';
    document.getElementById('profile-tag').textContent = userData.tag || getUserTag(userData.level || 1);
    document.getElementById('profile-id').textContent = userData.id || '-';
    document.getElementById('profile-level').textContent = userData.level || 1;
    document.getElementById('profile-xp').textContent = (userData.xp || 0) + '/100 XP';
    document.getElementById('profile-avatar').src = userData.photoURL || 'https://via.placeholder.com/100';

    // Update level progress
    const xpPercent = ((userData.xp || 0) / 100) * 100;
    document.getElementById('level-progress').style.width = xpPercent + '%';

    // Update stats
    document.getElementById('stat-coins').textContent = userData.coins || 0;
    document.getElementById('stat-watched').textContent = userData.watched || 0;
    document.getElementById('stat-comments').textContent = userData.comments || 0;

    // Show/hide owner/admin settings
    if (userData.role === 'owner') {
        document.getElementById('owner-settings').style.display = 'block';
        document.getElementById('admin-settings').style.display = 'none';
    } else if (userData.role === 'admin') {
        document.getElementById('owner-settings').style.display = 'none';
        document.getElementById('admin-settings').style.display = 'block';
    } else {
        document.getElementById('owner-settings').style.display = 'none';
        document.getElementById('admin-settings').style.display = 'none';
    }

    // Check GIF badge
    if (userData.items && userData.items.includes('gif_premium')) {
        document.getElementById('gif-badge').classList.add('active');
    }

    // Load daily rewards
    loadDailyRewards();

    // Load messages
    loadMessages();
}

// ===== NAVIGATION =====
function navigate(page) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));

    // Show selected page
    const pageElement = document.getElementById('page-' + page);
    if (pageElement) {
        pageElement.classList.remove('hidden');
        pageElement.classList.add('active');
    }

    // Update nav
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    event.target.closest('.nav-item').classList.add('active');

    currentPage = page;

    // Page-specific loading
    if (page === 'shop') {
        loadShopItems('border');
    } else if (page === 'puzzle') {
        initPuzzle();
    } else if (page === 'messages') {
        loadMessages();
    } else if (page === 'feed') {
        loadFeed();
    }
}

// ===== DAILY REWARDS =====
function loadDailyRewards() {
    const rewardsGrid = document.getElementById('rewards-grid');
    rewardsGrid.innerHTML = '';

    const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    const rewards = [1000, 1500, 2000, 2500, 3000, 5000, 10000];

    const today = new Date().getDay();
    const savedRewards = JSON.parse(localStorage.getItem('animeku_rewards') || '[]');

    days.forEach((day, index) => {
        const rewardItem = document.createElement('div');
        rewardItem.className = 'reward-item';

        if (savedRewards.includes(index)) {
            rewardItem.classList.add('claimed');
        }

        if (index === today - 1) {
            rewardItem.classList.add('today');
        }

        rewardItem.innerHTML = `
            <div class="reward-day">${day}</div>
            <div class="reward-icon">🪙</div>
            <div class="reward-coin">${rewards[index]}</div>
        `;

        rewardItem.onclick = () => claimReward(index, rewards[index]);
        rewardsGrid.appendChild(rewardItem);
    });
}

function claimReward(day, amount) {
    const savedRewards = JSON.parse(localStorage.getItem('animeku_rewards') || '[]');

    if (savedRewards.includes(day)) {
        alert('Reward hari ini sudah diambil!');
        return;
    }

    if (day !== new Date().getDay() - 1) {
        alert('Belum waktunya!');
        return;
    }

    savedRewards.push(day);
    localStorage.setItem('animeku_rewards', JSON.stringify(savedRewards));

    // Add coins
    addCoins(amount);

    // Reload rewards
    loadDailyRewards();

    alert(`Berhasil claim ${amount} coin!`);
}

function addCoins(amount) {
    if (!userData) return;

    userData.coins = (userData.coins || 0) + amount;

    // Update UI
    document.getElementById('user-coins').textContent = userData.coins;
    document.getElementById('stat-coins').textContent = userData.coins;

    // Save to database
    if (userData.role !== 'owner') {
        db.ref('users/' + currentUser.uid + '/coins').set(userData.coins);
    }
}

// ===== ANIME DATA =====
function loadAnimeData() {
    // Load from Firebase or use demo data
    const demoAnime = [
        {
            id: 1,
            title: 'Attack on Titan',
            category: 'action',
            poster: 'https://via.placeholder.com/300x400/1a1a1a/fff?text=AOT',
            episodes: 25,
            views: 1000000,
            description: 'Humanity fights against giant humanoid Titans.',
            videoUrl: 'https://www.youtube.com/embed/LKv7HhdX5hM'
        },
        {
            id: 2,
            title: 'Demon Slayer',
            category: 'action',
            poster: 'https://via.placeholder.com/300x400/1a1a1a/fff?text=DS',
            episodes: 26,
            views: 800000,
            description: 'A boy becomes a demon slayer to save his sister.',
            videoUrl: 'https://www.youtube.com/embed/LKv7HhdX5hM'
        },
        {
            id: 3,
            title: 'Your Name',
            category: 'romance',
            poster: 'https://via.placeholder.com/300x400/1a1a1a/fff?text=YN',
            episodes: 1,
            views: 500000,
            description: 'Two teenagers swap bodies and fall in love.',
            videoUrl: 'https://www.youtube.com/embed/LKv7HhdX5hM'
        },
        {
            id: 4,
            title: 'One Piece',
            category: 'action',
            poster: 'https://via.placeholder.com/300x400/1a1a1a/fff?text=OP',
            episodes: 1000,
            views: 2000000,
            description: 'Pirate adventure to find the ultimate treasure.',
            videoUrl: 'https://www.youtube.com/embed/LKv7HhdX5hM'
        }
    ];

    renderAnimeGrid(demoAnime, 'anime-grid');
    renderAnimeGrid(demoAnime.slice(0, 2), 'recommend-grid');
}

function renderAnimeGrid(animeList, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    animeList.forEach(anime => {
        const card = document.createElement('div');
        card.className = 'anime-card';
        card.innerHTML = `
            <img src="${anime.poster}" alt="${anime.title}" class="anime-poster">
            <div class="anime-info">
                <div class="anime-title">${anime.title}</div>
                <div class="anime-meta">
                    <span>${anime.episodes} eps</span>
                    <span>${formatViews(anime.views)}</span>
                </div>
            </div>
        `;
        card.onclick = () => watchAnime(anime);
        container.appendChild(card);
    });
}

function formatViews(views) {
    if (views >= 1000000) return (views / 1000000).toFixed(1) + 'M';
    if (views >= 1000) return (views / 1000).toFixed(1) + 'K';
    return views.toString();
}

function filterAnime(category) {
    // Filter logic here
    console.log('Filter:', category);
}

// ===== WATCH ANIME =====
function watchAnime(anime) {
    currentAnime = anime;
    currentEpisode = 1;

    // Navigate to watch page
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    document.getElementById('page-watch').classList.remove('hidden');
    document.getElementById('page-watch').classList.add('active');

    // Update watch page
    document.getElementById('watch-title').textContent = anime.title;
    document.getElementById('watch-episode-num').textContent = '1';
    document.getElementById('watch-views').textContent = formatViews(anime.views) + ' views';
    document.getElementById('video-iframe').src = anime.videoUrl;

    // Generate episode buttons
    const episodeGrid = document.getElementById('episode-grid');
    episodeGrid.innerHTML = '';

    for (let i = 1; i <= Math.min(anime.episodes, 12); i++) {
        const btn = document.createElement('button');
        btn.className = 'episode-btn' + (i === 1 ? ' active' : '');
        btn.textContent = i;
        btn.onclick = () => switchEpisode(i);
        episodeGrid.appendChild(btn);
    }

    // Load comments
    loadComments(anime.id);

    // Add watch XP and coins
    addXP(10);

    // Simulate episode completion for coins
    setTimeout(() => {
        addCoins(1000);
        alert('+1000 coin untuk menonton episode ini!');
    }, 5000);
}

function switchEpisode(episode) {
    currentEpisode = episode;
    document.getElementById('watch-episode-num').textContent = episode;

    document.querySelectorAll('.episode-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

function toggleFullscreen() {
    const iframe = document.getElementById('video-iframe');
    if (iframe.requestFullscreen) {
        iframe.requestFullscreen();
    }
}

// ===== COMMENTS =====
function loadComments(animeId) {
    const commentsList = document.getElementById('comments-list');
    commentsList.innerHTML = '';

    // Demo comments
    const comments = [
        { user: 'User1', tag: 'WIBU', text: 'Anime ini keren banget!', avatar: 'https://via.placeholder.com/32', likes: 10 },
        { user: 'User2', tag: 'KARBIT', text: 'Episode terbaru mantap!', avatar: 'https://via.placeholder.com/32', likes: 5 }
    ];

    comments.forEach(comment => {
        const commentItem = document.createElement('div');
        commentItem.className = 'comment-item';
        commentItem.innerHTML = `
            <div class="comment-header">
                <img src="${comment.avatar}" alt="${comment.user}" class="comment-avatar">
                <span class="comment-user">${comment.user}</span>
                <span class="comment-tag">${comment.tag}</span>
            </div>
            <div class="comment-text">${comment.text}</div>
            <div class="comment-actions">
                <span class="comment-action" onclick="likeComment(this)">❤️ ${comment.likes}</span>
                <span class="comment-action" onclick="replyComment()">💬 Reply</span>
            </div>
        `;
        commentsList.appendChild(commentItem);
    });
}

function addComment() {
    const input = document.getElementById('comment-input');
    const text = input.value.trim();

    if (!text) return;

    if (!userData) return;

    const commentsList = document.getElementById('comments-list');
    const commentItem = document.createElement('div');
    commentItem.className = 'comment-item';
    commentItem.innerHTML = `
        <div class="comment-header">
            <img src="${userData.photoURL || 'https://via.placeholder.com/32'}" alt="${userData.name}" class="comment-avatar">
            <span class="comment-user">${userData.name}</span>
            <span class="comment-tag">${userData.tag || getUserTag(userData.level || 1)}</span>
        </div>
        <div class="comment-text">${text}</div>
        <div class="comment-actions">
            <span class="comment-action" onclick="likeComment(this)">❤️ 0</span>
            <span class="comment-action" onclick="replyComment()">💬 Reply</span>
        </div>
    `;

    commentsList.insertBefore(commentItem, commentsList.firstChild);
    input.value = '';

    // Add XP
    addXP(5);
}

function likeComment(element) {
    const text = element.textContent;
    const likes = parseInt(text.split(' ')[1]) + 1;
    element.textContent = '❤️ ' + likes;
}

function replyComment() {
    document.getElementById('comment-input').focus();
}

// ===== XP & LEVEL SYSTEM =====
function addXP(amount) {
    if (!userData) return;

    userData.xp = (userData.xp || 0) + amount;

    // Level up check
    if (userData.xp >= 100) {
        userData.level = (userData.level || 1) + 1;
        userData.xp = userData.xp - 100;
        userData.tag = getUserTag(userData.level);

        alert(`Level up! Kamu sekarang level ${userData.level} - ${userData.tag}`);
    }

    // Update UI
    updateUI();

    // Save to database
    if (userData.role !== 'owner') {
        db.ref('users/' + currentUser.uid).update({
            xp: userData.xp,
            level: userData.level,
            tag: userData.tag
        });
    }
}

// ===== SEARCH =====
function realtimeSearch() {
    const query = document.getElementById('search-input').value.toLowerCase();

    if (query.length < 2) return;

    // Search anime
    const animeResults = document.getElementById('search-anime-results');
    animeResults.innerHTML = '<div style="color: #888; text-align: center; padding: 20px;">Cari anime...</div>';

    // Search users
    const userResults = document.getElementById('search-user-results');
    userResults.innerHTML = '<div style="color: #888; text-align: center; padding: 20px;">Cari user...</div>';
}

function search() {
    const query = document.getElementById('search-input').value.toLowerCase();

    if (!query) return;

    // Demo search results
    const animeResults = document.getElementById('search-anime-results');
    animeResults.innerHTML = `
        <div class="anime-grid">
            <div class="anime-card" onclick="watchAnime({id: 1, title: 'Attack on Titan', poster: 'https://via.placeholder.com/300x400/1a1a1a/fff?text=AOT', episodes: 25, views: 1000000, videoUrl: 'https://www.youtube.com/embed/LKv7HhdX5hM'})">
                <img src="https://via.placeholder.com/300x400/1a1a1a/fff?text=AOT" alt="AOT" class="anime-poster">
                <div class="anime-info">
                    <div class="anime-title">Attack on Titan</div>
                    <div class="anime-meta"><span>25 eps</span><span>1M views</span></div>
                </div>
            </div>
        </div>
    `;
}

function switchSearchTab(tab) {
    document.querySelectorAll('.search-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');

    if (tab === 'anime') {
        document.getElementById('search-anime-results').classList.remove('hidden');
        document.getElementById('search-user-results').classList.add('hidden');
    } else {
        document.getElementById('search-anime-results').classList.add('hidden');
        document.getElementById('search-user-results').classList.remove('hidden');
    }
}

// ===== PROFILE FUNCTIONS =====
function showProfile() {
    navigate('profile');
}

function showHistory() {
    alert('Fitur riwayat nonton coming soon!');
}

function showShop() {
    navigate('shop');
}

function showPuzzle() {
    navigate('puzzle');
}

function showSettings() {
    navigate('settings');
}

function showMessages() {
    navigate('messages');
}

function showCoinInfo() {
    alert(`Coin kamu: ${userData?.coins || 0}\n\nCara dapat coin:\n- Daily Rewards: 1.000/hari\n- Nonton anime: 1.000/eps\n- Puzzle Game: 5.000-20.000`);
}

// ===== SHOP =====
const shopItems = {
    border: [
        { id: 'border_gold', name: 'Border Gold', desc: 'Border emas mewah', price: 5000, icon: '🟡' },
        { id: 'border_rainbow', name: 'Border Rainbow', desc: 'Border berwarna-warni', price: 10000, icon: '🌈' },
        { id: 'border_neon', name: 'Border Neon', desc: 'Border neon glowing', price: 15000, icon: '💡' }
    ],
    banner: [
        { id: 'banner_anime', name: 'Banner Anime', desc: 'Banner dengan tema anime', price: 8000, icon: '🎌' },
        { id: 'banner_galaxy', name: 'Banner Galaxy', desc: 'Banner galaksi', price: 12000, icon: '🌌' },
        { id: 'banner_fire', name: 'Banner Fire', desc: 'Banner api berkobar', price: 15000, icon: '🔥' }
    ],
    badge: [
        { id: 'badge_newbie', name: 'Badge Newbie', desc: 'Badge untuk pemula', price: 2000, icon: '🌱' },
        { id: 'badge_pro', name: 'Badge Pro', desc: 'Badge pro player', price: 5000, icon: '⭐' },
        { id: 'badge_legend', name: 'Badge Legend', desc: 'Badge legendaris', price: 10000, icon: '👑' }
    ],
    vip: [
        { id: 'vip_bronze', name: 'VIP Bronze', desc: 'Status VIP Bronze', price: 25000, icon: '🥉' },
        { id: 'vip_silver', name: 'VIP Silver', desc: 'Status VIP Silver', price: 50000, icon: '🥈' },
        { id: 'vip_gold', name: 'VIP Gold', desc: 'Status VIP Gold', price: 100000, icon: '🥇' },
        { id: 'vip_diamond', name: 'VIP Diamond', desc: 'Status VIP Diamond', price: 250000, icon: '💎' },
        { id: 'vip_master', name: 'VIP Master', desc: 'Status VIP Master', price: 500000, icon: '🔥' }
    ],
    gif: [
        { id: 'gif_premium', name: 'GIF Profile Premium', desc: 'GIF eksklusif untuk profile', price: 100000, icon: '🎭' }
    ]
};

function loadShopItems(category) {
    const container = document.getElementById('shop-items');
    container.innerHTML = '';

    const items = shopItems[category] || [];

    items.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'shop-item';

        const isOwned = userData?.items?.includes(item.id);

        itemDiv.innerHTML = `
            <div class="shop-item-preview">${item.icon}</div>
            <div class="shop-item-info">
                <div class="shop-item-name">${item.name}</div>
                <div class="shop-item-desc">${item.desc}</div>
                <div class="shop-item-price">🪙 ${item.price.toLocaleString()}</div>
            </div>
            <button class="shop-item-btn ${isOwned ? 'owned' : ''}" onclick="buyItem('${item.id}', ${item.price})">
                ${isOwned ? 'Dimiliki' : 'Beli'}
            </button>
        `;

        container.appendChild(itemDiv);
    });
}

function switchShopTab(category) {
    document.querySelectorAll('.shop-tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    loadShopItems(category);
}

function buyItem(itemId, price) {
    if (!userData) return;

    if (userData.items && userData.items.includes(itemId)) {
        alert('Item sudah dimiliki!');
        return;
    }

    if (userData.coins < price) {
        alert('Coin tidak cukup!');
        return;
    }

    // Deduct coins
    userData.coins -= price;

    // Add item
    if (!userData.items) userData.items = [];
    userData.items.push(itemId);

    // Update UI
    updateUI();
    loadShopItems(document.querySelector('.shop-tab.active').textContent.toLowerCase());

    alert('Berhasil membeli item!');

    // Save to database
    if (userData.role !== 'owner') {
        db.ref('users/' + currentUser.uid).update({
            coins: userData.coins,
            items: userData.items
        });
    }
}

// ===== PUZZLE GAME =====
function initPuzzle() {
    document.getElementById('puzzle-coins').textContent = userData?.coins || 0;
}

function setPuzzleMode(mode) {
    puzzleMode = mode;
    document.querySelectorAll('.puzzle-mode-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
}

function startPuzzle() {
    const grid = document.getElementById('puzzle-grid');
    grid.innerHTML = '';

    let score = 0;
    let streak = 0;
    let timer = 0;
    let activeCell = null;
    let gameActive = true;

    document.getElementById('puzzle-score').textContent = '0';
    document.getElementById('puzzle-streak').textContent = '0';
    document.getElementById('puzzle-timer').textContent = '0';

    // Create 4x4 grid
    for (let i = 0; i < 16; i++) {
        const cell = document.createElement('div');
        cell.className = 'puzzle-cell';
        cell.dataset.index = i;
        grid.appendChild(cell);
    }

    // Start timer
    const timerInterval = setInterval(() => {
        if (!gameActive) {
            clearInterval(timerInterval);
            return;
        }
        timer++;
        document.getElementById('puzzle-timer').textContent = timer;
    }, 1000);

    // Game logic
    function nextRound() {
        if (!gameActive) return;

        // Clear previous
        document.querySelectorAll('.puzzle-cell').forEach(c => {
            c.classList.remove('active', 'correct', 'wrong');
            c.textContent = '';
        });

        // Random cell
        const randomIndex = Math.floor(Math.random() * 16);
        const cells = document.querySelectorAll('.puzzle-cell');
        activeCell = cells[randomIndex];
        activeCell.classList.add('active');
        activeCell.textContent = '👆';

        // Click handler
        const clickHandler = (e) => {
            if (!gameActive) return;

            const clicked = e.target;

            if (clicked === activeCell) {
                clicked.classList.remove('active');
                clicked.classList.add('correct');
                clicked.textContent = '✅';

                score++;
                streak++;

                document.getElementById('puzzle-score').textContent = score;
                document.getElementById('puzzle-streak').textContent = streak;

                // Check win condition
                if (puzzleMode === 'exclusive' && score >= 200) {
                    gameActive = false;
                    clearInterval(timerInterval);
                    addCoins(20000);
                    alert('🎉 Selamat! Skor 200! Dapat 20.000 coin!');
                    return;
                }

                // Remove listeners
                cells.forEach(c => c.removeEventListener('click', clickHandler));

                // Next round with delay
                if (puzzleMode === 'normal') {
                    setTimeout(nextRound, 5000);
                } else {
                    setTimeout(nextRound, 500);
                }
            } else {
                clicked.classList.add('wrong');
                streak = 0;
                document.getElementById('puzzle-streak').textContent = streak;

                if (puzzleMode === 'exclusive') {
                    gameActive = false;
                    clearInterval(timerInterval);
                    alert('Game Over! Streak putus. Coba lagi!');
                }
            }
        };

        cells.forEach(c => c.addEventListener('click', clickHandler));
    }

    nextRound();
}

// ===== MESSAGES / INVITATIONS =====
function loadMessages() {
    const messagesList = document.getElementById('messages-list');
    messagesList.innerHTML = '';

    // Load invitations from Firebase
    if (userData && userData.role === 'member') {
        db.ref('invitations/' + currentUser.uid).once('value')
            .then((snapshot) => {
                const invitations = snapshot.val();
                if (invitations) {
                    Object.keys(invitations).forEach((key) => {
                        const invite = invitations[key];
                        const messageItem = document.createElement('div');
                        messageItem.className = 'message-item';
                        messageItem.innerHTML = `
                            <div class="message-header">
                                <span class="message-title">📩 Undangan Admin</span>
                            </div>
                            <div class="message-text">${invite.from} mengundang kamu menjadi Admin!</div>
                            <div class="message-actions">
                                <button class="message-btn accept" onclick="acceptInvite('${key}', '${invite.from}')">Terima</button>
                                <button class="message-btn decline" onclick="declineInvite('${key}')">Tolak</button>
                            </div>
                        `;
                        messagesList.appendChild(messageItem);
                    });

                    // Update badge
                    const count = Object.keys(invitations).length;
                    const badge = document.getElementById('notif-badge');
                    if (count > 0) {
                        badge.textContent = count;
                        badge.classList.remove('hidden');
                    }
                }
            });
    }
}

function acceptInvite(inviteId, fromUser) {
    if (!userData) return;

    // Update user role
    userData.role = 'admin';

    // Save to database
    if (userData.role !== 'owner') {
        db.ref('users/' + currentUser.uid + '/role').set('admin');
        db.ref('invitations/' + currentUser.uid + '/' + inviteId).remove();
    }

    alert('Selamat! Kamu sekarang Admin!');
    updateUI();
    loadMessages();
}

function declineInvite(inviteId) {
    if (!userData) return;

    db.ref('invitations/' + currentUser.uid + '/' + inviteId).remove()
        .then(() => {
            loadMessages();
        });
}

// ===== INVITE ADMIN =====
function showInviteAdmin() {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    document.getElementById('page-invite').classList.remove('hidden');
    document.getElementById('page-invite').classList.add('active');

    loadInviteList();
}

function sendInvite() {
    const userId = document.getElementById('invite-user-id').value.trim();

    if (!userId) {
        alert('Masukkan ID user!');
        return;
    }

    // Find user by ID
    db.ref('users').orderByChild('id').equalTo(userId).once('value')
        .then((snapshot) => {
            if (snapshot.exists()) {
                const userKey = Object.keys(snapshot.val())[0];

                // Send invitation
                db.ref('invitations/' + userKey).push({
                    from: userData.name || 'Owner',
                    fromId: currentUser.uid,
                    timestamp: Date.now(),
                    status: 'pending'
                });

                alert('Undangan terkirim!');
                document.getElementById('invite-user-id').value = '';
                loadInviteList();
            } else {
                alert('User tidak ditemukan!');
            }
        });
}

function loadInviteList() {
    const inviteList = document.getElementById('invite-list');
    inviteList.innerHTML = '';

    // Load sent invitations
    db.ref('invitations').once('value')
        .then((snapshot) => {
            const invitations = snapshot.val();
            if (invitations) {
                Object.keys(invitations).forEach((userKey) => {
                    const userInvites = invitations[userKey];
                    Object.keys(userInvites).forEach((inviteKey) => {
                        const invite = userInvites[inviteKey];
                        if (invite.fromId === currentUser.uid) {
                            const item = document.createElement('div');
                            item.className = 'invite-item';
                            item.innerHTML = `
                                <div class="invite-item-info">Ke: ${userKey}</div>
                                <div class="invite-item-status ${invite.status}">${invite.status}</div>
                            `;
                            inviteList.appendChild(item);
                        }
                    });
                });
            }
        });
}

// ===== UPLOAD ANIME =====
function showUpload() {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    document.getElementById('page-upload').classList.remove('hidden');
    document.getElementById('page-upload').classList.add('active');
}

function uploadAnime() {
    const title = document.getElementById('upload-title').value;
    const category = document.getElementById('upload-category').value;
    const desc = document.getElementById('upload-desc').value;
    const poster = document.getElementById('upload-poster').value;
    const video = document.getElementById('upload-video').value;
    const episodes = parseInt(document.getElementById('upload-episodes').value);

    if (!title || !video) {
        alert('Judul dan URL video wajib diisi!');
        return;
    }

    const animeData = {
        title,
        category: category || 'action',
        description: desc || '',
        poster: poster || 'https://via.placeholder.com/300x400/1a1a1a/fff?text=ANIME',
        videoUrl: video,
        episodes: episodes || 1,
        views: 0,
        uploadedBy: currentUser.uid,
        uploadedAt: Date.now()
    };

    db.ref('anime').push(animeData)
        .then(() => {
            alert('Anime berhasil diupload!');
            // Clear form
            document.getElementById('upload-title').value = '';
            document.getElementById('upload-category').value = '';
            document.getElementById('upload-desc').value = '';
            document.getElementById('upload-poster').value = '';
            document.getElementById('upload-video').value = '';
            document.getElementById('upload-episodes').value = '';
        })
        .catch((error) => {
            alert('Error: ' + error.message);
        });
}

// ===== FEED =====
function loadFeed() {
    const feedList = document.getElementById('feed-list');
    feedList.innerHTML = '';

    // Demo feed
    const feeds = [
        { user: 'User1', tag: 'WIBU', avatar: 'https://via.placeholder.com/40', content: 'Anime baru keren banget!', time: '2 jam yang lalu', likes: 15 },
        { user: 'User2', tag: 'SEPUH', avatar: 'https://via.placeholder.com/40', content: 'Siapa yang sudah nonton episode terbaru?', time: '5 jam yang lalu', likes: 32 }
    ];

    feeds.forEach(feed => {
        const feedItem = document.createElement('div');
        feedItem.className = 'feed-item';
        feedItem.innerHTML = `
            <div class="feed-header">
                <img src="${feed.avatar}" alt="${feed.user}" class="feed-avatar">
                <div class="feed-user-info">
                    <div class="feed-username">${feed.user}</div>
                    <div class="feed-tag">${feed.tag}</div>
                </div>
                <div class="feed-time">${feed.time}</div>
            </div>
            <div class="feed-content">${feed.content}</div>
            <div class="feed-actions">
                <span class="feed-action" onclick="likeFeed(this)">❤️ ${feed.likes}</span>
                <span class="feed-action">💬 Komentar</span>
                <span class="feed-action">🔄 Share</span>
            </div>
        `;
        feedList.appendChild(feedItem);
    });
}

function postFeed() {
    const input = document.getElementById('feed-input');
    const content = input.value.trim();

    if (!content) return;
    if (!userData) return;

    const feedList = document.getElementById('feed-list');
    const feedItem = document.createElement('div');
    feedItem.className = 'feed-item';
    feedItem.innerHTML = `
        <div class="feed-header">
            <img src="${userData.photoURL || 'https://via.placeholder.com/40'}" alt="${userData.name}" class="feed-avatar">
            <div class="feed-user-info">
                <div class="feed-username">${userData.name}</div>
                <div class="feed-tag">${userData.tag || getUserTag(userData.level || 1)}</div>
            </div>
            <div class="feed-time">Baru saja</div>
        </div>
        <div class="feed-content">${content}</div>
        <div class="feed-actions">
            <span class="feed-action" onclick="likeFeed(this)">❤️ 0</span>
            <span class="feed-action">💬 Komentar</span>
            <span class="feed-action">🔄 Share</span>
        </div>
    `;

    feedList.insertBefore(feedItem, feedList.firstChild);
    input.value = '';

    // Add XP
    addXP(5);
}

function likeFeed(element) {
    const text = element.textContent;
    const likes = parseInt(text.split(' ')[1]) + 1;
    element.textContent = '❤️ ' + likes;
}

// ===== SETTINGS =====
function editProfile() {
    alert('Fitur edit profile coming soon!');
}

function changePassword() {
    alert('Fitur ganti password coming soon!');
}

function showEventManager() {
    alert('Fitur kelola event coming soon!');
}

function showUserManager() {
    alert('Fitur kelola user coming soon!');
}

function showAbout() {
    alert('Animeku v2.0\n\nStreaming Anime Terbaik\nDibuat dengan ❤️');
}

function logout() {
    if (confirm('Yakin mau logout?')) {
        // Clear owner data
        localStorage.removeItem('animeku_owner');

        // Firebase logout
        auth.signOut().then(() => {
            currentUser = null;
            userData = null;
            showAuthScreen();
        }).catch(() => {
            currentUser = null;
            userData = null;
            showAuthScreen();
        });
    }
}

// ===== COIN INFO =====
function showCoinInfo() {
    alert(`🪙 Coin System

Coin kamu: ${userData?.coins || 0}

Cara dapat coin:
• Daily Rewards: 1.000/hari
• Nonton Anime: 1.000/episode  
• Puzzle Mode Eksklusif: 20.000 (skor 200)
• Puzzle Mode Biasa: 5.000 (dengan jeda)`);
}

// ===== INITIALIZATION =====
console.log('🎌 Animeku v2.0 loaded!');
