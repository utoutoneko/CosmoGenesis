// --- 1. Web Audio API 超時空音響シンセサイザーエンジン ---
const AudioEngine = {
    ctx: null,
    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },
    // 手動クリック時の「量子集積音」（ピコッという高音）
    playClick() {
        this.init();
        if (!this.ctx) return;
        let osc = this.ctx.createOscillator();
        let gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.05);
        
        gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.05);
        
        osc.start();
        osc.stop(this.ctx.currentTime + 0.05);
    },
    // 星の点火時の「原始星主系列化音」（ブォォンという重低音）
    playIgnite() {
        this.init();
        if (!this.ctx) return;
        let osc = this.ctx.createOscillator();
        let gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(80, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(150, this.ctx.currentTime + 0.5);
        
        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.6);
        
        osc.start();
        osc.stop(this.ctx.currentTime + 0.6);
    },
    // 超新星爆発時の「rプロセス大爆発音」（ドゴォォンという空間振動音）
    playSupernova() {
        this.init();
        if (!this.ctx) return;
        let osc = this.ctx.createOscillator();
        let gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(120, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 1.2);
        
        gain.gain.setValueAtTime(0.4, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1.5);
        
        osc.start();
        osc.stop(this.ctx.currentTime + 1.5);
    }
};

// --- 2. ガチ天文学・惑星 ＆ 衛星（サテライト）データベース ---
const defaultState = {
    mass: 0, totalGps: 0, loopCount: 1, elementMultiplier: 1.0,
    countGrav: 0, countDm: 0, countNebula: 0, costGrav: 15, costDm: 100, costNebula: 1000, phase: 0,
    unlockedStars: [],
    secretActive: false // 隠し機能：ハイパーインフレーションのフラグ
};

let state = JSON.parse(JSON.stringify(defaultState));

