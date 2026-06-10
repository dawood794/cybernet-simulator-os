const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 5000;

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    next();
});

app.use(express.json());
app.use(express.static(__dirname));

const SAVE_PATH = path.join(__dirname, 'cybernet_save.json');

let systemState = {
    userCrypto: 0,
    scanPower: 1,
    traceLevel: 0,
    bots: 0,
    darkWebTokens: 0, // 🚨 NEW: Permanent prestige currency that survives resets!
    upgrades: {
        cpu: { name: "Overclocked CPU Core", cost: 50, level: 0, powerBoost: 2 },
        software: { name: "Brute-Force Exploit v2", cost: 300, level: 0, powerBoost: 8 },
        botnet: { name: "Zombie Botnet Node", cost: 150, level: 0, powerBoost: 0 } 
    },
    nodes: [
        { id: "isp", name: "Local ISP Hub", ip: "192.168.4.1", secLevel: 1, btcPool: 100, maxBtc: 100, isHacked: false },
        { id: "bank", name: "Global Bank Core", ip: "10.0.45.220", secLevel: 5, btcPool: 1500, maxBtc: 1500, isHacked: false },
        { id: "quantum", name: "Quantum AI Mainframe", ip: "172.16.99.9", secLevel: 25, btcPool: 20000, maxBtc: 20000, isHacked: false }
    ]
};

if (fs.existsSync(SAVE_PATH)) {
    try {
        const loadedState = JSON.parse(fs.readFileSync(SAVE_PATH, 'utf8'));
        systemState.userCrypto = loadedState.userCrypto || 0;
        systemState.scanPower = loadedState.scanPower || 1;
        systemState.traceLevel = loadedState.traceLevel || 0;
        systemState.bots = loadedState.bots || 0;
        systemState.darkWebTokens = loadedState.darkWebTokens || 0; // Guard fix
        
        if (loadedState.upgrades && Object.keys(loadedState.upgrades).length > 0) {
            systemState.upgrades.cpu = loadedState.upgrades.cpu || systemState.upgrades.cpu;
            systemState.upgrades.software = loadedState.upgrades.software || systemState.upgrades.software;
            systemState.upgrades.botnet = loadedState.upgrades.botnet || systemState.upgrades.botnet;
        }
        if (loadedState.nodes) {
            systemState.nodes = loadedState.nodes;
        }
        fs.writeFileSync(SAVE_PATH, JSON.stringify(systemState, null, 2));
    } catch (e) {
        console.log("🆕 Error reading save file. Initializing fresh profiles.");
    }
}

function saveProgress() {
    fs.writeFileSync(SAVE_PATH, JSON.stringify(systemState, null, 2));
}

app.get('/api/network', (req, res) => {
    res.json(systemState);
});

app.post('/api/attack', (req, res) => {
    const { nodeId } = req.body;
    const targetNode = systemState.nodes.find(n => n.id === nodeId);

    if (systemState.traceLevel >= 100) {
        return res.json({ success: false, error: "SYSTEM LOCKED DOWN! Wipe logs immediately." });
    }

    if (!targetNode) {
        return res.status(404).json({ success: false, error: "Target node lost." });
    }

    // 🚨 Multiplier Math: Every token adds a +50% punch to your manual scan capability!
    let multiplier = 1 + (systemState.darkWebTokens * 0.5);
    let baseGain = Math.max(1, (systemState.scanPower * multiplier) - (targetNode.secLevel - 1));
    
    if (targetNode.btcPool > 0) {
        let actualGain = Math.min(targetNode.btcPool, baseGain);
        targetNode.btcPool -= actualGain;
        systemState.userCrypto += actualGain;
        
        systemState.traceLevel += Math.ceil(targetNode.secLevel * 1.5);
        if (systemState.traceLevel > 100) systemState.traceLevel = 100;

        if (targetNode.btcPool <= 0) targetNode.isHacked = true;
        
        saveProgress();
        res.json({ success: true, systemState });
    } else {
        res.json({ success: false, error: "Node fully drained!" });
    }
});

