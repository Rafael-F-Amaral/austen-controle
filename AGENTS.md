# Diretrizes de Segurança e Banco de Dados do Projeto

## 1. Restrição Estrita de Atualização no Banco de Dados (Database Update Lockdown)
- **Modificação Individual de Registro:** Todas as operações de edição e atualização (`UPDATE`) nas tabelas de apontamento (`supervisor_registros_terminal`, `supervisor_registros_aprovados`, etc.) devem ser **obrigatoriamente direcionadas a um único ID específico** (`.eq('id', targetId)`).
- **Proibição Absoluta de Atualização em Lote (`.in('id', array)`):** É estritamente proibido zerar, alterar em massa ou realizar edições colaterais em registros secundários do banco de dados para ajustar totais ou resumos.
- **Isolamento de Apontamento:** Cada apontamento individual (sessão de trabalho/horário) é sagrado e independente. A edição de um apontamento altera única e exclusivamente o ID selecionado pelo usuário no seletor da interface.
