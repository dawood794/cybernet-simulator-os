const walletDisplay = document.getElementById('wallet-display');
const powerDisplay = document.getElementById('power-display');
const traceDisplay = document.getElementById('trace-display');
const botDisplay = document.getElementById('bot-display');
const tokenDisplay = document.getElementById('token-display'); // 🚨 Token binder
const prestigeSector = document.getElementById('prestige-sector'); // 🚨 Panel binder
const mainframeContainer = document.getElementById('mainframe');
const statusTerminal = document.getElementById('status-terminal');
const networkMap = document.getElementById('network-map');
const shopContainer = document.getElementById('shop-container');

let currentNetworkState = null;

async function updateNetworkMatrix() {
    try {
        const response = await fetch('http://localhost:5000/api/network');
        const data = await response.json();
        
        currentNetworkState = data;
        
        walletDisplay.textContent = Math.floor(data.userCrypto);
        powerDisplay.textContent = data.scanPower;
        traceDisplay.textContent = data.traceLevel;
        botDisplay.textContent = data.bots || 0;
        tokenDisplay.textContent = data.darkWebTokens || 0; // 🚨 Render Prestige Tokens

        // 🚨 Dynamic Prestige Panel Interceptor: Opens if wallet >= 5000 BTC
        if (data.userCrypto >= 5000) {
            prestigeSector.classList.remove('hidden');
        } else {
            prestigeSector.classList.add('hidden');
        }

        if (data.traceLevel >= 100) {
            mainframeContainer.classList.add('lockdown-active');
            statusTerminal.textContent = "> DETECTED!! FIREWALL IS ROUTING PACKETS TO YOUR IP. ACCESS DENIED.";
        } else {
            mainframeContainer.classList.remove('lockdown-active');
        }
        
        shopContainer.innerHTML = '';
        
        // Inject Log-Wiping Action Card
        const logWipeCard = document.createElement('div');
        logWipeCard.className = 'upgrade-card';
        logWipeCard.style.borderColor = 'var(--cyber-alert)';
        logWipeCard.innerHTML = `
            <div>
                <div class="up-name" style="color: var(--cyber-alert)">Clear Proxy Routing Logs</div>
                <div class="up-meta">Purge Threat Risk Tracker to 0% | Cost: 75 BTC</div>
            </div>
            <button class="buy-btn" style="border-color: var(--cyber-alert); color: var(--cyber-alert)" onclick="executeLogWipe()">RUN_PROXY_PURGE</button>
        `;
        shopContainer.appendChild(logWipeCard);

        if (data.upgrades) {
            Object.keys(data.upgrades).forEach(key => {
                const upgrade = data.upgrades[key];
                const upgradeCard = document.createElement('div');
                upgradeCard.className = 'upgrade-card';
                
                let bonusLabel = key === 'botnet' ? 'Passive Siphon: +2 BTC/s' : `Boost: +${upgrade.powerBoost} H/s`;
                
                upgradeCard.innerHTML = `
                    <div>
                        <div class="up-name">${upgrade.name} (LVL ${upgrade.level})</div>
                        <div class="up-meta">${bonusLabel} | Cost: ${upgrade.cost} BTC</div>
                    </div>
                    <button class="buy-btn" onclick="purchaseUpgrade('${key}')">BUY_MODIFICATION</button>
                `;
                shopContainer.appendChild(upgradeCard);
            });
        }

        // Render Target Nodes
        networkMap.innerHTML = '';
        if (data.nodes) {
            data.nodes.forEach(node => {
                let percentRemaining = Math.floor((node.btcPool / node.maxBtc) * 100);
                let drainedClass = node.isHacked ? 'drained' : '';
                
                // 🚨 Calculate display attack damage factoring prestige multipliers live on screen
                let tokenMultiplier = 1 + ((data.darkWebTokens || 0) * 0.5);
                let activeDmg = Math.max(1, Math.floor(data.scanPower * tokenMultiplier) - (node.secLevel - 1));
                
                let isSystemLocked = data.traceLevel >= 100 || node.isHacked;
                let buttonText = node.isHacked ? 'VAULT_DRAINED_LOCKOUT' : (data.traceLevel >= 100 ? 'ROUTER_LOCKED' : `LAUNCH_EXPLOIT (-${activeDmg} BTC)`);
                let isDisabled = isSystemLocked ? 'disabled' : '';

                const nodeCard = document.createElement('div');
                nodeCard.className = `node-card ${drainedClass}`;
                nodeCard.innerHTML = `
                    <div>
                        <h3>${node.name}</h3>
                        <div class="node-meta">IP: ${node.ip} | SEC_LVL: ${node.secLevel} | TRACE_RISK: +${Math.ceil(node.secLevel * 1.5)}%</div>
                    </div>
                    <div class="vault-section">
                        <div class="vault-label">
                            <span>VAULT_POOL:</span>
                            <span>${Math.ceil(node.btcPool)} / ${node.maxBtc} BTC</span>
                        </div>
                        <div class="bar-container">
                            <div class="bar-fill" style="width: ${percentRemaining}%"></div>
                        </div>
                    </div>
                    <button class="attack-btn" ${isDisabled} onclick="executeNodeAttack('${node.id}')">
                        ${buttonText}
                    </button>
                `;
                networkMap.appendChild(nodeCard);
            });
        }

    } catch (error) {
        console.error("System connection interrupted:", error);
        statusTerminal.textContent = "> ERROR: DISCONNECTED FROM CYBERNET MAIN ENGINE LAYER";
    }
}

