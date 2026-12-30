# Documento 07 — Guia de Funcionamento da Plataforma (Compra sem Conta)

**Projeto:** Mimo Gourmet — Plataforma de venda e encomenda de bolos gelados, bolos no pote, salgados e outros alimentos  
**Versão:** 1.0  
**Data:** 22 de dezembro de 2026  
**Estado:** Alinhado com a implementação atual (MVP com Next.js + Prisma + API integrada)

---

## 1. Objetivo

Este documento explica, de forma simples e completa, **como o site funciona na prática** tanto para o **cliente** (que compra **sem precisar criar conta nem iniciar sessão**) como para a **equipa da cozinha/operação** e para o **sistema (backend e base de dados)**.

---

## 2. Como o cliente compra SEM criar conta (*Guest Checkout*)

Para reduzir fricção e aumentar as vendas, o cliente **não precisa de registo, palavra-passe nem login** para encomendar. Basta escolher os produtos, preencher os dados essenciais de contacto/entrega e confirmar o pedido.

### 2.1 Fluxo completo do cliente

```mermaid
flowchart TD
    A["1. Cliente entra no site (Mimo Gourmet)"] --> B["2. Explora o cardápio (categorias, pesquisa, Pronta Entrega)"]
    B --> C["3. Escolhe um produto e personaliza opções (massa, recheio, embalagem, dedicatória)"]
    C --> D["4. Adiciona ao carrinho (guardado no navegador via localStorage)"]
    D --> E{"Quer adicionar mais itens?"}
    E -- "Sim" --> B
    E -- "Não" --> F["5. Abre o Checkout e preenche apenas os dados essenciais"]
    F --> G["6. Clica em Confirmar e Finalizar Pedido"]
    G --> H["7. Backend valida tudo, calcula o preço real e grava na Base de Dados"]
    H --> I["8. Cliente recebe o código do pedido (ex: MIMO-4026)"]
    I --> J["9. Envia o resumo pelo WhatsApp da loja (1 clique)"]
```

### 2.2 Passo a passo detalhado

1. **Entrada e Descoberta (sem login)**
   - Ao abrir o site, o frontend carrega os produtos reais a partir da API (`GET /api/products`).
   - O cliente pode:
     - Filtrar por categoria (*Bolos Gelados Gourmet*, *Bolos no Pote*, *Salgados Finos & Festas*, *Docinhos & Sobremesas*, *Bebidas Refrescantes*);
     - Pesquisar por nome, descrição ou ingrediente;
     - Ativar o filtro **Pronta Entrega** para ver apenas o que pode sair hoje (sem prazo de antecedência).

2. **Personalização do Produto**
   - Ao clicar num produto, abre-se o modal com foto, porção, ingredientes e prazo de preparo (ex.: *Pronta Entrega* ou *Sob Encomenda — 24h*).
   - O cliente escolhe opções obrigatórias (ex.: tipo de embalagem, massa, recheio) e extras opcionais (ex.: morangos frescos, calda extra), além de observações/dedicatória para o cartão.

3. **Carrinho no Navegador (`localStorage`)**
   - Como não existe conta de utilizador, o carrinho fica guardado localmente no telemóvel ou computador do cliente através da chave `mimo_cart` no `localStorage`.
   - **Vantagem:** se o cliente fechar o separador ou atualizar a página, os itens continuam lá.
   - **Limitação esperada:** o carrinho é específico daquele dispositivo/navegador (não sincroniza automaticamente entre telemóvel e computador).
   - No telemóvel, aparece uma **barra flutuante no fundo do ecrã** com a quantidade de itens, subtotal e acesso rápido à sacola.

