// ============================================
// حرب التتار - النسخة المتقدمة
// Advanced Tartar War Game v2.0
// ============================================

class TartarWarGame {
    constructor() {
        this.initializeGame();
    }

    initializeGame() {
        // بيانات اللاعب
        this.player = {
            name: 'السلطان العظيم',
            level: 1,
            points: 0,
            experience: 0,
            maxExperience: 100,
            
            // الموارد
            resources: {
                gold: 5000,
                grain: 3000,
                iron: 2000,
                defense: 100,
                morale: 100  // معنويات الجيش
            },
            
            // معدلات الإنتاج
            productionRates: {
                gold: 50,
                grain: 30,
                iron: 20,
                morale: 5
            },
            
            // الجيش المتقدم
            army: {
                swordsman: { count: 50, attack: 5, defense: 3, morale: 80 },
                archer: { count: 30, attack: 8, defense: 2, morale: 75 },
                cavalry: { count: 20, attack: 12, defense: 4, morale: 85 },
                wizard: { count: 5, attack: 15, defense: 1, morale: 70 },
                elephant: { count: 0, attack: 20, defense: 8, morale: 90 }  // وحدة جديدة
            },
            
            // الحصن المتقدم
            fortress: {
                health: 100,
                maxHealth: 100,
                defense: 50,
                level: 1,
                walls: 1,
                towers: 0,
                garrison: 100
            },
            
            // التحالفات
            alliances: [],
            
            // الإنجازات
            achievements: [],
            
            // الإحصائيات
            statistics: {
                battlesWon: 0,
                battlesLost: 0,
                totalDamageDealt: 0,
                totalDamageTaken: 0,
                resourcesGained: 0,
                unitsKilled: 0,
                timePlayedMinutes: 0
            }
        };

        // الأعداء المتقدمون
        this.enemies = [
            {
                id: 1,
                name: 'الخان الأول - قارا خانم',
                power: 300,
                level: 1,
                loot: { gold: 500, grain: 300 },
                army: {
                    swordsman: 40,
                    archer: 20
                },
                defeated: false
            },
            {
                id: 2,
                name: 'الخان الثاني - باتو خان',
                power: 500,
                level: 2,
                loot: { gold: 1000, grain: 600 },
                army: {
                    swordsman: 60,
                    archer: 30,
                    cavalry: 15
                },
                defeated: false
            },
            {
                id: 3,
                name: 'الخان الثالث - تيمور اللنكي',
                power: 800,
                level: 3,
                loot: { gold: 1500, grain: 1000 },
                army: {
                    swordsman: 80,
                    archer: 40,
                    cavalry: 25,
                    wizard: 5
                },
                defeated: false
            },
            {
                id: 4,
                name: 'الملك التتاري الأعظم - جنكيز خان',
                power: 1500,
                level: 4,
                loot: { gold: 5000, grain: 3000, iron: 2000 },
                army: {
                    swordsman: 150,
                    archer: 80,
                    cavalry: 60,
                    wizard: 15,
                    elephant: 10
                },
                defeated: false
            }
        ];

        this.selectedEnemy = null;
        this.lastUpdate = Date.now();
        this.gameActive = true;
    }

    // ============================================
    // نظام المعارك المتقدم
    // ============================================
    
    calculateBattleOutcome(enemy) {
        // حساب قوة اللاعب
        let playerAttack = 0;
        let playerDefense = 0;
        let playerUnits = 0;

        Object.keys(this.player.army).forEach(unitType => {
            const unit = this.player.army[unitType];
            playerAttack += unit.count * unit.attack * (this.player.resources.morale / 100);
            playerDefense += unit.count * unit.defense;
            playerUnits += unit.count;
        });

        playerAttack += this.player.fortress.defense * 2;
        playerDefense += this.player.fortress.defense;

        // حساب قوة العدو
        let enemyAttack = 0;
        let enemyUnits = 0;

        Object.keys(enemy.army).forEach(unitType => {
            const unitCount = enemy.army[unitType];
            const unitData = this.player.army[unitType];
            enemyAttack += unitCount * unitData.attack;
            enemyUnits += unitCount;
        });

        // عوامل عشوائية
        const playerRandomFactor = Math.random() * 200 - 100;
        const enemyRandomFactor = Math.random() * 200 - 100;

        const finalPlayerAttack = playerAttack + playerRandomFactor;
        const finalEnemyAttack = enemyAttack + enemyRandomFactor;

        // حساب الخسائر
        let playerCasualties = 0;
        let enemyCasualties = 0;

        if (finalPlayerAttack > finalEnemyAttack) {
            // انتصار اللاعب
            enemyCasualties = Math.floor(enemyUnits * 0.3);
            playerCasualties = Math.floor(playerUnits * 0.1);
            
            return {
                victory: true,
                message: `🎉 انتصرت على ${enemy.name}!`,
                playerCasualties,
                enemyCasualties,
                reward: enemy.loot,
                experience: enemy.level * 50
            };
        } else if (finalPlayerAttack < finalEnemyAttack) {
            // خسارة اللاعب
            playerCasualties = Math.floor(playerUnits * 0.4);
            enemyCasualties = Math.floor(enemyUnits * 0.15);
            
            const fortressDamage = Math.floor(this.player.fortress.health * 0.3);
            
            return {
                victory: false,
                message: `💔 خسرت المعركة ضد ${enemy.name}`,
                playerCasualties,
                enemyCasualties,
                fortressDamage,
                experience: enemy.level * 10
            };
        } else {
            // تعادل
            playerCasualties = Math.floor(playerUnits * 0.2);
            enemyCasualties = Math.floor(enemyUnits * 0.2);
            
            return {
                victory: false,
                message: `⚖️ تعادلت مع ${enemy.name}`,
                playerCasualties,
                enemyCasualties,
                experience: enemy.level * 25
            };
        }
    }

