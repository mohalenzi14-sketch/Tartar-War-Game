// ============================================
// لعبة حرب التتار - Tartar War Game
// ============================================

// متغيرات اللعبة الرئيسية
let gameState = {
    playerName: 'السلطان العظيم',
    level: 1,
    points: 0,
    
    // الموارد
    resources: {
        gold: 5000,
        grain: 3000,
        iron: 2000,
        defense: 100
    },
    
    // معدل الإنتاج في الثانية
    resourceRates: {
        gold: 50,
        grain: 30,
        iron: 20
    },
    
    // الجيش
    army: {
        swordsman: 50,        // فارس
        archer: 30,          // رمّاح
        cavalry: 20,         // فرسان
        wizard: 5            // ساحر
    },
    
    // قوة الجيش
    armyPower: {
        swordsman: { attack: 5, defense: 3, cost: { gold: 100, grain: 50 } },
        archer: { attack: 8, defense: 2, cost: { gold: 150, grain: 40 } },
        cavalry: { attack: 12, defense: 4, cost: { gold: 200, grain: 100 } },
        wizard: { attack: 15, defense: 1, cost: { gold: 300, grain: 200 } }
    },
    
    // الحصن
    fortress: {
        health: 100,
        maxHealth: 100,
        defense: 50,
        level: 1
    },
    
    // الأعداء الموجودين
    enemies: [
        { id: 1, name: 'الخان الأول', power: 300, army: { swordsman: 40, archer: 20 } },
        { id: 2, name: 'الخان الثاني', power: 500, army: { swordsman: 60, archer: 30 } },
        { id: 3, name: 'الخان الثالث', power: 800, army: { swordsman: 80, archer: 40, cavalry: 20 } },
        { id: 4, name: 'الملك التتاري', power: 1200, army: { swordsman: 100, archer: 50, cavalry: 40 } }
    ],
    
    selectedEnemy: null,
    lastUpdate: Date.now()
};

// ============================================
// تحديث الموارد بشكل مستمر
// ============================================
function updateResources() {
    const now = Date.now();
    const deltaSeconds = (now - gameState.lastUpdate) / 1000;
    gameState.lastUpdate = now;
    
    // تحديث الموارد
    gameState.resources.gold += gameState.resourceRates.gold * deltaSeconds;
    gameState.resources.grain += gameState.resourceRates.grain * deltaSeconds;
    gameState.resources.iron += gameState.resourceRates.iron * deltaSeconds;
    
    // تقريب الأرقام
    Object.keys(gameState.resources).forEach(key => {
        if (key !== 'defense') {
            gameState.resources[key] = Math.floor(gameState.resources[key]);
        }
    });
    
    updateDisplay();
}

// تحديث العرض
function updateDisplay() {
    // تحديث الموارد
    document.getElementById('gold').textContent = gameState.resources.gold;
    document.getElementById('grain').textContent = gameState.resources.grain;
    document.getElementById('iron').textContent = gameState.resources.iron;
    document.getElementById('defense').textContent = gameState.resources.defense;
    
    // معدلات الإنتاج
    document.getElementById('goldRate').textContent = `+${gameState.resourceRates.gold}/ثا`;
    document.getElementById('grainRate').textContent = `+${gameState.resourceRates.grain}/ثا`;
    document.getElementById('ironRate').textContent = `+${gameState.resourceRates.iron}/ثا`;
    
    // معلومات اللاعب
    document.getElementById('playerName').textContent = gameState.playerName;
    document.getElementById('playerLevel').textContent = gameState.level;
    document.getElementById('playerPoints').textContent = gameState.points;
    
    // الجيش
    updateArmyDisplay();
    
    // الحصن
    document.getElementById('fortressHealth').textContent = gameState.fortress.health;
    document.getElementById('fortressDefense').textContent = gameState.fortress.defense;
}

// عرض الجيش
function updateArmyDisplay() {
    const armyGrid = document.getElementById('armyGrid');
    if (!armyGrid) return;
    
    armyGrid.innerHTML = '';
    
    const armyNames = {
        swordsman: { name: '⚔️ فارس', emoji: '⚔️' },
        archer: { name: '🏹 رماح', emoji: '🏹' },
        cavalry: { name: '🐴 فرسان', emoji: '🐴' },
        wizard: { name: '🧙 ساحر', emoji: '🧙' }
    };
    
    Object.keys(gameState.army).forEach(unitType => {
        const unitDiv = document.createElement('div');
        unitDiv.className = 'army-unit';
        unitDiv.innerHTML = `
            <div class="icon">${armyNames[unitType].emoji}</div>
            <div class="name">${armyNames[unitType].name}</div>
            <div class="count">${gameState.army[unitType]}</div>
        `;
        armyGrid.appendChild(unitDiv);
    });
}

