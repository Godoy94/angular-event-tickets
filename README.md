# 🎟️ Palco Aberto — venda de ingressos com mapa de assentos

[![CI](https://github.com/Godoy94/angular-event-tickets/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/angular-event-tickets/actions/workflows/ci.yml)

Bilheteria fictícia para shows, teatro, stand-up e festivais, feita com **Angular 22**. O usuário filtra eventos por cidade, categoria e data (filtros refletidos na URL), escolhe lugares em um **mapa de assentos SVG interativo e acessível**, tem os assentos **reservados por 10 minutos** (countdown com Signals), escolhe **meia-entrada**, paga com **cartão ou PIX simulados** em um formulário reativo validado e recebe os **ingressos com QR Code gerado localmente**, salvos em "Meus ingressos".

> Projeto de portfólio: todos os dados são mock locais e nenhum pagamento é real. Não precisa de chave de API nem backend.

![Página do evento com o mapa de assentos](docs/screenshot.png)

## Funcionalidades

- **Catálogo de eventos** com busca (ignora acentos), filtros de cidade, categoria, período (7/30/90 dias) e data mínima, todos **sincronizados com a URL** (`/eventos?cidade=São Paulo&categoria=teatro`) para compartilhar e usar o botão voltar.
- **Página do evento** com setores de preços diferentes (Pista Premium, Plateia, Balcão, VIP, Mezanino…).
- **Mapa de assentos interativo em SVG**:
  - cada assento é um `checkbox` ARIA com rótulo completo ("Plateia, fileira C, assento 5, R$ 180,00, disponível");
  - **roving tabindex**: `Tab` entra no mapa, **setas** navegam (inclusive entre setores, pelo assento mais próximo), `Home`/`End` vão às pontas e `Enter`/`Espaço` selecionam;
  - assentos ocupados são determinísticos por evento e os já comprados no navegador também aparecem ocupados;
  - anúncios em `aria-live` ao adicionar/remover assentos.
- **Carrinho com reserva temporária**: o primeiro assento inicia um countdown de 10 minutos (Signals + `computed`), exibido no topo e no carrinho; no último minuto o timer fica vermelho e, ao zerar, os assentos são liberados com aviso. A reserva sobrevive a um recarregamento da página.
- **Meia-entrada** por ingresso (50% da inteira), taxa de conveniência de 10% e limite de 6 ingressos por pedido.
- **Checkout com formulário reativo**:
  - CPF com máscara e validação pelos **dígitos verificadores**;
  - cartão mock com máscara, detecção de bandeira, **algoritmo de Luhn**, validade MM/AA não vencida, CVV e parcelamento sem juros;
  - **PIX simulado** com QR Code e código "copia e cola";
  - declaração obrigatória quando há meia-entrada, aceite de termos, mensagens de erro em pt-BR ligadas por `aria-describedby` e foco no primeiro campo inválido.
- **Ingresso final** com QR Code gerado no navegador (biblioteca `qrcode`, sem serviço externo), código único por assento e versão para impressão.
- **Meus ingressos**: pedidos persistidos no `localStorage`, separados em próximos eventos e eventos passados.
- **Guards**: o checkout só abre com reserva ativa (`cartGuard`) e a página do ingresso só abre para pedidos existentes (`orderGuard`).
- Acessibilidade geral: link "pular para o conteúdo", foco movido para o título a cada navegação, `aria-current` no menu, contraste e foco visível. Layout responsivo (o mapa rola horizontalmente no celular).

## Stack

- Angular 22 (standalone components, Signals, `input()`/`output()`, controle de fluxo `@if`/`@for`, `inject()`, zoneless)
- TypeScript estrito
- Angular Router com rotas lazy, `withComponentInputBinding` e guards funcionais
- Reactive Forms com validadores customizados
- SCSS
- `qrcode` para gerar a matriz do QR Code localmente
- Vitest (builder `@angular/build:unit-test`) com jsdom — **101 testes**
- ESLint (angular-eslint, incluindo regras de acessibilidade em templates) e Prettier
- GitHub Actions (lint, testes e build no Node 22)

## Estrutura de pastas

```
src/app
├── core
│   ├── data          # eventos mock (datas relativas a hoje)
│   ├── guards        # cartGuard e orderGuard
│   ├── models        # tipos de evento, setor, assento, carrinho e pedido
│   ├── services      # EventService, CartStore (reserva/countdown), OrdersStore, tokens (storage/relógio)
│   └── utils         # preços, CPF, cartão, filtros, mapa de assentos, QR Code, validadores
├── features
│   ├── catalog       # catálogo com filtros na URL
│   ├── event-detail  # página do evento + mapa de assentos
│   ├── cart          # carrinho com meia-entrada
│   ├── checkout      # pagamento (cartão / PIX)
│   ├── order         # ingressos com QR Code
│   ├── my-tickets    # meus ingressos
│   └── not-found
├── shared            # seat-map, event-card, qr-code, reservation-timer, brl pipe
└── testing           # helpers de teste (storage em memória, relógio falso)
```

## Como rodar

Pré-requisito: Node.js 22 ou superior.

```bash
npm install
npm start        # ng serve em http://localhost:4200
npm test         # testes unitários (Vitest, sem watch)
npm run lint     # ESLint
npm run build    # build de produção em dist/
```

Para testar o pagamento com cartão use, por exemplo, o número `4111 1111 1111 1111`, qualquer validade futura e um CPF válido como `529.982.247-25`.

## Decisões técnicas

- **Relógio e storage injetáveis** (`CLOCK` e `APP_STORAGE`): o countdown, a validade do cartão e as datas dos eventos são testados de forma determinística, sem depender da hora real.
- **Estado em Signals**: o `CartStore` expõe `items`, `totals`, `remainingMs` e `isRunningOut` como sinais derivados; o timer só roda enquanto há reserva ativa.
- **Mapa de assentos gerado por função pura** (`buildSeatLayout`) e navegação por teclado também pura (`nextSeat`), ambos cobertos por testes.
- **Valores em centavos** em todo o domínio para evitar erros de arredondamento.

## Screenshots

| Catálogo | Carrinho |
| --- | --- |
| ![Catálogo](docs/catalogo.png) | ![Carrinho](docs/carrinho.png) |

| Checkout com validação | Ingresso com QR Code |
| --- | --- |
| ![Checkout](docs/checkout.png) | ![Ingresso](docs/ingresso.png) |

<img src="docs/mobile.png" alt="Versão mobile" width="300" />

---

Desenvolvido por [Gustavo Godoy](https://www.linkedin.com/in/gustavogodoy1994/) como projeto de portfólio.
