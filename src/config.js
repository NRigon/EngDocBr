// ============================================================================
// CONFIGURAÇÃO CENTRAL
// ============================================================================

// Nome da pasta raiz local (em documentDirectory) onde as fotos são
// organizadas como: ObraFoto / <Nome da Obra> / <AAAA-MM-DD> / <arquivo>.jpg
// As fotos são compartilhadas a partir dessas pastas (Drive, WhatsApp, etc).
export const LOCAL_ROOT_FOLDER = "ObraFoto";

// Número do grupo/contato padrão do WhatsApp (formato internacional sem +).
export const WHATSAPP_DEFAULT_PHONE = "";

// Obras iniciais (semente do banco). O usuário pode usar como exemplo.
export const SEED_OBRAS = ["Residencial Horizonte", "Edifício Aurora", "Condomínio Vista Verde"];

// Status possíveis de uma obra.
export const OBRA_STATUS = ["Ativa", "Concluída", "Paralisada"];

// Listas auxiliares dos formulários.
export const TORRES = ["Torre A", "Torre B", "Torre C", "Bloco 1", "Bloco 2"];
export const PAVIMENTOS = [
  "Subsolo",
  "Térreo",
  "1º Andar",
  "2º Andar",
  "3º Andar",
  "4º Andar",
  "5º Andar",
  "Cobertura",
];
export const AMBIENTES = [
  "Piscina",
  "Hall",
  "Apartamento",
  "Garagem",
  "Fachada",
  "Área comum",
  "Telhado",
];
export const ETAPAS = [
  "Teste de estanqueidade",
  "Concretagem das vigas",
  "Alvenaria de vedação",
  "Instalação hidráulica",
  "Instalação elétrica",
  "Acabamento",
  "Fundação",
];
