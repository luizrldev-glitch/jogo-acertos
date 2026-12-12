export function startQuiz(rawQuestions, callbacks = {}) {
  const $ = (id) => document.getElementById(id);

  // Aceita "resposta": "A" ou "resposta": ["A", "B"].
  // Também aceita opções como strings ou objetos { texto: "..." }.
  const questions = rawQuestions.map((q, index) => normalizeQuestion(q, index));
  const deck = shuffle(questions);
  let index = 0, score = 0, hits = 0, streak = 0;
  let selected = new Set(), locked = false, history = [];

  function render() {
    const q = deck[index];
    selected = new Set();
    locked = false;
    $("score").textContent = score;
    $("hits").textContent = hits;
    $("streak").textContent = streak;
    $("questionNumber").textContent = `Questão ${index + 1} de ${deck.length}`;
    const percent = Math.round(index / deck.length * 100);
    $("percent").textContent = `${percent}% concluído`;
    $("progressFill").style.width = `${percent}%`;
    $("definition").textContent = q.pergunta;
    $("feedback").className = "feedback";
    $("feedback").textContent = "";
    $("nextBtn").disabled = true;
    $("nextBtn").textContent = index === deck.length - 1 ? "Ver resultado" : "Próxima questão";
    $("confirmAnswer").hidden = !q.multiple;
    $("confirmAnswer").disabled = true;
    const options = $("options");
    options.replaceChildren();

    shuffle(q.opcoes).forEach((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option";
      button.textContent = option;
      button.addEventListener("click", () => choose(option, button));
      options.append(button);
    });
    $("hint").textContent = q.multiple
      ? "Esta questão tem mais de uma resposta correta. Selecione todas e confirme."
      : "Selecione uma alternativa para ver a correção.";
  }

  function choose(option, button) {
    if (locked) return;
    const q = deck[index];
    if (q.multiple) {
      if (selected.has(option)) {
        selected.delete(option);
        button.classList.remove("selected");
      } else {
        selected.add(option);
        button.classList.add("selected");
      }
      $("confirmAnswer").disabled = selected.size === 0;
    } else {
      selected.add(option);
      grade();
    }
  }

  function grade() {
    if (locked || selected.size === 0) return;
    locked = true;
    const q = deck[index];
    const isRight = selected.size === q.respostas.length &&
      q.respostas.every(answer => selected.has(answer));

    document.querySelectorAll("#options .option").forEach(button => {
      button.disabled = true;
      if (q.respostas.includes(button.textContent)) button.classList.add("correct");
      else if (selected.has(button.textContent)) button.classList.add("wrong");
    });

    const feedback = $("feedback");
    if (isRight) {
      hits++;
      streak++;
      const points = 10 + Math.min((streak - 1) * 2, 10);
      score += points;
      feedback.className = "feedback show good";
      feedback.replaceChildren();
      const title = document.createElement("strong");
      title.textContent = `Correto! +${points} pontos`;
      feedback.append(title, document.createTextNode(q.explicacao || "Resposta correta."));
    } else {
      streak = 0;
      feedback.className = "feedback show bad";
      feedback.replaceChildren();
      const title = document.createElement("strong");
      title.textContent = "Resposta incorreta.";
      const answer = document.createElement("div");
      answer.textContent = `Resposta${q.respostas.length > 1 ? "s" : ""}: ${q.respostas.join(", ")}.`;
      const explanation = document.createElement("div");
      explanation.textContent = q.explicacao || "";
      feedback.append(title, answer, explanation);
    }
    history.push({ question: q, selected: [...selected], isRight });
    $("score").textContent = score;
    $("hits").textContent = hits;
    $("streak").textContent = streak;
    $("confirmAnswer").hidden = true;
    $("nextBtn").disabled = false;
  }

  function finish() {
    $("quizScreen").classList.remove("active");
    $("resultScreen").classList.add("active");
    $("finalScore").textContent = `${hits}/${deck.length}`;
    $("resultMessage").textContent = `${score} pontos. ${hits === deck.length ? "Excelente: você acertou todas." : hits >= deck.length / 2 ? "Bom resultado. Revise as questões erradas." : "Revise o conteúdo e tente novamente."}`;
    $("progressFill").style.width = "100%";
    const review = $("review");
    review.replaceChildren();
    const heading = document.createElement("h3");
    heading.textContent = "Revisão das respostas";
    review.append(heading);
    history.forEach((entry, i) => {
      const item = document.createElement("div");
      item.className = "review-item";
      const title = document.createElement("strong");
      title.textContent = `${i + 1}. ${entry.isRight ? "✓ " : "✗ "}${entry.question.pergunta}`;
      const answer = document.createElement("small");
      answer.textContent = `Correta${entry.question.respostas.length > 1 ? "s" : ""}: ${entry.question.respostas.join(", ")}`;
      const chosen = document.createElement("small");
      chosen.textContent = `Sua resposta: ${entry.selected.join(", ")}`;
      const explanation = document.createElement("small");
      explanation.textContent = entry.question.explicacao || "";
      item.append(title, answer, chosen, explanation);
      review.append(item);
    });
    callbacks.onFinish?.();
  }

  $("confirmAnswer").onclick = grade;
  $("nextBtn").onclick = () => {
    if (!locked) return;
    if (index === deck.length - 1) finish();
    else { index++; render(); }
  };
  $("restartBtn").onclick = () => {
    callbacks.onExit?.();
  };
  render();
}

function normalizeQuestion(q, index) {
  if (!q || typeof q.pergunta !== "string" || !q.pergunta.trim()) {
    throw new Error(`Questão ${index + 1}: campo 'pergunta' ausente ou inválido.`);
  }
  if (!Array.isArray(q.opcoes) || q.opcoes.length < 2) {
    throw new Error(`Questão ${index + 1}: 'opcoes' precisa ser uma lista com pelo menos duas alternativas.`);
  }
  const options = q.opcoes.map(option => typeof option === "string" ? option : option?.texto);
  if (options.some(option => typeof option !== "string" || !option.trim())) {
    throw new Error(`Questão ${index + 1}: cada opção deve ser um texto ou objeto com campo 'texto'.`);
  }
  const answers = Array.isArray(q.resposta) ? q.resposta : [q.resposta];
  if (!answers.length || answers.some(answer => typeof answer !== "string" || !options.includes(answer))) {
    throw new Error(`Questão ${index + 1}: 'resposta' deve corresponder exatamente a uma ou mais opções.`);
  }
  return {
    id: q.id || `questao-${index + 1}`,
    pergunta: q.pergunta,
    opcoes: options,
    respostas: [...new Set(answers)],
    multiple: new Set(answers).size > 1,
    explicacao: q.explicacao || ""
  };
}
function shuffle(items) {
  const array = [...items];
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}
