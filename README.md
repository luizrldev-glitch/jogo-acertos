# Desafio dos Concursos

Quiz estático para GitHub Pages. O código fica em `index.html`, `css/` e `js/`; as questões ficam isoladas em `data/*.json`.

## Executar localmente

Como o jogo usa `fetch()` para ler arquivos JSON, abra por um servidor HTTP local (não diretamente com `file://`).

Exemplo com Python:

```bash
python -m http.server 8000
```

Acesse `http://localhost:8000`.

## Adicionar uma matéria

1. Crie um arquivo JSON dentro de `data/`, por exemplo `direito-administrativo.json`.
2. Adicione a matéria à lista `temas` em `data/temas.json`.
3. O jogo passa a exibir a nova matéria automaticamente.

Exemplo de `temas.json`:

```json
{
  "temas": [
    {
      "id": "direito-administrativo",
      "nome": "Direito Administrativo",
      "descricao": "Atos, poderes e organização administrativa.",
      "arquivo": "direito-administrativo.json",
      "icone": "🏛️"
    }
  ]
}
```

## Formato das questões

Cada arquivo de matéria contém um objeto com `titulo` e `questoes`:

```json
{
  "titulo": "Direito Administrativo",
  "questoes": [
    {
      "id": "da-001",
      "pergunta": "Qual alternativa define corretamente o ato administrativo?",
      "opcoes": [
        "Alternativa A",
        "Alternativa B",
        "Alternativa C",
        "Alternativa D"
      ],
      "resposta": "Alternativa B",
      "explicacao": "Comentário opcional para explicar o gabarito."
    }
  ]
}
```

### Campos

- `pergunta`: obrigatório, texto da questão.
- `opcoes`: obrigatório, lista de pelo menos duas alternativas.
- `resposta`: obrigatório. Pode ser uma string (uma resposta correta) ou uma lista de strings (mais de uma resposta correta).
- `explicacao`: opcional, comentário mostrado após a resposta.
- `id`: opcional, identificador da questão.

A resposta precisa ser exatamente igual ao texto de uma das opções. Se `resposta` for uma lista com mais de um item, o jogador deverá selecionar todas as respostas corretas e confirmar.

Também é aceito `opcoes` como lista de objetos no formato `{ "texto": "Alternativa A" }`.

## Publicar no GitHub Pages

Envie a pasta inteira para a raiz do repositório, preservando a estrutura de diretórios. Em Settings → Pages, escolha `Deploy from a branch`, branch `main` e pasta `/ (root)`.

Não abra o HTML por `file://`: os navegadores bloqueiam a leitura de JSON local via `fetch`. Use GitHub Pages ou um servidor local.
