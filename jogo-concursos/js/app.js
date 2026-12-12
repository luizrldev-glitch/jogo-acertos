import { startQuiz } from "./quiz.js";

const $ = (id) => document.getElementById(id);
const themeGrid = $("themeGrid");
const status = $("themeStatus");
const themeTitle = $("themeTitle");

async function loadThemes() {
  status.textContent = "Carregando matérias...";
  try {
    const response = await fetch("./data/temas.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.temas)) throw new Error("O arquivo temas.json não contém uma lista 'temas'.");
    themeGrid.replaceChildren();

    data.temas.forEach((theme) => {
      const button = document.createElement("button");
      button.className = "theme-card";
      button.type = "button";

      const icon = document.createElement("span");
      icon.className = "theme-icon";
      icon.textContent = theme.icone || "📚";
      const name = document.createElement("strong");
      name.textContent = theme.nome;
      const description = document.createElement("small");
      description.textContent = theme.descricao || "Abrir questões desta matéria";

      button.append(icon, name, description);
      button.addEventListener("click", () => openTheme(theme));
      themeGrid.append(button);
    });
    status.textContent = "Selecione uma matéria para carregar suas questões.";
  } catch (error) {
    status.textContent = `Não foi possível carregar as matérias: ${error.message}`;
  }
}

async function openTheme(theme) {
  status.textContent = `Carregando ${theme.nome}...`;
  try {
    // O caminho do JSON vem do manifesto de temas; o conteúdo fica fora do código.
    const response = await fetch(`./data/${theme.arquivo}`);
    if (!response.ok) throw new Error(`Não foi possível abrir ${theme.arquivo} (HTTP ${response.status}).`);
    const data = await response.json();
    const questions = Array.isArray(data) ? data : data.questoes;
    if (!Array.isArray(questions)) throw new Error("O JSON deve conter uma lista 'questoes'.");
    if (questions.length === 0) {
      status.textContent = `Ainda não há questões cadastradas em ${theme.nome}. Adicione questões ao arquivo ${theme.arquivo}.`;
      return;
    }
    themeTitle.textContent = theme.nome;
    startQuiz(questions, {
      onExit: () => {
        $("quizScreen").classList.remove("active");
        $("resultScreen").classList.remove("active");
        $("themeScreen").classList.add("active");
        status.textContent = "Selecione outra matéria ou jogue novamente.";
      },
      onFinish: () => {
        $("quizScreen").classList.remove("active");
        $("resultScreen").classList.add("active");
      }
    });
    $("themeScreen").classList.remove("active");
    $("quizScreen").classList.add("active");
  } catch (error) {
    status.textContent = `Erro ao carregar questões: ${error.message}`;
  }
}

$("backToThemes").addEventListener("click", () => {
  $("quizScreen").classList.remove("active");
  $("resultScreen").classList.remove("active");
  $("themeScreen").classList.add("active");
});
$("backFromResults").addEventListener("click", () => {
  $("resultScreen").classList.remove("active");
  $("themeScreen").classList.add("active");
  status.textContent = "Selecione uma matéria.";
});
loadThemes();