// حساب قوة الجيش
function calculateArmyPower() {
    let totalAttack = 0;
    let totalDefense = 0;
    
    Object.keys(gameState.army).forEach(unitType => {
        totalAttack += gameState.army[unitType] * gameState.armyPower[unitType].attack;
        totalDefense += gameState.army[unitType] * gameState.armyPower[unitType].defense;
    });
    
    return { attack: totalAttack, defense: totalDefense };
}

// ============================================
// شاشة البداية
// ============================================
function startNewGame() {
    const playerName = prompt('أدخل اسمك (أو اترك فارغاً لاستخدام الاسم الافتراضي):');
    if (playerName) {
        gameState.playerName = playerName;
    }
    
    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('gameScreen').style.display = 'flex';
    updateDisplay();
    
    // بدء تحديث الموارد
    setInterval(updateResources, 100);
}

function showInstructions() {
    const instructions = `
        <h4>📖 نبذة عن اللعبة:</h4>
        <p>أنت حاكم إمبراطورية قوية! عليك جمع الموارد وبناء جيش قوي والدفاع عن حصنك ضد هجمات التتار والممالك الأخرى.</p>
        
        <h4>💰 الموارد:</h4>
        <p><strong>الذهب:</strong> العملة الأساسية لتدريب الجنود</p>
        <p><strong>الحبوب:</strong> لإطعام الجيش والسكان</p>
        <p><strong>الحديد:</strong> لبناء الدفاعات والأسلحة</p>
        
        <h4>⚔️ الجيش:</h4>
        <p><strong>الفرسان:</strong> موازنة بين الهجوم والدفاع</p>
        <p><strong>الرماة:</strong> هجوم قوي، دفاع ضعيف</p>
        <p><strong>فرسان المقاتلون:</strong> هجوم قوي جداً</p>
        <p><strong>السحرة:</strong> أقوى وحدات في اللعبة</p>
        
        <h4>🏰 الحصن:</h4>
        <p>حصنك هو قلب إمبراطوريتك. دافع عنه بقوة! يمكنك ترقيته لزيادة الدفاع.</p>
        
        <h4>⚡ الإجراءات:</h4>
        <p><strong>الهجوم:</strong> هاجم أعداءك لسرقة موارد أو كسب نقاط</p>
        <p><strong>الدفاع:</strong> قوّ دفاعات حصنك</p>
        <p><strong>التجسس:</strong> تعرّف على قوة العدو</p>
        <p><strong>التحالف:</strong> اصنع تحالفات مع لاعبين آخرين</p>
        
        <h4>🎯 الهدف:</h4>
        <p>اجمع أكبر عدد من النقاط وارتقِ إلى أعلى المستويات!</p>
    `;
    
    document.getElementById('instructionsContent').innerHTML = instructions;
    document.getElementById('instructionsModal').style.display = 'block';
}

function returnToStart() {
    if (confirm('هل أنت متأكد أنك تريد العودة إلى الشاشة الرئيسية؟')) {
        location.reload();
    }
}

// ============================================
// الإجراءات الأساسية
// ============================================
function showArmyTraining() {
    const trainingOptions = document.getElementById('trainingOptions');
    trainingOptions.innerHTML = '';
    
    const trainingData = [
        { type: 'swordsman', name: '⚔️ فارس', cost: { gold: 100, grain: 50 } },
        { type: 'archer', name: '🏹 رماح', cost: { gold: 150, grain: 40 } },
        { type: 'cavalry', name: '🐴 فرسان', cost: { gold: 200, grain: 100 } },
        { type: 'wizard', name: '🧙 ساحر', cost: { gold: 300, grain: 200 } }
    ];
    
    trainingData.forEach(unit => {
        const option = document.createElement('div');
        option.className = 'training-option';
        option.innerHTML = `
            <div class="icon">${unit.name.charAt(0)}</div>
            <div class="name">${unit.name}</div>
            <div class="cost">💰 ${unit.cost.gold} 🌾 ${unit.cost.grain}</div>
        `;
        option.onclick = () => trainUnit(unit.type, unit.cost);
        trainingOptions.appendChild(option);
    });
    
    document.getElementById('armyModal').style.display = 'block';
}

function trainUnit(unitType, cost) {
    if (gameState.resources.gold >= cost.gold && gameState.resources.grain >= cost.grain) {
        gameState.resources.gold -= cost.gold;
        gameState.resources.grain -= cost.grain;
        gameState.army[unitType]++;
        gameState.points += 10;
        
        alert(`✅ تم تدريب جندي جديد من نوع: ${unitType}`);
        closeModal('armyModal');
        updateDisplay();
    } else {
        alert('❌ ليس لديك موارد كافية!');
    }
}