const starCatalog = [
    { id: "sun", name: "☀️ 太陽 (The Sun)", reqLoop: 1, reqMass: 500, radius: 25, speed: 0, dist: 0, color: "#ff4500", desc: "主系列星。質量がまだ小さいため『陽子-陽子連鎖反応(p-pチェイン)』で穏やかに核融合をしています。全太陽系質量の99.8%を占める絶対的中心です。", moons: [] },
    { id: "mercury", name: "🟤 水星 (Mercury)", reqLoop: 1, reqMass: 1500, radius: 4, speed: 0.04, dist: 45, color: "#94a3b8", desc: "第1惑星。太陽に最も近く、潮汐力の影響で自転と公転が同期しかけている固体惑星。衛星は存在しません（重力的に太陽に奪われるため）。", moons: [] },
    { id: "venus", name: "🟡 金星 (Venus)", reqLoop: 2, reqMass: 3500, radius: 7, speed: 0.03, dist: 65, color: "#eab308", desc: "第2惑星。地球の双子星。厚い二酸化炭素による『暴走温室効果』が発生。衛星はありません。過去に巨大衝突で衛星ができたものの、逆行軌道のため金星に落下した説があります。", moons: [] },
    { id: "earth", name: "🔵 地球 (Earth)", reqLoop: 2, reqMass: 7000, radius: 8, speed: 0.02, dist: 85, color: "#3b82f6", desc: "第3惑星。奇跡的に『ハビタブルゾーン』に位置。液体の水が存在。衛星として、原始地球への巨大衝突（ジャイアント・インパクト）で産まれた『月』を従えています。", moons: [{ name: "🌙 月 (The Moon)", dist: 12, radius: 2.0, speed: 0.08, color: "#e2e8f0" }] },
    { id: "mars", name: "🔴 火星 (Mars)", reqLoop: 3, reqMass: 12000, radius: 5, speed: 0.015, dist: 105, color: "#ef4444", desc: "第4惑星。地表の酸化鉄により赤く見えます。小惑星帯から捕獲したとされる2つの歪な岩石衛星『フォボス』と『ダイモス』を周回させています。", moons: [{ name: "フォボス", dist: 8, radius: 1.2, speed: 0.12, color: "#a0aec0" }, { name: "ダイモス", dist: 11, radius: 1.0, speed: 0.07, color: "#718096" }] },
    { id: "jupiter", name: "🟠 木星 (Jupiter)", reqLoop: 3, reqMass: 30000, radius: 18, speed: 0.008, dist: 135, color: "#f97316", desc: "第5惑星。スノーラインの外側で大量の氷と水素ガスを集積した巨大ガス惑星。ガリレオ・ガリレイが発見した『イオ』『エウロパ』『ガニメデ』等、多数の衛星を持ちます。", moons: [{ name: "イオ", dist: 22, radius: 2.0, speed: 0.06, color: "#f59e0b" }, { name: "エウロパ", dist: 26, radius: 1.8, speed: 0.04, color: "#93c5fd" }] },
    { id: "saturn", name: "🟡 土星 (Saturn)", reqLoop: 4, reqMass: 60000, radius: 15, speed: 0.006, dist: 170, color: "#e2e8f0", desc: "第6惑星。水よりも低い密度の巨大ガス惑星。美しい氷の環のほか、太陽系で唯一、分厚い窒素大気と液体のメタンの湖を持つ巨大な番外地衛星『タイタン』を従えています。", moons: [{ name: "タイタン", dist: 24, radius: 2.5, speed: 0.03, color: "#10b981" }] },
    { id: "uranus", name: "🔷 天王星 (Uranus)", reqLoop: 4, reqMass: 95000, radius: 11, speed: 0.004, dist: 200, color: "#22d3ee", desc: "第7惑星。自転軸が98度も横倒しになっている氷巨大惑星。シェイクスピア劇の登場人物から名付けられた、氷と岩石の衛星『ティタニア』などが公転しています。", moons: [{ name: "ティタニア", dist: 16, radius: 1.5, speed: 0.05, color: "#cbd5e1" }] },
    { id: "neptune", name: "🔵 海王星 (Neptune)", reqLoop: 5, reqMass: 150000, radius: 10, speed: 0.003, dist: 230, color: "#6366f1", desc: "第8惑星。太陽系最外縁の氷巨大惑星。大気中のメタンが赤色光を吸収するため美しい青色を呈します。太陽からの熱源がほぼゼロにも関わらず、超音速の大気大循環が発生しています。", moons: [{ name: "トリトン", dist: 15, radius: 2.0, speed: -0.04, color: "#a5b4fc" }] }
];
let milestones = [
    { threshold: 10, text: "【宇宙物理】宇宙誕生から3分後、水素とヘリウムの原子核比率は『3:1』で固定されました。バリオン合成の完了です。", triggered: false },
    { threshold: 100, text: "【地球科学】星間塵が相互の重力で衝突を繰り返す『コア・アクリューション（核集積）』プロセスが始まりました。微惑星が生まれつつあります。", triggered: false },
    { threshold: 1000, text: "【天文学】『ジーンズ不安定性』により、高密度になった分子雲が自重に耐えかねて急激に縮退しています。原始星誕生秒読みです。", triggered: false }
];

// --- 3. DOM要素の取得 ---
const massEl = document.getElementById('mass-display');
const gpsEl = document.getElementById('gps-display');
const multEl = document.getElementById('mult-display');
const eraEl = document.getElementById('era-display');
const fusionModeEl = document.getElementById('fusion-mode');
const clickBtn = document.getElementById('click-btn');
const evolveBtn = document.getElementById('evolve-btn');
const logContainer = document.getElementById('log-container');
const catalogContainer = document.getElementById('catalog-container');
const progressEl = document.getElementById('system-progress');
const btnGrav = document.getElementById('upgrade-grav');
const btnDm = document.getElementById('upgrade-dm');
const btnNebula = document.getElementById('upgrade-nebula');
const costGravEl = document.getElementById('cost-grav');
const costDmEl = document.getElementById('cost-dm');
const costNebulaEl = document.getElementById('cost-nebula');
const resetBtn = document.getElementById('reset-data-btn');
const canvas = document.getElementById('space-canvas');
const ctx = canvas.getContext('2d');
const viewPanel = document.getElementById('view-panel');
const overlayEl = document.getElementById('visual-overlay');

let particles = [];
let shocks = []; 
let orbitAngles = {}; // 惑星の公転角度
let moonAngles = {};  // 衛星の公転角度

// 角度データの初期化
starCatalog.forEach(s => { 
    orbitAngles[s.id] = Math.random() * Math.PI * 2; 
    moonAngles[s.id] = [];
    s.moons.forEach(() => {
        moonAngles[s.id].push(Math.random() * Math.PI * 2);
    });
});

