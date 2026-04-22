document.addEventListener('click', (e) => {
    const trigger = e.target.closest('.rounded-full.w-6.h-6');
    if (!trigger) return;

    setTimeout(() => {
        const menus = document.querySelectorAll('.absolute');

        menus.forEach(menu => {
            try {
                const dots = menu.querySelectorAll('.w-6.h-6.rounded-full');
                if (dots.length < 3) return;
                if (menu.querySelector('.custom-tools')) return;

                const container = document.createElement('div');
                container.className = 'custom-tools';
                container.style.display = 'flex';
                container.style.gap = '4px';

                const btn = document.createElement('div');
                btn.className = 'w-6 h-6 flex items-center justify-center cursor-pointer border';
                btn.innerText = '+';

                btn.onclick = (ev) => {
                    ev.stopPropagation();

                    if (document.querySelector('.dc-color-modal')) return;

                    const note = document.querySelector('.react-flow__node.selected');
                    if (!note) {
                        alert("Selecione um bloco NOTE primeiro.");
                        return;
                    }

                    const overlay = document.createElement('div');
                    overlay.style.position = 'fixed';
                    overlay.style.inset = '0';
                    overlay.style.background = 'rgba(0,0,0,0.2)';
                    overlay.style.zIndex = '999998';

                    const modal = document.createElement('div');
                    modal.className = 'dc-color-modal';
                    modal.style.position = 'fixed';
                    modal.style.background = '#fff';
                    modal.style.padding = '16px';
                    modal.style.borderRadius = '10px';
                    modal.style.boxShadow = '0 10px 30px rgba(0,0,0,0.25)';
                    modal.style.zIndex = '999999';
                    modal.style.display = 'flex';
                    modal.style.flexDirection = 'column';
                    modal.style.gap = '12px';
                    modal.style.minWidth = '240px';
                    modal.style.overflow = 'visible';

                    const savedPos = JSON.parse(localStorage.getItem('dc_ext_tg_modal_pos') || '{}');
                    if (savedPos.x && savedPos.y) {
                        modal.style.left = savedPos.x + 'px';
                        modal.style.top = savedPos.y + 'px';
                    } else {
                        modal.style.left = '80%';
                        modal.style.top = '50%';
                        modal.style.transform = 'translate(-50%, -50%)';
                    }

                    document.body.appendChild(overlay);
                    document.body.appendChild(modal);

                    // ===== BOTÃO "GOSTOU?"
                    const likedBtn = document.createElement('div');
                    likedBtn.innerText = 'Gostou?';
                    likedBtn.style.position = 'absolute';
                    likedBtn.style.top = '-10px';
                    likedBtn.style.right = '-10px';
                    likedBtn.style.background = '#4CAF50';
                    likedBtn.style.color = 'white';
                    likedBtn.style.padding = '4px 8px';
                    likedBtn.style.borderRadius = '20px';
                    likedBtn.style.fontSize = '10px';
                    likedBtn.style.fontWeight = 'bold';
                    likedBtn.style.cursor = 'pointer';
                    likedBtn.style.boxShadow = '0 2px 5px rgba(0,0,0,0.2)';
                    likedBtn.style.zIndex = '1000000';

                    modal.appendChild(likedBtn);

                    likedBtn.onclick = (e) => {
                        e.stopPropagation();
                        if (document.querySelector('.dc-thanks-modal')) return;
                        const pixOverlay = document.createElement('div');
                        pixOverlay.className = 'dc-pix-overlay';
                        pixOverlay.style.position = 'fixed';
                        pixOverlay.style.inset = '0';
                        pixOverlay.style.zIndex = '1000001';
                        pixOverlay.style.background = 'transparent';
                        const thanksModal = document.createElement('div');
                        thanksModal.className = 'dc-thanks-modal';
                        thanksModal.style.position = 'fixed';
                        thanksModal.style.top = '50%';
                        thanksModal.style.left = '50%';
                        thanksModal.style.transform = 'translate(-50%, -50%)';
                        thanksModal.style.background = '#fff';
                        thanksModal.style.padding = '20px';
                        thanksModal.style.borderRadius = '12px';
                        thanksModal.style.boxShadow = '0 20px 50px rgba(0,0,0,0.3)';
                        thanksModal.style.zIndex = '1000002';
                        thanksModal.style.textAlign = 'center';
                        thanksModal.style.minWidth = '220px';
                        thanksModal.innerHTML = `
                            <div style="font-size: 24px; margin-bottom: 10px;">☕</div>
                            <div style="font-weight: bold; margin-bottom: 8px;">Ajudou você?</div>
                            <div style="font-size: 12px; color: #666; margin-bottom: 15px;">Considere apoiar o desenvolvedor com um Pix, quem sabe vale um café?</div>
                            <div id="copyPixThanks" style="background: #f8f9fa; padding: 12px; border-radius: 8px; cursor: pointer; border: 1px dashed #4CAF50;">
                                <strong style="font-size: 14px; color: #333;">073.376.409-60</strong><br>
                                <small style="color: #4CAF50; font-weight: bold;">CLIQUE PARA COPIAR</small>
                            </div>
                            <button id="closeThanks" style="margin-top: 15px; background: none; border: none; color: #999; cursor: pointer; text-decoration: underline; font-size: 12px;">Fechar</button>
                        `;
                        const closePix = () => { thanksModal.remove(); pixOverlay.remove(); };
                        document.body.appendChild(pixOverlay);
                        document.body.appendChild(thanksModal);
                        pixOverlay.onclick = closePix;
                        thanksModal.querySelector('#closeThanks').onclick = closePix;
                        thanksModal.querySelector('#copyPixThanks').onclick = (e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText('07337640960').then(() => {
                                const label = thanksModal.querySelector('small');
                                label.innerText = '✅ COPIADO COM SUCESSO!';
                                setTimeout(() => { if(label) label.innerText = 'CLIQUE PARA COPIAR'; }, 2000);
                            });
                        };
                    };

                    const header = document.createElement('div');
                    header.innerText = '🎨 Cor do bloco';
                    header.style.cursor = 'move';
                    header.style.fontWeight = 'bold';
                    header.style.userSelect = 'none';
                    modal.appendChild(header);

                    let isDragging = false;
                    let offsetX = 0, offsetY = 0;

                    header.addEventListener('mousedown', (e) => {
                        isDragging = true;
                        const rect = modal.getBoundingClientRect();
                        offsetX = e.clientX - rect.left;
                        offsetY = e.clientY - rect.top;
                        modal.style.transform = '';
                    });

                    document.addEventListener('mousemove', (e) => {
                        if (!isDragging) return;
                        const x = Math.max(0, Math.min(e.clientX - offsetX, window.innerWidth - modal.offsetWidth));
                        const y = Math.max(0, Math.min(e.clientY - offsetY, window.innerHeight - modal.offsetHeight));
                        modal.style.left = x + 'px';
                        modal.style.top = y + 'px';
                        localStorage.setItem('dc_ext_tg_modal_pos', JSON.stringify({ x, y }));
                    });

                    document.addEventListener('mouseup', () => { isDragging = false; });

                    const stepText = document.createElement('div');
                    stepText.innerText = '📋 Copie o bloco com CTRL + C';
                    stepText.style.textAlign = 'center';
                    modal.appendChild(stepText);

                    let lastClipboard = '';

                    // FUNÇÃO PARA MOSTRAR A UI DE CORES
                    const showColorUI = (clipboardText) => {
                        modal.innerHTML = '';
                        modal.appendChild(likedBtn);
                        modal.appendChild(header);

                        let currentColor = '#ff0000';
                        const colorEl = note.querySelector('[style*="background-color"]');
                        if (colorEl) {
                            const rgb = getComputedStyle(colorEl).backgroundColor;
                            const nums = rgb.match(/\d+/g);
                            if (nums) currentColor = "#" + nums.slice(0,3).map(n => parseInt(n).toString(16).padStart(2, '0')).join('');
                        }

                        const input = document.createElement('input');
                        input.type = 'color';
                        input.value = currentColor;

                        const fastCheckbox = document.createElement('input');
                        fastCheckbox.type = 'checkbox';
                        fastCheckbox.checked = localStorage.getItem('dc_ext_tg_fast_mode') === 'true';

                        const toggleWrap = document.createElement('label');
                        toggleWrap.style.display = 'flex';
                        toggleWrap.style.gap = '6px';
                        toggleWrap.innerHTML = `<span>Ativar instruções</span>`;
                        toggleWrap.prepend(fastCheckbox);

                        const applyBtn = document.createElement('button');
                        applyBtn.innerText = 'Aplicar';
                        applyBtn.style.padding = '6px';

                        const cancelBtn = document.createElement('button');
                        cancelBtn.innerText = 'Cancelar';

                        modal.appendChild(input);
                        modal.appendChild(toggleWrap);
                        modal.appendChild(applyBtn);
                        modal.appendChild(cancelBtn);

                        input.oninput = (e) => {
                            const color = e.target.value;
                            note.style.setProperty('background-color', color, 'important');
                            note.querySelectorAll('*').forEach(el => el.style.setProperty('background-color', color, 'important'));
                        };

                        applyBtn.onclick = async () => {
                            try {
                                let data = JSON.parse(clipboardText);
                                const nodes = Array.isArray(data) ? data : [data];
                                nodes.forEach(n => { if (n?.data?.options) n.data.options.color = input.value; });
                                await navigator.clipboard.writeText(JSON.stringify(nodes, null, 2));
                                
                                if (fastCheckbox.checked) {
                                    alert("Sucesso! Procedimento final:\n\n1. Pressione a tecla DELETE (para apagar o antigo)\n2. Pressione CTRL + V (para colar o novo colorido)\n3. Mas primeiro, feche em 'ok' esta mensagem!");
                                }
                                
                                cleanup();
                            } catch { alert("Erro ao aplicar"); }
                        };

                        cancelBtn.onclick = cleanup;
                        fastCheckbox.onchange = () => localStorage.setItem('dc_ext_tg_fast_mode', fastCheckbox.checked);
                    };

                    const cleanup = () => { 
                        overlay.remove(); 
                        modal.remove(); 
                        if(typeof interval !== 'undefined') clearInterval(interval); 
                        const p = document.querySelector('.dc-pix-overlay'); if(p) p.remove();
                        const t = document.querySelector('.dc-thanks-modal'); if(t) t.remove();
                    };

                    // CONFERÊNCIA IMEDIATA DA MEMÓRIA
                    navigator.clipboard.readText().then(text => {
                        if (text && text.includes('"type":"note"')) {
                            showColorUI(text);
                        } else {
                            // Se não tiver nada, inicia o loop de espera
                            const interval = setInterval(async () => {
                                try {
                                    const text = await navigator.clipboard.readText();
                                    if (text && text !== lastClipboard && text.includes('"type":"note"')) {
                                        lastClipboard = text;
                                        clearInterval(interval);
                                        showColorUI(text);
                                    }
                                } catch {}
                            }, 500);
                        }
                    }).catch(() => {
                        // Fallback caso a permissão de clipboard falhe inicialmente
                        const interval = setInterval(async () => {
                            try {
                                const text = await navigator.clipboard.readText();
                                if (text && text.includes('"type":"note"')) {
                                    clearInterval(interval);
                                    showColorUI(text);
                                }
                            } catch {}
                        }, 500);
                    });

                    overlay.onclick = cleanup;
                };

                container.appendChild(btn);
                menu.appendChild(container);

            } catch (err) {
                console.error(err);
            }
        });
    }, 80);
});