function upgradeFortress() {
    const cost = gameState.fortress.level * 500;
    
    if (gameState.resources.gold >= cost) {
        gameState.resources.gold -= cost;
        gameState.fortress.level++;
        gameState.fortress.maxHealth += 50;
        gameState.fortress.health = gameState.fortress.maxHealth;
        gameState.fortress.defense += 20;
        gameState.points += 50;
        
        alert(`✅ تم ترقية الحصن إلى المستوى ${gameState.fortress.level}`);
        updateDisplay();
    } else {
        alert(`❌ تحتاج ${cost} ذهب لترقية الحصن`);
    }
}

function buildDefense() {
    const cost = 300;
    if (gameState.resources.iron >= cost) {
        gameState.resources.iron -= cost;
        gameState.resources.defense += 50;
        gameState.points += 20;
        
        alert('✅ تم بناء دفاع جديد!');
        updateDisplay();
    } else {
        alert('❌ تحتاج 300 حديد لبناء دفاع');
    }
}

function defendFortress() {
    gameState.fortress.health = gameState.fortress.maxHealth;
    alert('✅ تم تعزيز دفاع الحصن!');
    updateDisplay();
}

function trainingCenter() {
    showArmyTraining();
}

function spyOnEnemy() {
    scanEnemies();
}

function makeAlliance() {
    alert('🤝 قريباً: نظام التحالفات!');
}

// ============================================
// الخريطة والأعداء
// ============================================
function scanEnemies() {
    const mapGrid = document.getElementById('mapGrid');
    mapGrid.innerHTML = '';
    
    // عرض الحصن
    const fortress = document.createElement('div');
    fortress.className = 'map-tile';
    fortress.innerHTML = '🏰';
    fortress.onclick = () => alert('حصنك - الدفاع: ' + gameState.fortress.defense);
    mapGrid.appendChild(fortress);
    
    // عرض الأعداء
    gameState.enemies.forEach((enemy, index) => {
        const tile = document.createElement('div');
        tile.className = 'map-tile enemy';
        tile.innerHTML = '👹';
        tile.onclick = () => selectEnemy(index);
        mapGrid.appendChild(tile);
    });
    
    // عرض خانات فارغة
    for (let i = gameState.enemies.length + 1; i < 9; i++) {
        const empty = document.createElement('div');
        empty.className = 'map-tile';
        empty.innerHTML = '?';
        empty.style.opacity = '0.5';
        mapGrid.appendChild(empty);
    }
}

function selectEnemy(index) {
    gameState.selectedEnemy = index;
    const enemy = gameState.enemies[index];
    
    const battleInfo = document.createElement('div');
    battleInfo.id = 'battleInfo';
    battleInfo.innerHTML = `
        <div class="battle-info-row">
            <span>اسم العدو:</span>
            <span>${enemy.name}</span>
        </div>
        <div class="battle-info-row">
            <span>قوة الجيش:</span>
            <span>${enemy.power}</span>
        </div>
        <div class="battle-info-row">
            <span>الفرسان:</span>
            <span>${enemy.army.swordsman}</span>
        </div>
        <div class="battle-info-row">
            <span>الرماة:</span>
            <span>${enemy.army.archer || 0}</span>
        </div>
    `;
    
    const modalContent = document.querySelector('#battleModal .modal-content');
    const existingInfo = document.getElementById('battleInfo');
    if (existingInfo) {
        existingInfo.remove();
    }
    modalContent.insertBefore(battleInfo, modalContent.children[1]);
    
    document.getElementById('battleModal').style.display = 'block';
}

function attackEnemy() {
    if (gameState.selectedEnemy === null) {
        alert('❌ اختر عدواً أولاً');
        return;
    }
    
    document.getElementById('battleModal').style.display = 'block';
}