    executeBattle(enemyIndex) {
        const enemy = this.enemies[enemyIndex];
        const outcome = this.calculateBattleOutcome(enemy);

        // تطبيق الخسائر
        this.applyBattleCasualties(outcome.playerCasualties);

        // تحديث الإحصائيات
        this.player.statistics.unitsKilled += outcome.enemyCasualties;
        
        if (outcome.victory) {
            this.player.statistics.battlesWon++;
            this.player.statistics.totalDamageDealt += outcome.enemyCasualties * 5;
            
            // إضافة المكافآت
            this.player.resources.gold += outcome.reward.gold;
            this.player.resources.grain += outcome.reward.grain;
            if (outcome.reward.iron) {
                this.player.resources.iron += outcome.reward.iron;
            }
            
            this.player.points += outcome.experience * 2;
            this.player.experience += outcome.experience;
            
            enemy.defeated = true;
            
            // فحص الترقيات
            this.checkLevelUp();
            
        } else {
            this.player.statistics.battlesLost++;
            this.player.statistics.totalDamageTaken += outcome.playerCasualties * 5;
            
            if (outcome.fortressDamage) {
                this.player.fortress.health -= outcome.fortressDamage;
                if (this.player.fortress.health <= 0) {
                    this.gameActive = false;
                    return { ...outcome, gameOver: true };
                }
            }
            
            this.player.points += outcome.experience;
            this.player.experience += outcome.experience;
        }

        return outcome;
    }

    applyBattleCasualties(casualties) {
        let remaining = casualties;
        
        Object.keys(this.player.army).forEach(unitType => {
            if (remaining <= 0) return;
            
            const unit = this.player.army[unitType];
            const lost = Math.min(unit.count, remaining);
            unit.count -= lost;
            remaining -= lost;
        });
    }

    // ============================================
    // نظام المستويات والإنجازات
    // ============================================

    checkLevelUp() {
        while (this.player.experience >= this.player.maxExperience) {
            this.player.experience -= this.player.maxExperience;
            this.player.level++;
            this.player.maxExperience = Math.floor(this.player.maxExperience * 1.5);
            
            // مكافآت الترقية
            this.player.resources.gold += 500;
            this.player.resources.grain += 300;
            this.player.resources.iron += 200;
            
            this.unlockAchievement(`ترقية المستوى ${this.player.level}`);
        }
    }

    unlockAchievement(name) {
        if (!this.player.achievements.includes(name)) {
            this.player.achievements.push(name);
            console.log(`🏆 إنجاز مفتوح: ${name}`);
        }
    }

    // ============================================
    // نظام التحالفات
    // ============================================

    createAlliance(allyName) {
        const alliance = {
            name: allyName,
            joinedAt: new Date(),
            bonuses: {
                attackBonus: 1.1,
                defenseBonus: 1.15,
                productionBonus: 1.2
            }
        };
        
        this.player.alliances.push(alliance);
        return alliance;
    }

    getAllianceBonus() {
        if (this.player.alliances.length === 0) {
            return 1;
        }
        
        return this.player.alliances.length * 0.05 + 1;
    }

    // ============================================
    // نظام الحصن المتقدم
    // ============================================

    upgradeFortress() {
        const cost = this.player.fortress.level * 500;
        
        if (this.player.resources.gold >= cost) {
            this.player.resources.gold -= cost;
            this.player.fortress.level++;
            this.player.fortress.maxHealth += 50;
            this.player.fortress.health = this.player.fortress.maxHealth;
            this.player.fortress.defense += 20;
            this.player.fortress.walls++;
            
            this.player.points += 50;
            this.unlockAchievement(`ترقية الحصن للمستوى ${this.player.fortress.level}`);
            
            return true;
        }
        
        return false;
    }

    buildTower() {
        const cost = 800;
        
        if (this.player.resources.iron >= cost) {
            this.player.resources.iron -= cost;
            this.player.fortress.towers++;
            this.player.fortress.defense += 15;
            
            this.player.points += 30;
            return true;
        }
        
        return false;
    }

    // ============================================
    // نظام التدريب المتقدم
    // ============================================

