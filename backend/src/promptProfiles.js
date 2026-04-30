export const profiles = {
  codex: {
    label: "Prompt Codex",
    temperature: 0.2,
    max_tokens: 4200,
    models: [
      "openrouter/free"
    ]
  },

  audit: {
    label: "Auditoria",
    temperature: 0.0,
    max_tokens: 4200,
    models: [
      "openrouter/free"
    ]
  },

  prd: {
    label: "PRD .md",
    temperature: 0.2,
    max_tokens: 5200,
    models: [
      "openrouter/free"
    ]
  },

  understand: {
    label: "Entender projeto",
    temperature: 0.1,
    max_tokens: 4200,
    models: [
      "openrouter/free"
    ]
  },

  summary: {
    label: "Resumo técnico",
    temperature: 0.1,
    max_tokens: 2200,
    models: [
      "openrouter/free"
    ]
  }
};

export function getProfile(profileKey) {
  return profiles[profileKey] ?? profiles.codex;
}