function resizeCanvas() {
    canvas.width = viewPanel.clientWidth;
    canvas.height = viewPanel.clientHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function spawnParticle(x, y, isClick = false) {
    const startX = isClick ? (x || canvas.width / 2) : (Math.random() * canvas.width);
    const startY = isClick ? (canvas.height - 10) : (Math.random() > 0.5 ? 0 : canvas.height);
    
    let speedMult = state.secretActive ? 4 : 1;
    particles.push({
        x: startX, y: startY,
        vx: (Math.random() - 0.5) * 3 * speedMult, vy: (Math.random() - 0.5) * 3 * speedMult,
        size: isClick ? Math.random() * 3 + 1.5 : Math.random() * 2 + 1,
        color: state.secretActive ? `hsl(${Math.random() * 360}, 100%, 60%)` : (isClick ? '#00f2ff' : (Math.random() > 0.7 ? '#ff6a00' : '#ffffff')),
        alpha: 1
    });
}

function pushLog(text, isScience = true) {
    const div = document.createElement('div');
    div.className = isScience ? 'log-entry log-science' : 'log-entry';
    div.innerText = text;
    logContainer.appendChild(div);
    logContainer.scrollTop = logContainer.scrollHeight;
}

// --- 4. HTML直接呼び出し用グローバル開閉関数 ＆ 隠し裏コマンドコア ---
window.toggleManual = function(show) {
    const manualModal = document.getElementById('manual-modal');
    if (manualModal) {
        manualModal.style.display = show ? 'flex' : 'none';
        
        // 初めてマニュアルを開いたタイミングで、スクロールの中身に隠しボタンを1回だけ滑り込ませる
        const manualScroll = document.querySelector('.manual-scroll');
        if (show && manualScroll && !document.getElementById('secret-singularity')) {
            const secretAnchor = document.createElement('div');
            secretAnchor.id = "secret-singularity";
            secretAnchor.style.cssText = "margin-top: 20px; padding: 10px; font-size: 9px; color: #111528; text-align: center; cursor: pointer; border: 1px dashed #111528; transition: 0.3s;";
            secretAnchor.innerText = "✦ [ QUANTUM_SINGULARITY_CORE ] ✦";
            
            secretAnchor.addEventListener('mouseover', () => { secretAnchor.style.color = 'rgba(255, 0, 119, 0.4)'; });
            secretAnchor.addEventListener('mouseout', () => { secretAnchor.style.color = '#111528'; });
            
            secretAnchor.addEventListener('click', () => {
                if (state.mass >= 1000000) {
                    if (!state.secretActive) {
                        state.secretActive = true;
                        AudioEngine.playSupernova(); 
                        pushLog("【警告】時空連続性が完全に破綻！『ハイパーインフレーション・モード』が強制覚醒しました！全効率が10倍に跳ね上がります！", false);
                        alert("💥 隠し機能：ハイパーインフレーション発動！ 💥\n\n時空の特異点が暴走し、すべての生産倍率とクリック力が【恒久的に10倍】になりました！\nCanvas上の粒子も虹色のプラズマへと進化します！");
                        manualModal.style.display = 'none';
                        updateUI();
                    }
                } else {
                    alert("【時空エラー】重力場の密度が足りません。\n特異点をこじ開けるには、最低でも『1,000,000 kg (100万kg)』以上の総質量が必要です。");
                }
            });
            manualScroll.appendChild(secretAnchor);
        }
    }
};
function initCatalogUI() {
    catalogContainer.innerHTML = "";
    starCatalog.forEach(star => {
        const div = document.createElement('div');
        div.className = 'catalog-item';
        div.id = `catalog-${star.id}`;
        div.innerHTML = `
            <span class="star-name">🔒 ？？？ (未観測)</span>
            <span class="star-desc">条件: 第 ${star.reqLoop} 世代宇宙 / 質量 ${star.reqMass} kg 以上で衝突合体</span>
        `;
        catalogContainer.appendChild(div);
    });
}

function saveGame() {
    localStorage.setItem('cosmogenesis_v5_save', JSON.stringify(state));
}

function loadGame() {
    const savedData = localStorage.getItem('cosmogenesis_v5_save');
    if (savedData) {
        try {
            const parsed = JSON.parse(savedData);
            state = Object.assign({}, defaultState, parsed);
            milestones.forEach(m => { if (state.mass >= m.threshold) m.triggered = true; });
            pushLog("【システム】時空連続性を確認。前回の宇宙物理データをロードしました。", true);
        } catch (e) {
            console.error("ロード失敗", e);
        }
    }
}

function updateUI() {
    // 隠し機能発動時は、UIに表示される実質的な集積レートに10倍のバフをかける
    let inflationBuff = state.secretActive ? 10 : 1;
    let effMultiplier = state.elementMultiplier * inflationBuff;

    massEl.textContent = state.mass.toFixed(1) + " kg";
    gpsEl.textContent = `+${(state.totalGps * effMultiplier).toFixed(1)}/s`;
    multEl.textContent = `重元素触媒（星の世代効果）: ${state.elementMultiplier.toFixed(1)}x` + (state.secretActive ? " [⚠️INFLATION 10x]" : "");

    costGravEl.textContent = state.costGrav.toFixed(0) + " kg";
    costDmEl.textContent = state.costDm.toFixed(0) + " kg";
    costNebulaEl.textContent = state.costNebula.toFixed(0) + " kg";

    btnGrav.disabled = state.mass < state.costGrav;
    btnDm.disabled = state.mass < state.costDm;
    btnNebula.disabled = state.mass < state.costNebula;

    // 質量と星の世代（周回数）で核融合モードのテキストがリアルに変化
    if (state.phase === 0) {
        fusionModeEl.textContent = "星間プラズマ";
        fusionModeEl.style.color = "#00f2ff";
        overlayEl.textContent = state.secretActive ? "STATUS: HYPER INFLATION BLOWING" : "STATUS: ACCRETING INTERSTELLAR DUST";
    } else {
        if (state.loopCount === 1) {
            fusionModeEl.textContent = "p-pチェイン核融合";
            fusionModeEl.style.color = "#ff6a00";
            overlayEl.textContent = "STATUS: PROTON-PROTON CHAIN REACTION";
        } else if (state.loopCount >= 2 && state.loopCount <= 4) {
            fusionModeEl.textContent = "CNOサイクル核融合";
            fusionModeEl.style.color = "#ff0077";
            overlayEl.textContent = "STATUS: CNO CYCLE ACTIVE";
        } else {
            fusionModeEl.textContent = "超流動・鉄コア崩壊";
            fusionModeEl.style.color = "#ffd700";
            overlayEl.textContent = "STATUS: IRON CORE COLLAPSE IMMINENT";
        }
    }

    // 太陽系創生図鑑＆軌道解放のアンロックチェック
    let currentUnlockedCount = 0;
    starCatalog.forEach(star => {
        const itemEl = document.getElementById(`catalog-${star.id}`);
        if (!itemEl) return;

        if (state.unlockedStars.includes(star.id) || (state.loopCount >= star.reqLoop && state.mass >= star.reqMass)) {
            if (!state.unlockedStars.includes(star.id)) {
                state.unlockedStars.push(star.id);
                pushLog(`【地学・天文学】条件達成：太陽系第 ${starCatalog.indexOf(star) === 0 ? '中心' : starCatalog.indexOf(star) + '惑星軌道'} に「${star.name}」の核が集積を完了！`, false);
                
                // 解放時の衝撃波エフェクトを追加
                shocks.push({ x: canvas.width / 2, y: canvas.height / 2, r: 10, maxR: canvas.width, color: '#ffd700', speed: 8 });

                if (state.unlockedStars.length === starCatalog.length) {
                    alert("🎉 🎉 【天文学的快挙】太陽系創生の完了です！ 🎉 🎉\n\n『ハビタブルゾーン』の地球には生命が満ち溢れ、最終的にこの宇宙を数式で紐解く『観測者（人類）』が誕生しました！");
                    pushLog("【終着点】太陽系が完全に調和しました。知的生命体が宇宙の歴史の観測を開始します。", false);
                }
            }
            itemEl.className = 'catalog-item unlocked';
            itemEl.innerHTML = `
                <span class="star-name">${star.name}</span>
                <span class="star-desc">${star.desc}</span>
            `;
            currentUnlockedCount++;
        }
    });

    const progressPercent = Math.floor((currentUnlockedCount / starCatalog.length) * 100);
    progressEl.textContent = progressPercent;

    if (state.phase === 0 && state.mass >= 2000) {
        evolveBtn.style.display = "block";
        evolveBtn.innerHTML = `🔥 【点火】中心温度1500万度到達（原始星の主系列星化）`;
    } else if (state.phase === 1 && state.mass >= 15000) {
        evolveBtn.style.display = "block";
        evolveBtn.innerHTML = `💥 【爆発】鉄コアの超新星爆発（重元素の還流リセット）`;
    } else {
        evolveBtn.style.display = "none";
    }

    if (state.phase === 0) {
        eraEl.textContent = `宇宙の年代: 第 ${state.loopCount} 世代恒星・星雲崩壊フェーズ`;
    } else if (state.phase === 1) {
        eraEl.textContent = `宇宙の年代: 第 ${state.loopCount} 世代恒星・主系列星フェーズ`;
    }

    milestones.forEach(m => {
        if (!m.triggered && state.mass >= m.threshold) {
            m.triggered = true;
            pushLog(m.text, true);
        }
    });
}

// --- 各種ボタンイベント処理 ---
clickBtn.addEventListener('click', (e) => {
    AudioEngine.playClick(); // 電子効果音を再生
    
    // 隠し機能：ハイパーインフレーション中は手動クリックの効果も10倍に！
    let clickVal = 1.0 * state.elementMultiplier * (state.secretActive ? 10 : 1);
    state.mass += clickVal;
    
    shocks.push({ x: canvas.width / 2, y: canvas.height / 2, r: 2, maxR: 35, color: state.secretActive ? '#ff0077' : '#00f2ff', speed: 2 });
    for(let i=0; i<4; i++) spawnParticle(canvas.width / 2 + (Math.random()-0.5)*120, canvas.height, true);
    updateUI();
});

btnGrav.addEventListener('click', () => {
    if (state.mass >= state.costGrav) {
        state.mass -= state.costGrav; state.countGrav++; state.totalGps += 0.5;
        state.costGrav = Math.floor(state.costGrav * 1.15); updateUI();
    }
});

btnDm.addEventListener('click', () => {
    if (state.mass >= state.costDm) {
        state.mass -= state.costDm; state.countDm++; state.totalGps += 3.0;
        state.costDm = Math.floor(state.costDm * 1.18); updateUI();
    }
});

btnNebula.addEventListener('click', () => {
    if (state.mass >= state.costNebula) {
        state.mass -= state.costNebula; state.countNebula++; state.totalGps += 25.0;
        state.costNebula = Math.floor(state.costNebula * 1.25); updateUI();
    }
});
evolveBtn.addEventListener('click', () => {
    if (state.phase === 0 && state.mass >= 2000) {
        AudioEngine.playIgnite(); // 主系列星点火音
        state.mass -= 2000; state.phase = 1;
        shocks.push({ x: canvas.width / 2, y: canvas.height / 2, r: 10, maxR: canvas.width * 1.2, color: '#ff6a00', speed: 12 });
        pushLog(`【核融合点火】流体静力学平衡が成立！重力に対抗する熱圧力が生まれ、主系列星として安定しました！`, false);
        updateUI();
    } 
    else if (state.phase === 1 && state.mass >= 15000) {
        AudioEngine.playSupernova(); // 超新星大爆発音
        alert("💥 超新星爆発（rプロセス元素合成）の発生 💥\n\n星のコアが崩壊し、金やウランといった鉄より重い元素が時空にまかれました！\n新しい世代の宇宙では、星間物質の吸い込みバフ（生産力）が恒久的にアップします！");
        
        state.loopCount++; state.elementMultiplier += 0.8;
        state.mass = 0; state.totalGps = 0; state.countGrav = 0; state.countDm = 0; state.countNebula = 0;
        state.costGrav = 15; state.costDm = 100; state.costNebula = 1000; state.phase = 0;
        milestones.forEach(m => m.triggered = false);
        particles = [];
        shocks = [{ x: canvas.width / 2, y: canvas.height / 2, r: 5, maxR: canvas.width * 1.8, color: '#ff0077', speed: 16 }];
        
        pushLog(`--- 第 ${state.loopCount} 世代：重元素に富んだ原始太陽系ディスクのシミュレーション開始 ---`, false);
        updateUI();
    }
});

resetBtn.addEventListener('click', () => {
    if (confirm("全時空データを消去し、ビックバン前の虚無に戻りますか？（図鑑の進行度も消えます）")) {
        localStorage.removeItem('cosmogenesis_v4_save');
        state = JSON.parse(JSON.stringify(defaultState));
        milestones.forEach(m => m.triggered = false);
        particles = []; shocks = [];
        initCatalogUI();
        logContainer.innerHTML = '<div class="log-entry">【システム】特異点消滅。虚無の時代へ回帰。</div>';
        updateUI();
    }
});

// --- 5. Canvas 2D 惑星・衛星（二重公転）グラフィックエンジン ---
function drawUniverse() {
    ctx.fillStyle = 'rgba(1, 1, 5, 0.25)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    // A. 衝撃波（ショックウェーブ）の物理描画
    for (let i = shocks.length - 1; i >= 0; i--) {
        let s = shocks[i];
        s.r += s.speed;
        ctx.beginPath();
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 3 * (1 - s.r / s.maxR);
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.stroke();
        if (s.r >= s.maxR) shocks.splice(i, 1);
    }
    ctx.lineWidth = 1;

    // B. 惑星 ＆ 衛星（サテライト）の二重公転の描画
    starCatalog.forEach(star => {
        if (state.unlockedStars.includes(star.id) || (state.loopCount >= star.reqLoop && state.mass >= star.reqMass)) {
            
            if (star.dist > 0) {
                // 惑星の軌道輪（ホワイトリング）
                ctx.beginPath();
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
                ctx.arc(centerX, centerY, star.dist, 0, Math.PI * 2);
                ctx.stroke();
                orbitAngles[star.id] += star.speed; // 惑星を動かす
            }

            let starX = centerX + Math.cos(orbitAngles[star.id]) * star.dist;
            let starY = centerY + Math.sin(orbitAngles[star.id]) * star.dist;

            let renderRadius = star.radius;
            if (star.id === "sun") {
                renderRadius = 12 + Math.log10(state.mass + 1) * 3;
                if (renderRadius > 40) renderRadius = 40;
            }

            // 惑星本体の描画
            ctx.beginPath();
            let grad = ctx.createRadialGradient(starX, starY, 0, starX, starY, renderRadius * 1.5);
            grad.addColorStop(0, '#fff');
            grad.addColorStop(0.2, star.color);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.arc(starX, starY, renderRadius * 1.5, 0, Math.PI * 2);
            ctx.fill();

            // 惑星の周りを回る「小さな衛星」の二重公転計算
            if (star.moons && star.moons.length > 0) {
                star.moons.forEach((moon, mIndex) => {
                    moonAngles[star.id][mIndex] += moon.speed;
                    
                    let moonX = starX + Math.cos(moonAngles[star.id][mIndex]) * moon.dist;
                    let moonY = starY + Math.sin(moonAngles[star.id][mIndex]) * moon.dist;

                    ctx.beginPath();
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
                    ctx.arc(starX, starY, moon.dist, 0, Math.PI * 2);
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.fillStyle = state.secretActive ? `hsl(${moonAngles[star.id][mIndex] * 60}, 100%, 70%)` : moon.color;
                    ctx.arc(moonX, moonY, moon.radius, 0, Math.PI * 2);
                    ctx.fill();
                });
            }
        }
    });

    // C. 吸い込まれる微惑星・星間ガスの粒子計算
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        let dx = centerX - p.x;
        let dy = centerY - p.y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 15) {
            particles.splice(i, 1);
            continue;
        }

        let force = 0.2 + (state.totalGps * 0.015);
        p.vx += (dx / dist) * force;
        p.vy += (dy / dist) * force;
        p.vx += (-dy / dist) * 0.6;
        p.vy += (dx / dist) * 0.6;

        p.vx *= 0.94; p.vy *= 0.94;
        p.x += p.vx; p.y += p.vy;

        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
    }

    requestAnimationFrame(drawUniverse);
}

// --- 定期物理演算ループ（100ミリ秒ごと） ---
setInterval(() => {
    let inflationBuff = state.secretActive ? 10 : 1;
    let addedMass = (state.totalGps * state.elementMultiplier * inflationBuff) * 0.1;
    state.mass += addedMass;
    
    if (state.totalGps > 0 && Math.random() < 0.4) {
        let spawnCount = Math.min(Math.floor(state.totalGps / 2), 6) || 1;
        for(let k=0; k<spawnCount; k++) spawnParticle(0, 0, false);
    }
    updateUI();
}, 100);

setInterval(saveGame, 3000);

// --- シミュレータの起動 ---
initCatalogUI();
loadGame();
updateUI();
drawUniverse();