async function executeNodeAttack(nodeId) {
    try {
        const response = await fetch('http://localhost:5000/api/attack', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nodeId: nodeId })
        });
        const data = await response.json();
        if (data.success) {
            statusTerminal.textContent = `> SUCCESS: Infiltrated target ${nodeId.toUpperCase()}. Loot extracted successfully.`;
            updateNetworkMatrix();
        } else {
            statusTerminal.textContent = `> ALERT: ${data.error}`;
        }
    } catch (error) {
        statusTerminal.textContent = "> SYSTEM FAILURE: Request route packet dropped.";
    }
}

async function purchaseUpgrade(upgradeType) {
    try {
        const response = await fetch('http://localhost:5000/api/upgrade', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ upgradeType: upgradeType })
        });
        const data = await response.json();
        if (data.success) {
            statusTerminal.textContent = `> HARDWARE UPGRADED: Core configuration system enhanced.`;
            updateNetworkMatrix();
        } else {
            statusTerminal.textContent = `> TRANSACTION REJECTED: ${data.error}`;
        }
    } catch (error) {
        statusTerminal.textContent = "> SYSTEM FAILURE: Market gateway offline.";
    }
}

async function executeLogWipe() {
    try {
        const response = await fetch('http://localhost:5000/api/wipe-logs', { method: 'POST' });
        const data = await response.json();
        if (data.success) {
            statusTerminal.textContent = `> PROXIES FLUSHED: Virtual footprint traces cleared back to 0%.`;
            updateNetworkMatrix();
        } else {
            statusTerminal.textContent = `> ERROR: ${data.error}`;
        }
    } catch (error) {
        statusTerminal.textContent = "> SYSTEM FAILURE: Countermeasure script failed.";
    }
}

// 🚨 NEW FUNCTION: Execute Ascension Prestige Reset Loop
async function triggerAscension() {
    try {
        const response = await fetch('http://localhost:5000/api/prestige', { method: 'POST' });
        const data = await response.json();
        if (data.success) {
            statusTerminal.textContent = `> SYSTEM EVOLUTION SUCCESSFUL: Terminal purged. Core proxy values multiplied.`;
            updateNetworkMatrix();
        } else {
            statusTerminal.textContent = `> RESISTANCE DETECTED: ${data.error}`;
        }
    } catch (error) {
        statusTerminal.textContent = "> SYSTEM FAILURE: Prestige connection pathway collapsed.";
    }
}

updateNetworkMatrix();
setInterval(updateNetworkMatrix, 1000);