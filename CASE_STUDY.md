# Estudo de Caso: Austen Controle

> **Ecossistema:** Austen Industrial OS — Plataforma de Manufatura & Chão de Fábrica  
> **Stack:** React • TypeScript • Express • Tailwind CSS • Vitest  
> **Modo Portfólio:** Standalone (zero banco, com `localStorage` e barramento realtime simulado)

---

## 1. O Problema
Antes do sistema, a supervisão recebia a programação da matriz e controlava tudo em papéis e cadernos, somando contagens na mão com uma calculadora. O resultado era uma briga constante com os números: sem visibilidade em tempo real do que ainda faltava produzir, era difícil saber a hora exata de parar uma peça para não estourar a demanda diária — ou perceber a tempo quando uma operação estava ficando para trás.

---

## 2. Quem Usa e Como Funciona
O **Austen Controle** é a ferramenta diária da supervisão de fábrica, funcionando como a ponte de validação entre o chão de fábrica (**Austen Produção**) e a gerência (**Austen BI**):
- **Linha em Tempo Real:** Acompanha quem está trabalhando no turno, quais máquinas estão produzindo ou ociosas e o ritmo por hora/dia sem precisar de calculadora.
- **Aprovação e Curadoria:** Antes de os números consolidarem para a diretoria, a supervisão confere e aprova a produção, garantindo que a gerência tome decisões sobre dados confiáveis.
- **Apoio Operacional:** Permite também escanear máquinas quando necessário e gerar boletins operacionais (A4).

---

## 3. Funcionalidades que Geram Mais Valor
- **Ajuste Fino de Contagens:** Quando ocorre algum erro pontual de lançamento na ponta, a supervisão consegue corrigir rapidamente com registro auditado, mantendo a integridade dos números.
- **Controle Imediato de Demanda:** Visualizando o andamento em tempo real e o ritmo com desconto de pausas, a liderança faz ajustes imediatos de alocação antes que a meta estoure ou falte peça.

---

## 4. Arquitetura e O Maior Desafio

```mermaid
flowchart LR
    PROD["Austen Produção\n(Coleta na Ponta)"] -->|"Contagens Brutas"| CTRL["Austen Controle\n(Monitoramento, Ajuste & Aprovação)"]
    CTRL -->|"Dados Validados"| BI["Austen BI\n(Indicadores da Gerência)"]
    CTRL -->|"Alterações"| LOGS["Auditoria (/logs)"]
```

O maior desafio não foi apenas técnico, mas **de produto**: a supervisão nunca havia utilizado um aplicativo na linha de produção e nem sempre conseguia traduzir de primeira o que precisava na tela. Foi necessário conduzir reuniões recorrentes e alinhamentos próximos no chão de fábrica para transformar a rotina de caderno e calculadora em um fluxo digital simples e natural.

Na engenharia, o módulo conta com cálculo de ritmo descontando intervalos (`austen_grade_pausas`), atualização reativa em tempo real, trilha de auditoria protegida por senha (`/logs`) e **35 testes automatizados** (Vitest) cobrindo regras de aprovação, boletim e métricas.

---

## 5. Impacto e Resultados
- **Fim dos papéis e calculadoras:** Todo o trabalho manual de soma e conferência foi automatizado pelo sistema.
- **Controle real do turno:** A supervisão sabe exatamente o que está sendo produzido e quem está produzindo em cada estação, ganhando tempo para gerenciar pessoas e gargalos.
