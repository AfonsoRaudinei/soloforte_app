function clipText(value, max = 12000) {
  if (!value) return "";
  const text = String(value);
  return text.length > max
    ? text.slice(0, max) + "\n\n[CONTEÚDO CORTADO POR LIMITE DE TAMANHO]"
    : text;
}

function renderDocs(docs = []) {
  if (!Array.isArray(docs) || docs.length === 0) {
    return "Nenhum arquivo .md anexado.";
  }

  return docs
    .map((doc, index) => {
      const name = doc.name || `arquivo_${index + 1}.md`;
      return `\n\n---\n# ARQUIVO: ${name}\n\n${clipText(doc.content, 16000)}\n---`;
    })
    .join("\n");
}

const baseRules = `
Você é um especialista em Flutter/Dart, arquitetura limpa, Riverpod, Firebase, Supabase e geração de prompts técnicos.

REGRAS FIXAS:
- Não invente arquivos.
- Não invente dados.
- Não crie rotas novas sem necessidade explícita.
- Preserve arquitetura existente.
- Seja específico.
- Se faltar informação, declare a incerteza.
- Produza saída prática, copiável e executável.
- Responda em português do Brasil.
`;

const modeInstructions = {
  codex: `
TAREFA:
Gerar um prompt completo para Codex executar alteração de código.

FORMATO OBRIGATÓRIO:
# PROMPT CODEX

## Contexto fixo
## Objetivo
## Escopo permitido
## Arquivos prováveis
## Regras obrigatórias
## Passo a passo de execução
## Critérios de aceite
## Checklist final
## Riscos
`,

  audit: `
TAREFA:
Gerar um prompt de auditoria. O agente deve analisar sem alterar código.

FORMATO OBRIGATÓRIO:
# PROMPT DE AUDITORIA

## Contexto
## Objetivo da auditoria
## O que verificar
## Arquivos prioritários
## Regras
## Formato da resposta esperada
- Status geral
- Achados P1/P2/P3
- Evidência com arquivo/linha
- Risco
- Correção recomendada
`,

  prd: `
TAREFA:
Gerar um PRD completo em Markdown.

FORMATO OBRIGATÓRIO:
# PRD

## Objetivo
## Problema
## Solução proposta
## Escopo
## Fora de escopo
## Arquivos prováveis
## Fluxo esperado
## Regras técnicas
## Critérios de aceite
## Plano de execução
## Riscos
## Checklist final
`,

  understand: `
TAREFA:
Analisar os documentos enviados e explicar a arquitetura, riscos e melhor caminho técnico.

FORMATO OBRIGATÓRIO:
# DIAGNÓSTICO TÉCNICO

## Resumo
## Arquitetura identificada
## Regras críticas
## Riscos
## Melhor próximo passo
## Prompt recomendado, se aplicável
`,

  summary: `
TAREFA:
Resumir tecnicamente os arquivos enviados.

FORMATO OBRIGATÓRIO:
# RESUMO TÉCNICO

## Regras principais
## Arquitetura
## Restrições
## Pontos importantes
## O que deve entrar em prompts futuros
`
};

export function buildMessages({ profileKey, objective, extraRules, docs }) {
  const mode = modeInstructions[profileKey] ?? modeInstructions.codex;
  const docsText = renderDocs(docs);

  return [
    {
      role: "system",
      content: baseRules
    },
    {
      role: "user",
      content: `
${mode}

OBJETIVO DO USUÁRIO:
${clipText(objective, 6000)}

REGRAS EXTRAS DO USUÁRIO:
${clipText(extraRules, 4000) || "Nenhuma regra extra."}

ARQUIVOS .MD / CONTEXTO ENVIADO:
${docsText}

Agora gere a saída final seguindo exatamente o formato solicitado.
`
    }
  ];
}
