# Austen Controle

Painel de controle e validação operacional em tempo real para acompanhamento de máquinas, ajuste de contagens, aprovação de produção, boletim A4 e auditoria de turno.

> **Estudo de Caso completo:** [Leia a história, arquitetura e decisões técnicas](./CASE_STUDY.md)  
> **Demo ao Vivo (Vercel):** [Acessar Demo](https://austen-controle.vercel.app/)  
> **Vídeo de Demonstração (YouTube):** [Assistir no YouTube](https://youtu.be/OW81uJkQF7Y)

---

## O que o sistema resolve

Substitui cadernos e calculadoras no controle diário de linha, servindo como ponte de validação entre o chão de fábrica (**Austen Produção**) e os indicadores gerenciais (**Austen BI**):

- **Monitoramento em Tempo Real:** Visão instantânea de quem está produzindo, máquinas ociosas, ritmo por hora e desconto automático de pausas.
- **Aprovação e Ajuste de Contagens:** Correção ágil de divergências antes da consolidação gerencial, com trilha auditada.
- **Boletim A4 e Scanner:** Geração de relatório operacional formatado para impressão/PDF e leitura de estações.
- **Auditoria (`/logs`) e Mensagens (`/mensagens`):** Área protegida por senha (`Demo: 123456`) e comunicação direta com operadores.

---

## Stack & Engenharia

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Backend / BFF:** Node.js, Express
- **Persistência (Modo Portfólio):** Dados simulados em memória, `localStorage` e barramento realtime local (zero dependência de banco externo para demonstração)
- **Qualidade:** Tipagem estrita (`tsc --noEmit`), ESLint sem warnings e **35 testes automatizados** com Vitest

---

## Como rodar localmente

```bash
npm install
npm run dev
```

Para validar lint, testes e build:

```bash
npm run check && npm run build
```

---

## Direitos Autorais e Uso

© 2026 Rafael Amaral — **All Rights Reserved.**  
Este código é disponibilizado exclusivamente para **avaliação técnica e demonstração de portfólio**. A arquitetura de produção completa (banco relacional, views, migrações e infraestrutura on-premises) é privada. Não é permitida a cópia, redistribuição ou uso comercial sem autorização prévia.