function executeBattle() {
    const enemy = gameState.enemies[gameState.selectedEnemy];
    const playerPower = calculateArmyPower();
    const playerAttack = playerPower.attack + Math.random() * 100;
    const enemyAttack = enemy.power + Math.random() * 100;
    
    let result = '';
    let reward = 0;
    
    if (playerAttack > enemyAttack) {
        // الفوز
        result = `🎉 انتصرت على ${enemy.name}!`;
        reward = Math.floor(enemy.power * 10);
        gameState.resources.gold += reward;
        gameState.points += Math.floor(reward / 10);
        gameState.level = Math.floor(gameState.points / 100) + 1;
        
        // إزالة العدو
        gameState.enemies.splice(gameState.selectedEnemy, 1);
        gameState.selectedEnemy = null;
    } else if (playerAttack < enemyAttack) {
        // الخسارة
        result = `💔 خسرت المعركة ضد ${enemy.name}!`;
        const damage = Math.floor(gameState.fortress.health * 0.3);
        gameState.fortress.health = Math.max(0, gameState.fortress.health - damage);
    } else {
        // التعادل
        result = `⚖️ تعادلت مع ${enemy.name}!`;
    }
    
    alert(result + `\n💰 المكافأة: ${reward}`);
    closeModal('battleModal');
    updateDisplay();
}

function retreat() {
    alert('🏃 لقد فررت من المع��كة!');
    closeModal('battleModal');
}

// ============================================
// الحفظ والتحميل
// ============================================
function saveGame() {
    localStorage.setItem('tartarWarGameState', JSON.stringify(gameState));
    alert('💾 تم حفظ اللعبة بنجاح!');
}

function loadGame() {
    const saved = localStorage.getItem('tartarWarGameState');
    if (saved) {
        gameState = JSON.parse(saved);
        document.getElementById('startScreen').style.display = 'none';
        document.getElementById('gameScreen').style.display = 'flex';
        gameState.lastUpdate = Date.now();
        updateDisplay();
        setInterval(updateResources, 100);
        alert('✅ تم تحميل اللعبة!');
    } else {
        alert('❌ لا توجد لعبة محفوظة');
    }
}

// ============================================
// الإحصائيات
// ============================================
function showStats() {
    const playerPower = calculateArmyPower();
    const totalSoldiers = Object.values(gameState.army).reduce((a, b) => a + b, 0);
    
    const statsHTML = `
        <div class="stat-card">
            <h4>معلومات اللاعب</h4>
            <div class="stat-row">
                <span>الاسم:</span>
                <span>${gameState.playerName}</span>
            </div>
            <div class="stat-row">
                <span>المستوى:</span>
                <span>${gameState.level}</span>
            </div>
            <div class="stat-row">
                <span>النقاط:</span>
                <span>${gameState.points}</span>
            </div>
        </div>
        
        <div class="stat-card">
            <h4>قوة الجيش</h4>
            <div class="stat-row">
                <span>عدد الجنود:</span>
                <span>${totalSoldiers}</span>
            </div>
            <div class="stat-row">
                <span>قوة الهجوم:</span>
                <span>${playerPower.attack}</span>
            </div>
            <div class="stat-row">
                <span>قوة الدفاع:</span>
                <span>${playerPower.defense}</span>
            </div>
        </div>
        
        <div class="stat-card">
            <h4>الحصن</h4>
            <div class="stat-row">
                <span>الصحة:</span>
                <span>${gameState.fortress.health}/${gameState.fortress.maxHealth}</span>
            </div>
            <div class="stat-row">
                <span>الدفاع:</span>
                <span>${gameState.fortress.defense}</span>
            </div>
            <div class="stat-row">
                <span>المستوى:</span>
                <span>${gameState.fortress.level}</span>
            </div>
        </div>
        
        <div class="stat-card">
            <h4>الموارد المتاحة</h4>
            <div class="stat-row">
                <span>الذهب:</span>
                <span>${Math.floor(gameState.resources.gold)}</span>
            </div>
            <div class="stat-row">
                <span>الحبوب:</span>
                <span>${Math.floor(gameState.resources.grain)}</span>
            </div>
            <div class="stat-row">
                <span>الحديد:</span>
                <span>${Math.floor(gameState.resources.iron)}</span>
            </div>
        </div>
    `;
    
    document.getElementById('statsContent').innerHTML = statsHTML;
    document.getElementById('statsModal').style.display = 'block';
}

// ============================================
// إدارة النوافذ
// ============================================
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// إغلاق النوافذ عند الضغط خارجها
window.onclick = function(event) {
    const armyModal = document.getElementById('armyModal');
    const battleModal = document.getElementById('battleModal');
    const statsModal = document.getElementById('statsModal');
    const instructionsModal = document.getElementById('instructionsModal');
    
    if (event.target === armyModal) {
        armyModal.style.display = 'none';
    }
    if (event.target === battleModal) {
        battleModal.style.display = 'none';
    }
    if (event.target === statsModal) {
        statsModal.style.display = 'none';
    }
    if (event.target === instructionsModal) {
        instructionsModal.style.display = 'none';
    }
}

// ============================================
// البداية
// ============================================
// تحديث أولي
updateDisplay();