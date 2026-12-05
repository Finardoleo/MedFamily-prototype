# MedFamily

MedFamily é um protótipo de aplicativo para apoiar idosos e seus familiares no
acompanhamento de medicamentos e cuidados diários. A interface oferece fluxos
para os perfis de idoso e cuidador, com cronograma de doses, cadastro de
medicamentos, controle de estoque e tarefas da família.

O protótipo é voltado a demonstrações e entrevistas com usuários. As alterações
de medicamentos, doses, estoque e tarefas ficam salvas no armazenamento local
(`localStorage`) do navegador. Não há servidor ou banco de dados; os dados não
são sincronizados entre dispositivos.

## Requisitos

- Node.js e npm

## Executar localmente

No terminal, a partir da pasta do projeto:

```bash
npm install
npm run dev
```

Abra o endereço apresentado pelo Vite no terminal. Normalmente é:

http://localhost:5173/

Para encerrar o servidor de desenvolvimento, pressione `Ctrl+C` no terminal.

## Usar o protótipo

Na tela inicial, escolha **Sou idoso** ou **Sou cuidador** para entrar no fluxo
correspondente. No modo idoso é possível consultar o cronograma e registrar
doses. No modo cuidador, é possível visualizar os medicamentos, ajustar
horários e estoque e concluir tarefas.

Para apagar os dados salvos localmente e começar novamente, limpe os dados do
site no navegador. A aplicação também pode ser aberta em uma janela anônima
para uma sessão limpa.

## Verificações

```bash
npm run build
npm run lint
```