app.post('/api/upgrade', (req, res) => {
    const { upgradeType } = req.body;
    const upgrade = systemState.upgrades[upgradeType];

    if (!upgrade) {
        return res.status(404).json({ success: false, error: "Hardware specifications not found." });
    }

    if (systemState.userCrypto >= upgrade.cost) {
        systemState.userCrypto -= upgrade.cost;
        upgrade.level += 1;
        
        if (upgradeType === 'botnet') {
            systemState.bots += 1;
        } else {
            systemState.scanPower += upgrade.powerBoost;
        }

        upgrade.cost = Math.floor(upgrade.cost * 1.8);
        
        saveProgress();
        res.json({ success: true, systemState });
    } else {
        res.json({ success: false, error: "Insufficient BTC balance." });
    }
});

app.post('/api/wipe-logs', (req, res) => {
    const wipeCost = 75;
    if (systemState.userCrypto >= wipeCost) {
        systemState.userCrypto -= wipeCost;
        systemState.traceLevel = 0;
        saveProgress();
        res.json({ success: true, systemState });
    } else {
        res.json({ success: false, error: `Clearing proxies requires ${wipeCost} BTC.` });
    }
});

// 🚨 NEW API ROUTE 5: Trigger soft reset prestige cycle
app.post('/api/prestige', (req, res) => {
    const PRESTIGE_REQ = 5000;
    
    if (systemState.userCrypto >= PRESTIGE_REQ) {
        // Increment permanent currency
        systemState.darkWebTokens += 1;
        
        // Wipe local parameters back to baseline defaults
        systemState.userCrypto = 0;
        systemState.scanPower = 1;
        systemState.traceLevel = 0;
        systemState.bots = 0;
        
        systemState.upgrades = {
            cpu: { name: "Overclocked CPU Core", cost: 50, level: 0, powerBoost: 2 },
            software: { name: "Brute-Force Exploit v2", cost: 300, level: 0, powerBoost: 8 },
            botnet: { name: "Zombie Botnet Node", cost: 150, level: 0, powerBoost: 0 }
        };
        
        systemState.nodes.forEach(node => {
            node.btcPool = node.maxBtc;
            node.isHacked = false;
        });

        saveProgress();
        res.json({ success: true, systemState });
    } else {
        res.json({ success: false, error: `Ascension requires a minimal hold of ${PRESTIGE_REQ} BTC.` });
    }
});

// Passive Loot Engine
setInterval(() => {
    systemState.nodes.forEach(node => {
        if (node.btcPool < node.maxBtc) {
            node.btcPool += Math.ceil(node.maxBtc * 0.02);
            if (node.btcPool > node.maxBtc) node.btcPool = node.maxBtc;
            if (node.btcPool > 0) node.isHacked = false;
        }
    });

    // 🚨 Passive Bot Multiplier: Tokens give bots a massive efficiency multiplier boost too!
    if (systemState.bots > 0 && systemState.traceLevel < 100) {
        let botMultiplier = 1 + (systemState.darkWebTokens * 0.5);
        let totalBotPower = Math.ceil(systemState.bots * 2 * botMultiplier);
        
        for (let node of systemState.nodes) {
            if (node.btcPool > 0 && totalBotPower > 0) {
                let minedAmount = Math.min(node.btcPool, totalBotPower);
                node.btcPool -= minedAmount;
                systemState.userCrypto += minedAmount;
                totalBotPower -= minedAmount;
                
                if (node.btcPool <= 0) node.isHacked = true;
            }
        }
    }

    if (systemState.traceLevel > 0) {
        systemState.traceLevel -= 1;
        if (systemState.traceLevel < 0) systemState.traceLevel = 0;
    }
    saveProgress();
}, 1000);

app.listen(PORT, () => {
    console.log(`🌐 CyberNet Network Engine live at http://localhost:${PORT}`);
});