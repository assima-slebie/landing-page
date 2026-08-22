(() => {
  const form = document.querySelector('[data-capacity-form]');
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
  if (!form) return;

  const panels = [...form.querySelectorAll('[data-step-panel]')];
  const progress = form.querySelector('[data-step-progress]');
  const progressButtons = [...form.querySelectorAll('[data-go-step]')];
  const backlogBuilder = form.querySelector('[data-backlog-builder]');
  const addBacklogButton = form.querySelector('[data-add-backlog]');
  const impactList = form.querySelector('[data-impact-list]');
  const focusBoard = form.querySelector('[data-focus-board]');
  const focusReason = form.querySelector('#focus-reason');
  const actionField = form.querySelector('#proximo-passo');
  const mapResult = form.querySelector('[data-map-result]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const impactDescriptions = {
    1: 'Quase não interfere hoje.',
    2: 'Aparece, mas ainda ocupa pouco espaço.',
    3: 'Interfere de forma perceptível.',
    4: 'Pesa bastante no cenário atual.',
    5: 'Interfere em várias áreas ou decisões.'
  };

  let nextItemId = 2;
  let items = [{ id: 1, text: '', impact: null }];
  let focusId = null;
  let currentStep = 0;
  let furthestStep = 0;

  const activeItems = () => items.filter((item) => item.text.trim());
  const itemById = (id) => items.find((item) => item.id === id);
  const sortedItems = () => activeItems().slice().sort((a, b) => (b.impact || 0) - (a.impact || 0));

  const scrollToElement = (element) => {
    element.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const setFeedback = (step, message = '') => {
    const target = form.querySelector(`[data-feedback="${step}"]`);
    if (!target) return;
    target.textContent = message;
    target.hidden = !message;
  };

  const updateProgress = () => {
    progressButtons.forEach((button, index) => {
      button.disabled = index > furthestStep;
      button.classList.toggle('is-complete', index < currentStep && index <= furthestStep);
      if (index === currentStep && !mapResult.hidden) button.removeAttribute('aria-current');
      else if (index === currentStep) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
  };

  const setStep = (step, shouldFocus = true) => {
    if (step > furthestStep) return;
    currentStep = Math.max(0, Math.min(step, panels.length - 1));
    mapResult.hidden = true;
    progress.hidden = false;
    panels.forEach((panel, index) => {
      panel.hidden = index !== currentStep;
      panel.classList.toggle('is-active', index === currentStep);
    });
    if (currentStep === 1) renderImpactList();
    if (currentStep === 2) renderFocusBoard();
    if (currentStep === 3) renderActionContext();
    updateProgress();
    if (shouldFocus) {
      scrollToElement(progress);
      panels[currentStep].focus({ preventScroll: true });
    }
  };

  const resetAfterBacklogChange = () => {
    furthestStep = 0;
    focusId = null;
    setFeedback(0);
    updateProgress();
  };

  function renderBacklogBuilder(focusNew = false) {
    backlogBuilder.replaceChildren();
    items.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'backlog-entry';

      const number = document.createElement('span');
      number.className = 'backlog-number';
      number.textContent = String(index + 1);
      number.setAttribute('aria-hidden', 'true');

      const label = document.createElement('label');
      label.setAttribute('for', `backlog-${item.id}`);
      label.className = 'visually-hidden';
      label.textContent = `Tema ${index + 1}`;

      const input = document.createElement('input');
      input.type = 'text';
      input.id = `backlog-${item.id}`;
      input.value = item.text;
      input.maxLength = 180;
      input.autocomplete = 'off';
      input.placeholder = index === 0 ? 'Ex.: uma conversa que estou adiando' : 'Outro tema que continua voltando...';
      input.addEventListener('input', () => {
        item.text = input.value;
        resetAfterBacklogChange();
      });

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'remove-card-button';
      remove.textContent = 'Retirar';
      remove.setAttribute('aria-label', `Retirar o tema ${index + 1}`);
      remove.hidden = items.length === 1;
      remove.addEventListener('click', () => {
        items = items.filter((entry) => entry.id !== item.id);
        if (focusId === item.id) focusId = null;
        resetAfterBacklogChange();
        renderBacklogBuilder();
      });

      row.append(number, label, input, remove);
      backlogBuilder.append(row);
    });
    addBacklogButton.disabled = items.length >= 5;
    addBacklogButton.textContent = items.length >= 5 ? 'Limite de cinco temas alcançado' : '+ Adicionar outro tema';
    if (focusNew) backlogBuilder.querySelector('.backlog-entry:last-child input')?.focus();
  }

  function renderImpactList() {
    impactList.replaceChildren();
    activeItems().forEach((item, index) => {
      const card = document.createElement('article');
      card.className = 'impact-card';

      const heading = document.createElement('div');
      heading.className = 'impact-card-heading';
      const order = document.createElement('span');
      order.textContent = String(index + 1);
      const title = document.createElement('h4');
      title.textContent = item.text;
      const score = document.createElement('b');
      score.textContent = item.impact ? `${item.impact}/5` : 'Ainda não avaliado';
      heading.append(order, title, score);

      const scale = document.createElement('div');
      scale.className = 'impact-scale';
      scale.setAttribute('role', 'group');
      scale.setAttribute('aria-label', `Impacto atual de ${item.text}`);
      for (let value = 1; value <= 5; value += 1) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = String(value);
        button.setAttribute('aria-label', `${value} de 5`);
        button.setAttribute('aria-pressed', String(item.impact === value));
        if (item.impact === value) button.classList.add('is-selected');
        button.addEventListener('click', () => {
          item.impact = value;
          focusId = null;
          furthestStep = Math.min(furthestStep, 1);
          setFeedback(1);
          renderImpactList();
          updateProgress();
        });
        scale.append(button);
      }

      const caption = document.createElement('p');
      caption.textContent = item.impact ? impactDescriptions[item.impact] : 'Escolha um ponto da escala.';
      card.append(heading, scale, caption);
      impactList.append(card);
    });
  }

  function renderFocusBoard() {
    focusBoard.replaceChildren();
    const orderedItems = sortedItems();
    const hasSelectedFocus = orderedItems.some((item) => item.id === focusId);

    const chooseFocus = (item, shouldFocus = false) => {
      focusId = item.id;
      setFeedback(2);
      renderFocusBoard();
      if (shouldFocus) focusBoard.querySelector(`[data-focus-id="${item.id}"]`)?.focus();
    };

    orderedItems.forEach((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'focus-card';
      button.dataset.focusId = String(item.id);
      button.setAttribute('role', 'radio');
      button.setAttribute('aria-checked', String(focusId === item.id));
      button.tabIndex = focusId === item.id || (!hasSelectedFocus && index === 0) ? 0 : -1;
      if (focusId === item.id) button.classList.add('is-selected');

      const title = document.createElement('span');
      title.textContent = item.text;
      const impact = document.createElement('b');
      impact.textContent = `Impacto ${item.impact}/5`;
      const hint = document.createElement('small');
      hint.textContent = focusId === item.id ? 'Foco escolhido' : 'Escolher para este ciclo';
      button.append(title, impact, hint);
      button.addEventListener('click', () => chooseFocus(item, true));
      button.addEventListener('keydown', (event) => {
        const navigationKeys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'];
        if (!navigationKeys.includes(event.key)) return;
        event.preventDefault();

        let nextIndex = index;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (index + 1) % orderedItems.length;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (index - 1 + orderedItems.length) % orderedItems.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = orderedItems.length - 1;
        chooseFocus(orderedItems[nextIndex], true);
      });
      focusBoard.append(button);
    });
  }

  function renderActionContext() {
    const focus = itemById(focusId);
    form.querySelector('[data-action-focus]').textContent = focus?.text || 'Nenhum foco escolhido.';
    form.querySelector('[data-action-impact]').textContent = focus?.impact ? `Impacto atual: ${focus.impact}/5` : 'Impacto não informado';
    form.querySelector('[data-action-reason]').textContent = focusReason.value.trim() || 'Você não registrou uma observação adicional — e não precisa inventar uma.';
  }

  const validateStep = (step) => {
    if (step === 0) {
      const filled = activeItems();
      if (!filled.length) {
        setFeedback(0, 'Escreva pelo menos um tema para tornar sua fila visível.');
        backlogBuilder.querySelector('input')?.focus();
        return false;
      }
      items = filled;
      renderBacklogBuilder();
      setFeedback(0);
      return true;
    }
    if (step === 1 && activeItems().some((item) => item.impact === null)) {
      setFeedback(1, 'Indique o impacto atual de cada tema antes de comparar a fila.');
      impactList.querySelector('.impact-scale button')?.focus();
      return false;
    }
    if (step === 2 && !itemById(focusId)) {
      setFeedback(2, 'Escolha um cartão para levar como foco deste ciclo.');
      focusBoard.querySelector('.focus-card')?.focus();
      return false;
    }
    if (step === 3 && !actionField.value.trim()) {
      setFeedback(3, 'Registre um movimento possível, mesmo que ele seja parar e buscar apoio.');
      actionField.focus();
      return false;
    }
    setFeedback(step);
    return true;
  };

  const writeResult = (name, value) => {
    const target = form.querySelector(`[data-result="${name}"]`);
    if (target) target.textContent = value;
  };

  const updateResult = () => {
    const focus = itemById(focusId);
    const ordered = sortedItems();
    const resultBacklog = form.querySelector('[data-result-backlog]');
    resultBacklog.replaceChildren();
    ordered.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'result-queue-card';
      if (item.id === focusId) card.classList.add('is-focus');
      const title = document.createElement('span');
      title.textContent = item.text;
      const score = document.createElement('b');
      score.textContent = `${item.impact}/5`;
      card.append(title, score);
      if (item.id === focusId) {
        const flag = document.createElement('small');
        flag.textContent = 'Foco';
        card.append(flag);
      }
      resultBacklog.append(card);
    });

    writeResult('focus', focus?.text || 'Não escolhido neste ciclo.');
    writeResult('impact', focus?.impact ? `Impacto atual: ${focus.impact}/5` : 'Impacto não informado');
    writeResult('reason', focusReason.value.trim() || 'Nenhuma observação adicional foi registrada neste ciclo.');
    writeResult('outside', ordered.filter((item) => item.id !== focusId).map((item) => item.text).join(' · ') || 'Nenhum outro tema foi registrado.');
    writeResult('proximo_passo', actionField.value.trim() || 'Não registrado neste ciclo.');
  };

  const showResult = () => {
    if (!validateStep(3)) return;
    updateResult();
    panels.forEach((panel) => { panel.hidden = true; });
    progress.hidden = true;
    mapResult.hidden = false;
    mapResult.setAttribute('tabindex', '-1');
    scrollToElement(mapResult);
    mapResult.focus({ preventScroll: true });
  };

  const wrapCanvasText = (context, text, maxWidth) => {
    const paragraphs = String(text || '').split(/\n/);
    const lines = [];
    paragraphs.forEach((paragraph) => {
      const words = paragraph.trim().split(/\s+/).filter(Boolean);
      if (!words.length) {
        lines.push('');
        return;
      }
      let line = words.shift();
      words.forEach((word) => {
        const candidate = `${line} ${word}`;
        if (context.measureText(candidate).width <= maxWidth) line = candidate;
        else {
          lines.push(line);
          line = word;
        }
      });
      lines.push(line);
    });
    return lines;
  };

  const drawCanvasLines = (context, lines, x, y, lineHeight) => {
    lines.forEach((line, index) => context.fillText(line, x, y + (index * lineHeight)));
    return y + (lines.length * lineHeight);
  };

  const roundedRect = (context, x, y, width, height, radius) => {
    const r = Math.min(radius, width / 2, height / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
  };

  const loadCanvasImage = (source) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });

  const createMapImage = async () => {
    const ordered = sortedItems();
    const focus = itemById(focusId);
    const reason = focusReason.value.trim() || 'Nenhuma observação adicional foi registrada neste ciclo.';
    const nextAction = actionField.value.trim() || 'Não registrado neste ciclo.';
    const scratch = document.createElement('canvas').getContext('2d');
    const contentWidth = 936;

    scratch.font = '500 27px Inter, Arial, sans-serif';
    const queueRows = ordered.map((item) => ({ item, lines: wrapCanvasText(scratch, item.text, 720) }));
    const queueHeight = queueRows.reduce((total, row) => total + Math.max(80, (row.lines.length * 36) + 28) + 14, 0);
    scratch.font = '500 42px Lora, Georgia, serif';
    const focusLines = wrapCanvasText(scratch, focus?.text || 'Não escolhido neste ciclo.', contentWidth - 96);
    scratch.font = '400 25px Inter, Arial, sans-serif';
    const reasonLines = wrapCanvasText(scratch, reason, contentWidth - 96);
    const actionLines = wrapCanvasText(scratch, nextAction, contentWidth - 96);
    const focusHeight = 138 + (focusLines.length * 54) + (reasonLines.length * 36);
    const actionHeight = 126 + (actionLines.length * 36);
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = Math.max(1540, 525 + queueHeight + focusHeight + actionHeight);
    const context = canvas.getContext('2d');
    const margin = 72;
    let compass = null;
    try { compass = await loadCanvasImage('../assets/bussola-3d.png'); } catch (_) { /* assinatura textual permanece */ }

    context.fillStyle = '#fffaf1';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = '#aa987d';
    context.lineWidth = 2;
    roundedRect(context, 28, 28, canvas.width - 56, canvas.height - 56, 28);
    context.stroke();

    if (compass) context.drawImage(compass, margin, 66, 58, 58);
    context.fillStyle = '#211e1a';
    context.font = '600 29px Lora, Georgia, serif';
    context.fillText('Direção', margin + 74, 104);
    const directionWidth = context.measureText('Direção ').width;
    context.fillStyle = '#3149d5';
    context.font = '500 italic 31px Lora, Georgia, serif';
    context.fillText('autêntica', margin + 74 + directionWidth, 104);

    context.fillStyle = '#3149d5';
    context.font = '600 17px Inter, Arial, sans-serif';
    context.fillText('RESULTADO DE UM CICLO DO RODA', margin, 188);
    context.fillStyle = '#211e1a';
    context.font = '500 58px Lora, Georgia, serif';
    context.fillText('Seu mapa de hoje', margin, 258);
    context.fillStyle = '#665f56';
    context.font = '400 23px Inter, Arial, sans-serif';
    const introLines = wrapCanvasText(context, 'Uma fila visível para apoiar a escolha do que pode entrar em movimento agora.', contentWidth);
    let y = drawCanvasLines(context, introLines, margin, 306, 34) + 34;

    context.fillStyle = '#3149d5';
    context.font = '600 18px Inter, Arial, sans-serif';
    context.fillText('SUA FILA VISÍVEL', margin, y);
    y += 28;

    queueRows.forEach(({ item, lines }, index) => {
      const rowHeight = Math.max(80, (lines.length * 36) + 28);
      context.fillStyle = item.id === focusId ? '#eef1ff' : '#f5ecde';
      context.strokeStyle = item.id === focusId ? '#5267ff' : '#d5c8b5';
      context.lineWidth = item.id === focusId ? 3 : 2;
      roundedRect(context, margin, y, contentWidth, rowHeight, 14);
      context.fill();
      context.stroke();
      context.fillStyle = '#211e1a';
      context.font = '500 27px Inter, Arial, sans-serif';
      drawCanvasLines(context, lines, margin + 26, y + 42, 36);
      context.fillStyle = '#8c651f';
      context.font = '600 22px Inter, Arial, sans-serif';
      context.textAlign = 'right';
      context.fillText(`${item.impact}/5`, margin + contentWidth - 26, y + 42);
      if (item.id === focusId) {
        context.fillStyle = '#3149d5';
        context.font = '600 14px Inter, Arial, sans-serif';
        context.fillText('FOCO', margin + contentWidth - 26, y + rowHeight - 18);
      }
      context.textAlign = 'left';
      y += rowHeight + 14;
    });

    const drawSection = (label, titleLines, detailLines, accent, badge = '') => {
      const sectionHeight = 92 + (titleLines.length * 54) + (detailLines.length * 36) + (badge ? 50 : 16);
      y += 24;
      context.fillStyle = '#fffdf8';
      context.strokeStyle = accent;
      context.lineWidth = 3;
      roundedRect(context, margin, y, contentWidth, sectionHeight, 18);
      context.fill();
      context.stroke();
      context.fillStyle = accent;
      context.font = '600 18px Inter, Arial, sans-serif';
      context.fillText(label, margin + 34, y + 42);
      let textY = y + 100;
      context.fillStyle = '#211e1a';
      context.font = '500 42px Lora, Georgia, serif';
      textY = drawCanvasLines(context, titleLines, margin + 34, textY, 54);
      if (badge) {
        context.fillStyle = accent;
        context.font = '600 18px Inter, Arial, sans-serif';
        context.fillText(badge, margin + 34, textY + 4);
        textY += 50;
      }
      context.fillStyle = '#665f56';
      context.font = '400 25px Inter, Arial, sans-serif';
      drawCanvasLines(context, detailLines, margin + 34, textY, 36);
      y += sectionHeight;
    };

    drawSection('FOCO DESTE CICLO', focusLines, reasonLines, '#c47b14', focus?.impact ? `Impacto atual: ${focus.impact}/5` : '');
    scratch.font = '500 42px Lora, Georgia, serif';
    const actionTitleLines = wrapCanvasText(scratch, 'O que pode começar', contentWidth - 96);
    drawSection('PRÓXIMO MOVIMENTO', actionTitleLines, actionLines, '#3149d5');

    context.fillStyle = '#665f56';
    context.font = '400 20px Inter, Arial, sans-serif';
    const closing = wrapCanvasText(context, 'A realidade muda. Você pode rever a fila e escolher de novo quando precisar.', contentWidth - 250);
    drawCanvasLines(context, closing, margin, y + 72, 30);
    context.save();
    context.globalAlpha = .38;
    const signatureY = canvas.height - 76;
    if (compass) context.drawImage(compass, canvas.width - 330, signatureY - 34, 46, 46);
    context.fillStyle = '#211e1a';
    context.font = '600 23px Lora, Georgia, serif';
    context.fillText('Direção', canvas.width - 272, signatureY);
    const signatureWidth = context.measureText('Direção ').width;
    context.fillStyle = '#3149d5';
    context.font = '500 italic 24px Lora, Georgia, serif';
    context.fillText('autêntica', canvas.width - 272 + signatureWidth, signatureY);
    context.restore();

    return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Falha ao criar a imagem.')), 'image/png'));
  };

  const saveMapAsImage = async () => {
    const button = form.querySelector('[data-save-image]');
    const feedback = form.querySelector('[data-save-feedback]');
    if (!button || !feedback) return;
    button.disabled = true;
    feedback.textContent = 'Preparando a imagem do seu mapa...';
    try {
      if (document.fonts?.ready) await document.fonts.ready;
      const blob = await createMapImage();
      const file = new File([blob], 'meu-mapa-roda.png', { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ title: 'Meu mapa de hoje', text: 'Resultado de um ciclo do RODA.', files: [file] });
        feedback.textContent = 'Seu mapa está pronto para salvar ou compartilhar.';
      } else {
        const url = URL.createObjectURL(blob);
        const download = document.createElement('a');
        download.href = url;
        download.download = file.name;
        document.body.append(download);
        download.click();
        download.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 30000);
        feedback.textContent = 'A imagem do seu mapa foi criada.';
      }
    } catch (error) {
      if (error?.name === 'AbortError') feedback.textContent = 'O salvamento foi cancelado. Seu mapa continua nesta tela.';
      else feedback.textContent = 'Não foi possível criar a imagem agora. Tente a opção de PDF ou faça uma captura de tela.';
    } finally {
      button.disabled = false;
    }
  };

  addBacklogButton.addEventListener('click', () => {
    if (items.length >= 5) return;
    items.push({ id: nextItemId, text: '', impact: null });
    nextItemId += 1;
    resetAfterBacklogChange();
    renderBacklogBuilder(true);
  });

  progressButtons.forEach((button) => {
    button.addEventListener('click', () => setStep(Number(button.dataset.goStep)));
  });
  form.querySelectorAll('[data-next-step]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!validateStep(currentStep)) return;
      furthestStep = Math.max(furthestStep, currentStep + 1);
      setStep(currentStep + 1);
    });
  });
  form.querySelectorAll('[data-previous-step]').forEach((button) => {
    button.addEventListener('click', () => setStep(currentStep - 1));
  });

  form.querySelector('[data-finish-map]')?.addEventListener('click', () => {
    showResult();
    window.daAnalytics?.sendEvent('roda_cycle_complete');
  });
  form.querySelector('[data-review-map]')?.addEventListener('click', () => setStep(0));
  form.querySelector('[data-save-image]')?.addEventListener('click', () => {
    window.daAnalytics?.sendEvent('roda_map_download');
    saveMapAsImage();
  });
  form.querySelector('[data-print-map]')?.addEventListener('click', () => {
    window.daAnalytics?.sendEvent('roda_map_print');
    updateResult();
    const feedback = form.querySelector('[data-save-feedback]');
    if (feedback) feedback.textContent = 'Se o navegador não abrir a impressão, use “Salvar meu mapa como imagem”.';
    window.print();
  });
  form.addEventListener('submit', (event) => event.preventDefault());

  renderBacklogBuilder();
  setStep(0, false);
})();