4. **Checkout Rápido (apenas o essencial)**
   - O cliente não cria palavra-passe. Preenche apenas:
     - **Nome completo** (para identificação do pedido e entrega);
     - **Telefone / WhatsApp** (para confirmação e contacto do estafeta);
     - **Modalidade:**
       - *Entrega ao domicílio* (seleciona o bairro — as taxas vêm diretamente da tabela `delivery_zones` da base de dados — e escreve o endereço/referência);
       - *Levantamento na loja* (grátis, no Atelier Mimo);
     - **Horário:** *Pronta Entrega (~45-60 min)* ou *Agendado* (escolhe data e hora);
     - **Forma de pagamento:** *Multicaixa Express*, *Transferência / IBAN*, *TPA na entrega* (ou *Dinheiro na entrega*, suportado pela API);
     - **Observações gerais** (opcional).

5. **Validação e Cálculo Seguro no Servidor**
   - Quando o cliente clica em **Confirmar e Finalizar Pedido**, o frontend **não envia o preço final como verdade**. Envia apenas:
     - Os dados do cliente;
     - Para cada item: `productId`, `quantity`, `selectedOptions` (`groupId` + `optionId`) e observações.
   - O backend (`POST /api/orders`):
     1. Valida os campos com **Zod** (ex.: telefone válido, endereço obrigatório se for entrega, data obrigatória se for agendado);
     2. Consulta os produtos e opções **diretamente na base de dados**;
     3. Verifica se as opções obrigatórias foram escolhidas e se há stock disponível (quando controlado);
     4. **Recalcula** o preço unitário, os extras, o subtotal, a taxa de entrega da zona selecionada e o total;
     5. Cria a encomenda numa **transação atómica** (`prisma.$transaction`), gerando um código único (ex.: `MIMO-4026`), guardando uma cópia fixa (*snapshot*) do nome, foto, porção e preço de cada item, descontando stock se aplicável e registando o primeiro evento no histórico (`OrderStatusHistory`).

6. **Confirmação e WhatsApp**
   - O cliente vê o modal de sucesso com o **código do pedido (`MIMO-XXXX`)**, previsão, modalidade, pagamento e total confirmado pelo servidor.
   - O carrinho local é limpo automaticamente.
   - Há um botão direto para **Enviar Pedido pelo WhatsApp da Loja**, que já abre a conversa com a mensagem pronta e formatada (código, cliente, itens, opções, endereço e total).

---

## 3. Como o cliente acompanha o pedido sem conta?

Sem login, o **identificador do pedido** é o **código único (`MIMO-XXXX`)** gerado no momento da compra.

- O backend já disponibiliza o endpoint:
  - `GET /api/orders/MIMO-XXXX` (busca por código ou `id`).
- Esse endpoint devolve o estado atual da encomenda, o estado do pagamento e o histórico completo de atualizações (`statusHistory`).
- *Nota:* atualmente a loja pode informar o estado pelo WhatsApp e o endpoint já está pronto para ligar uma página simples **"Acompanhar Pedido"** onde o cliente digita apenas o código `MIMO-XXXX` (sem precisar de conta).

---

## 4. Como a equipa da cozinha / loja opera o site

1. **Abertura do Painel da Cozinha**
   - O operador clica em **Cozinha** no cabeçalho (ou **Abrir Fila de Produção** no rodapé).
   - O painel carrega as encomendas reais da base de dados (`GET /api/orders`) e tem botão para atualizar a lista manualmente.

2. **Gestão da Fila de Produção**
   - É possível filtrar por estado (*Todos*, *Pendentes*, *Em Preparo*, *Prontos*) e pesquisar por **código**, **nome** ou **telefone** do cliente.
   - Cada cartão mostra:
     - Código (`MIMO-XXXX`), estado atual e se é *Pronta Entrega* ou *Agendado*;
     - Nome, telefone (com link direto para o WhatsApp do cliente) e endereço/retirada;
     - Lista completa de itens, opções selecionadas e observações para a cozinha.

3. **Estados da Encomenda vs. Estado do Pagamento (separados)**
   - **Fluxo operacional da encomenda** (`PATCH /api/orders/[id]/status`):
     `pendente` → `confirmado` → `em_preparo` → `pronto` → `saiu_para_entrega` → `entregue` (ou `cancelado`).
     - Cada mudança fica registada com data e hora na tabela `order_status_history`.
   - **Estado do pagamento** (`PATCH /api/orders/[id]/payment`):
     `pendente` | `pago` | `falhou` | `reembolsado`.
     - No painel, o operador pode clicar no selo **Pgto Pendente / ✓ Pago** para confirmar o recebimento de forma independente da cozinha.

