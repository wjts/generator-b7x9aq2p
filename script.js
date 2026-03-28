document.addEventListener('DOMContentLoaded', () => {
    const MAX_PLAYERS = 5;
    const DEFAULT_TEMPLATE = "%role% %class% %ilvl% %raiderio% %faction% %trade% %keystone%";
    
    const playersContainer = document.getElementById('playersContainer');
    const outputPreview = document.getElementById('outputPreview');
    const copyBtn = document.getElementById('copyBtn');
    const copyToast = document.getElementById('copyToast');
    
    // Modal Elements
    const templateModal = document.getElementById('templateModal');
    const settingsBtn = document.getElementById('settingsBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const templateInput = document.getElementById('templateInput');
    const saveTemplateBtn = document.getElementById('saveTemplateBtn');
    const resetTemplateBtn = document.getElementById('resetTemplateBtn');

    // Default configuration for a player
    const defaultPlayer = {
        enabled: false,
        role: ':DPS:',
        className: '',
        ilvl: '',
        rio: '',
        faction: ':Horde:',
        canTrade: true,
        tradeText: 'notrade for: ',
        dungeon: '',
        keyLevel: ''
    };

    let playersData = [];
    let customTemplate = DEFAULT_TEMPLATE;

    // Initialize or load from local storage
    const loadData = () => {
        const saved = localStorage.getItem('sylvanasBoostData');
        const savedTemplate = localStorage.getItem('sylvanasBoostTemplate');
        
        if (savedTemplate) {
            customTemplate = savedTemplate;
        }
        
        templateInput.value = customTemplate;

        if (saved) {
            try {
                playersData = JSON.parse(saved);
            } catch (e) {
                playersData = [];
            }
        }
        
        // Ensure we have exactly MAX_PLAYERS records
        while(playersData.length < MAX_PLAYERS) {
            playersData.push({ ...defaultPlayer });
        }
        
        // Ensure at least Player 1 is enabled if none are
        if (!playersData.some(p => p.enabled)) {
            playersData[0].enabled = true;
        }
    };

    const saveData = () => {
        localStorage.setItem('sylvanasBoostData', JSON.stringify(playersData));
        localStorage.setItem('sylvanasBoostTemplate', customTemplate);
    };

    // Render the form blocks
    const renderForms = () => {
        playersContainer.innerHTML = '';
        
        playersData.forEach((player, index) => {
            const delay = index * 0.1; // staggered animation
            const card = document.createElement('div');
            card.className = `player-card ${player.enabled ? '' : 'disabled'}`;
            card.style.animationDelay = `${delay}s`;

            card.innerHTML = `
                <div class="card-header">
                    <div class="card-title">Player ${index + 1}</div>
                    <label class="enable-toggle">
                        <input type="checkbox" data-idx="${index}" class="enable-checkbox" ${player.enabled ? 'checked' : ''}>
                        Enable
                    </label>
                </div>
                
                <div class="form-grid">
                    <div class="form-group">
                        <label>Role</label>
                        <select data-idx="${index}" data-field="role" class="input-field">
                            <option value=":tank:" ${player.role === ':tank:' ? 'selected' : ''}>🛡️ Tank (:tank:)</option>
                            <option value=":Healer:" ${player.role === ':Healer:' ? 'selected' : ''}>✨ Healer (:Healer:)</option>
                            <option value=":DPS:" ${player.role === ':DPS:' ? 'selected' : ''}>⚔️ DPS (:DPS:)</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Class</label>
                        <input type="text" list="classesList" data-idx="${index}" data-field="className" class="input-field" value="${player.className}" placeholder="e.g. Monk">
                    </div>
                    
                    <div class="form-group">
                        <label>Item Level</label>
                        <input type="number" data-idx="${index}" data-field="ilvl" class="input-field" value="${player.ilvl}" placeholder="e.g. 270">
                    </div>
                    
                    <div class="form-group">
                        <label>Raider.io / Notes</label>
                        <input type="text" data-idx="${index}" data-field="rio" class="input-field" value="${player.rio}" placeholder="e.g. 2735">
                    </div>

                    <div class="form-group">
                        <label>Faction</label>
                        <select data-idx="${index}" data-field="faction" class="input-field">
                            <option value=":Horde:" ${player.faction === ':Horde:' ? 'selected' : ''}>🔴 Horde (:Horde:)</option>
                            <option value=":Alliance:" ${player.faction === ':Alliance:' ? 'selected' : ''}>🔵 Alliance (:Alliance:)</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Trade Options</label>
                        <div class="form-row">
                            <label class="checkbox-group" title="Check for :white_check_mark:, uncheck for :x:">
                                <input type="checkbox" data-idx="${index}" data-field="canTrade" class="input-field" ${player.canTrade ? 'checked' : ''}>
                                Trade
                            </label>
                            <input type="text" data-idx="${index}" data-field="tradeText" class="input-field" value="${player.tradeText}" placeholder="e.g. notrade for: ring">
                        </div>
                    </div>

                    <div class="form-group full-width">
                        <label>Keystone & Level</label>
                        <div class="form-row">
                            <input type="text" list="dungeonsList" data-idx="${index}" data-field="dungeon" class="input-field" value="${player.dungeon}" style="flex: 2" placeholder="e.g. Skyreach">
                            <input type="number" data-idx="${index}" data-field="keyLevel" class="input-field" value="${player.keyLevel}" style="flex: 1" placeholder="Lvl (e.g. 13)">
                        </div>
                    </div>
                </div>
            `;
            playersContainer.appendChild(card);
        });

        attachListeners();
        updatePreview();
    };

    const attachListeners = () => {
        // Modal Events
        settingsBtn.addEventListener('click', () => {
            templateInput.value = customTemplate;
            templateModal.classList.remove('hidden');
        });

        closeModalBtn.addEventListener('click', () => {
            templateModal.classList.add('hidden');
        });

        resetTemplateBtn.addEventListener('click', () => {
            templateInput.value = DEFAULT_TEMPLATE;
            customTemplate = DEFAULT_TEMPLATE;
            saveAndPreview();
        });

        saveTemplateBtn.addEventListener('click', () => {
            customTemplate = templateInput.value.trim() || DEFAULT_TEMPLATE;
            templateModal.classList.add('hidden');
            saveAndPreview();
        });

        // Close on clicking overlay
        templateModal.addEventListener('click', (e) => {
            if (e.target === templateModal) {
                templateModal.classList.add('hidden');
            }
        });

        // Toggle Enable
        document.querySelectorAll('.enable-checkbox').forEach(cb => {
            cb.addEventListener('change', (e) => {
                const idx = parseInt(e.target.dataset.idx);
                playersData[idx].enabled = e.target.checked;
                
                // Toggle card visual state
                const card = e.target.closest('.player-card');
                if(e.target.checked) card.classList.remove('disabled');
                else card.classList.add('disabled');
                
                saveAndPreview();
            });
        });

        // Input changes
        document.querySelectorAll('.input-field').forEach(input => {
            input.addEventListener('input', (e) => {
                const idx = parseInt(e.target.dataset.idx);
                const field = e.target.dataset.field;
                
                if (e.target.type === 'checkbox') {
                    playersData[idx][field] = e.target.checked;
                } else {
                    playersData[idx][field] = e.target.value;
                }
                
                saveAndPreview();
            });
        });
    };

    const saveAndPreview = () => {
        saveData();
        updatePreview();
    };

    const updatePreview = () => {
        const activePlayers = playersData.filter(p => p.enabled);
        
        if (activePlayers.length === 0) {
            outputPreview.textContent = "Please enable at least one player to generate a template.";
            return;
        }

        const lines = activePlayers.map(p => {
            // Computed template variables
            let computedTrade = "";
            if (p.canTrade) {
                computedTrade = `Trade: :white_check_mark: ${p.tradeText}`.trim();
            }

            let computedKeystone = "";
            if (p.dungeon || p.keyLevel) {
                computedKeystone = `/ :keystone: ${p.dungeon} ${p.keyLevel}`.trim();
            }

            let computedIlvl = p.ilvl ? `:crossed_swords: ${p.ilvl}ilvl` : '';
            let computedRio = p.rio ? `:raiderio: ${p.rio}` : '';

            // Apply to the template string
            let outputLine = customTemplate
                .replace('%role%', p.role || '')
                .replace('%class%', p.className || '')
                .replace('%ilvl%', computedIlvl)
                .replace('%raiderio%', computedRio)
                .replace('%faction%', p.faction || '')
                .replace('%trade%', computedTrade)
                .replace('%keystone%', computedKeystone)
                .replace('%raw_ilvl%', p.ilvl || '')
                .replace('%raw_rio%', p.rio || '')
                .replace('%raw_dungeon%', p.dungeon || '')
                .replace('%raw_key%', p.keyLevel || '');
                
            // Clean up multiple spaces
            return outputLine.replace(/\s{2,}/g, ' ').trim();
        });

        let output = "";
        
        switch (lines.length) {
            case 1:
                output = lines[0];
                break;
            case 2:
                output = `Duo:\n${lines.join('\n')}`;
                break;
            case 3:
                output = `Triple:\n${lines.join('\n')}`;
                break;
            case 4:
                output = `Quad:\n${lines.join('\n')}`;
                break;
            case 5:
                output = `Full Group:\n${lines.join('\n')}`;
                break;
        }

        outputPreview.textContent = output;
    };

    // Copy functionality
    copyBtn.addEventListener('click', () => {
        const textToCopy = outputPreview.textContent;
        if (textToCopy && textToCopy !== "Please enable at least one player to generate a template.") {
            navigator.clipboard.writeText(textToCopy).then(() => {
                showToast();
            }).catch(err => {
                console.error('Failed to copy: ', err);
                alert("Failed to copy to clipboard.");
            });
        }
    });

    const showToast = () => {
        copyToast.classList.remove('hidden');
        setTimeout(() => {
            copyToast.classList.add('hidden');
        }, 3000);
    };

    // Initialize
    loadData();
    renderForms();
});