    trainUnit(unitType, quantity = 1) {
        const costs = {
            swordsman: { gold: 100, grain: 50 },
            archer: { gold: 150, grain: 40 },
            cavalry: { gold: 200, grain: 100 },
            wizard: { gold: 300, grain: 200 },
            elephant: { gold: 500, grain: 300 }
        };

        const cost = costs[unitType];
        const totalGold = cost.gold * quantity;
        const totalGrain = cost.grain * quantity;

        if (this.player.resources.gold >= totalGold && 
            this.player.resources.grain >= totalGrain) {
            
            this.player.resources.gold -= totalGold;
            this.player.resources.grain -= totalGrain;
            this.player.army[unitType].count += quantity;
            this.player.points += 10 * quantity;
            
            this.unlockAchievement(`تدريب ${quantity} ${unitType}`);
            return true;
        }
        
        return false;
    }

    // ============================================
    // نظام الموارد المتقدم
    // ============================================

    updateResources() {
        const now = Date.now();
        const deltaSeconds = (now - this.lastUpdate) / 1000;
        this.lastUpdate = now;

        // حساب معدل الإنتاج مع التحالفات
        const allianceBonus = this.getAllianceBonus();

        Object.keys(this.player.productionRates).forEach(resource => {
            const baseRate = this.player.productionRates[resource];
            const bonus = Math.floor(baseRate * (this.player.fortress.level * 0.1));
            const allianceMultiplier = resource !== 'morale' ? allianceBonus : 1;
            
            const finalRate = (baseRate + bonus) * allianceMultiplier;
            
            this.player.resources[resource] += finalRate * deltaSeconds;
        });

        // تقريب الأرقام
        Object.keys(this.player.resources).forEach(key => {
            if (key !== 'morale') {
                this.player.resources[key] = Math.floor(this.player.resources[key]);
            }
        });

        // تحديث وقت اللعب
        this.player.statistics.timePlayedMinutes += deltaSeconds / 60;
    }

    // ============================================
    // نظام الحفظ والتحميل
    // ============================================

    saveGame() {
        const gameData = {
            player: this.player,
            enemies: this.enemies,
            timestamp: new Date().toISOString()
        };
        
        localStorage.setItem('tartarWarAdvanced', JSON.stringify(gameData));
        return true;
    }

    loadGame() {
        const saved = localStorage.getItem('tartarWarAdvanced');
        
        if (saved) {
            const gameData = JSON.parse(saved);
            this.player = gameData.player;
            this.enemies = gameData.enemies;
            this.lastUpdate = Date.now();
            return true;
        }
        
        return false;
    }

    // ============================================
    // نظام الإحصائيات
    // ============================================

    getGameStats() {
        const totalBattles = this.player.statistics.battlesWon + this.player.statistics.battlesLost;
        const winRate = totalBattles > 0 ? 
            ((this.player.statistics.battlesWon / totalBattles) * 100).toFixed(1) : 0;

        return {
            level: this.player.level,
            points: this.player.points,
            experience: `${this.player.experience}/${this.player.maxExperience}`,
            
            army: {
                totalUnits: Object.values(this.player.army)
                    .reduce((sum, unit) => sum + unit.count, 0),
                totalAttack: this.calculateTotalAttack(),
                totalDefense: this.calculateTotalDefense()
            },
            
            fortress: {
                health: `${this.player.fortress.health}/${this.player.fortress.maxHealth}`,
                level: this.player.fortress.level,
                defense: this.player.fortress.defense
            },
            
            resources: this.player.resources,
            
            battle: {
                battlesWon: this.player.statistics.battlesWon,
                battlesLost: this.player.statistics.battlesLost,
                winRate: `${winRate}%`,
                totalDamageDealt: this.player.statistics.totalDamageDealt,
                unitsKilled: this.player.statistics.unitsKilled
            },
            
            achievements: this.player.achievements.length,
            alliances: this.player.alliances.length,
            playTime: `${Math.floor(this.player.statistics.timePlayedMinutes)} دقيقة`
        };
    }

    calculateTotalAttack() {
        let total = 0;
        Object.values(this.player.army).forEach(unit => {
            total += unit.count * unit.attack;
        });
        return total;
    }

    calculateTotalDefense() {
        let total = 0;
        Object.values(this.player.army).forEach(unit => {
            total += unit.count * unit.defense;
        });
        return total;
    }

    // ============================================
    // وظائف مساعدة
    // ============================================

    setPlayerName(name) {
        this.player.name = name || 'السلطان العظيم';
    }

    getEnemyByIndex(index) {
        return this.enemies[index];
    }

    getRemainingEnemies() {
        return this.enemies.filter(enemy => !enemy.defeated);
    }

    isGameOver() {
        return this.player.fortress.health <= 0;
    }

    hasWon() {
        return this.enemies.every(enemy => enemy.defeated);
    }
}

// ============================================
// التصدير
// ============================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = TartarWarGame;
}