---

## 5. Como os dados estão organizados na base de dados

| Tabela | Papel no sistema |
| :--- | :--- |
| `categories` | Categorias do cardápio (bolos gelados, potes, salgados, doces, bebidas). |
| `products` | Produtos, preços base (em Kz), prazo de antecedência, porção, estado ativo e stock opcional. |
| `customization_groups` | Grupos de escolha de cada produto (ex.: *Massa Base*, *Recheio Principal*). |
| `customization_options` | Opções de cada grupo e respetivo acréscimo de preço (`price_delta`). |
| `delivery_zones` | Bairros/zonas de entrega, taxa em Kz e tempo estimado em minutos. |
| `orders` | Encomendas dos clientes (dados de contacto, entrega/retirada, pagamento, totais, estado). |
| `order_items` | Itens da encomenda com **snapshot** do nome, foto, porção, preço e opções no dia da compra. |
| `order_status_history` | Histórico cronológico de cada mudança de estado da encomenda. |

> **Por que usar *snapshot* em `order_items`?**  
> Se amanhã o preço do Bolo Gelado de Coco subir de `3.500 Kz` para `4.000 Kz`, as encomendas antigas continuam a mostrar exatamente `3.500 Kz` — garantindo consistência financeira e de histórico.

---

## 6. Resumo dos endpoints da API

| Método | Rota | Finalidade |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Verifica se a API e a base de dados estão operacionais. |
| `GET` | `/api/categories` | Lista categorias com a contagem de produtos ativos. |
| `GET` | `/api/delivery-zones` | Lista bairros ativos, taxas e tempos estimados. |
| `GET` | `/api/products` | Lista produtos (filtros: `category`, `search`, `readyOnly`). |
| `POST` | `/api/products` | Cria um novo produto (uso administrativo). |
| `GET` | `/api/products/[id]` | Obtém um produto por `id` ou `slug`. |
| `PATCH` | `/api/products/[id]` | Atualiza um produto existente. |
| `DELETE` | `/api/products/[id]` | Desativa um produto (*soft delete*, ou remove com `?hard=true`). |
| `GET` | `/api/orders` | Lista encomendas (filtros: `status`, `search`, `code`). |
| `POST` | `/api/orders` | Cria uma nova encomenda com cálculo seguro no servidor. |
| `GET` | `/api/orders/[id]` | Consulta uma encomenda por `id` ou código `MIMO-XXXX`. |
| `PATCH` | `/api/orders/[id]/status` | Atualiza o estado da encomenda e grava no histórico. |
| `PATCH` | `/api/orders/[id]/payment` | Atualiza o estado do pagamento de forma independente. |

---

## 7. Cuidados importantes antes de ir para produção

Como o sistema já funciona com **compra sem conta** para clientes, os próximos passos recomendados antes de publicar para o público real são:

1. **Proteger a área da Cozinha e Gestão:** adicionar login **apenas para a equipa da loja** (admin/operadores), protegendo as rotas de listagem geral de encomendas, atualização de estado/pagamento e edição de produtos. O cliente continua a comprar **sem criar conta**.
2. **Página "Acompanhar Pedido" para o cliente:** criar um ecrã público simples onde o cliente digita o código `MIMO-XXXX` (e opcionalmente os últimos dígitos do telefone) para consultar o estado em tempo real.
3. **Número de WhatsApp real da loja:** substituir o número de exemplo (`244923000000`) nos links de WhatsApp pelo número oficial da Mimo Gourmet.
4. **Base de dados de produção:** mudar o `provider` do Prisma de `sqlite` para `postgresql` e configurar `DATABASE_URL` no servidor de alojamento.
5. **Segurança extra:** configurar *rate limiting* na criação de encomendas (evitar spam de pedidos falsos) e validação de HTTPS no domínio oficial.
