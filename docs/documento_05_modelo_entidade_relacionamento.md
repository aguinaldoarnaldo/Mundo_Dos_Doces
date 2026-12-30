# Documento 05 --- Modelo Entidade-Relacionamento (MER) e Estrutura da Base de Dados

**Projeto:** Plataforma de comércio eletrónico de bolos, gelados gourmet
e outros alimentos\
**Fase:** 5 --- Modelação de dados\
**Versão:** 1.0\
**Estado:** Modelo conceptual e lógico preliminar --- sujeito a
validação\
**Data:** 17 de novembro de 2026

------------------------------------------------------------------------

## 1. Objetivo

Este documento apresenta uma proposta de modelo de dados para a
plataforma. Identifica as entidades principais, os seus atributos, as
relações entre elas e as restrições necessárias para preservar a
integridade da informação.

O modelo foi elaborado com base nos documentos anteriores: - Documento
01 --- Levantamento de Requisitos; - Documento 02 --- Especificação dos
Casos de Uso; - Documento 03 --- Diagrama de Casos de Uso UML; -
Documento 04 --- Regras de Negócio Detalhadas.

**Nota importante:** este é um modelo preliminar. Decisões ainda não
aprovadas --- por exemplo, loja própria ou marketplace, compra como
convidado, gestão de stock e processo de orçamento --- estão assinaladas
como pendentes. O modelo deverá ser revisto depois da validação dessas
decisões.

## 2. Pressupostos de modelação

Para construir uma primeira versão coerente, foram considerados os
seguintes pressupostos:

1.  A plataforma começa como uma loja própria, sem vendedores externos.
    A estrutura poderá ser expandida para marketplace, mas não deve
    introduzir complexidade desnecessária no MVP.
2.  Um utilizador pode ser cliente, operador ou administrador, conforme
    as permissões atribuídas.
3.  Os produtos podem ter variantes, como tamanho, sabor, peso ou
    embalagem.
4.  Uma encomenda contém um ou mais itens e conserva uma cópia dos dados
    comerciais do produto no momento da compra.
5.  O estado da encomenda é independente do estado do pagamento.
6.  Uma encomenda pode ter um endereço de entrega ou uma modalidade de
    levantamento.
7.  Produtos personalizados podem seguir um processo de pedido de
    orçamento.
8.  O stock físico e a capacidade de produção são conceitos distintos.
9.  Os valores monetários devem ser armazenados em tipo decimal, com
    moeda explicitamente identificada.
10. A plataforma deverá conservar um histórico de estados e operações
    relevantes.

## 3. Convenções

-   `PK`: chave primária.
-   `FK`: chave estrangeira.
-   `UQ`: valor único.
-   `NN`: campo obrigatório (NOT NULL).
-   `NULL`: campo opcional.
-   `created_at`: data/hora de criação.
-   `updated_at`: data/hora da última atualização.

Os nomes das tabelas e colunas são apresentados em `snake_case`. Os
tipos de dados são indicativos e deverão ser ajustados à tecnologia e ao
motor de base de dados escolhidos.

------------------------------------------------------------------------

## 4. Visão geral das entidades

  --------------------------------------------------------------------------
  Grupo                   Entidades                  Finalidade
  ----------------------- -------------------------- -----------------------
  Identidade e acesso     `users`, `roles`,          Contas, permissões e
                          `user_roles`,              endereços
                          `customer_addresses`       

  Catálogo                `categories`, `products`,  Organização e
                          `product_images`,          apresentação dos
                          `product_variants`         produtos

  Personalização          `custom_order_requests`,   Pedidos especiais e
                          `custom_request_items`,    orçamentos
                          `quotes`                   

  Compra                  `carts`, `cart_items`,     Carrinho e encomendas
                          `orders`, `order_items`    

  Pagamentos              `payments`,                Pagamentos, tentativas
                          `payment_transactions`,    e reembolsos
                          `refunds`                  

  Operação                `order_status_history`,    Histórico e controlo
                          `stock_movements`          operacional

  Entrega                 `deliveries`,              Modalidades e execução
                          `delivery_zones`           de entregas

  Comunicação             `notifications`            Notificações aos
                                                     utilizadores

  Auditoria               `audit_logs`               Registo de operações
                                                     críticas
  --------------------------------------------------------------------------

------------------------------------------------------------------------

## 5. Entidades e atributos

### 5.1. Utilizadores e permissões

#### `users`

Representa uma conta registada na plataforma.

  ---------------------------------------------------------------------------
  Campo                 Tipo sugerido     Restrições        Descrição
  --------------------- ----------------- ----------------- -----------------
  `id`                  UUID              PK                Identificador

  `full_name`           VARCHAR(150)      NN                Nome

  `email`               VARCHAR(255)      UQ, NULL conforme E-mail
                                          política          

  `phone`               VARCHAR(30)       UQ, NULL conforme Telefone
                                          política          

  `password_hash`       VARCHAR(255)      NULL para         Hash da
                                          autenticação      palavra-passe
                                          externa, se       
                                          aplicável         

  `is_active`           BOOLEAN           NN                Conta ativa

  `email_verified_at`   TIMESTAMP         NULL              Data de
                                                            verificação do
                                                            e-mail

  `phone_verified_at`   TIMESTAMP         NULL              Data de
                                                            verificação do
                                                            telefone

  `created_at`          TIMESTAMP         NN                Criação

  `updated_at`          TIMESTAMP         NN                Atualização
  ---------------------------------------------------------------------------

**Regras:** - Deve existir pelo menos um identificador de contacto
utilizável, conforme a política de registo aprovada. - E-mail e
telefone, quando preenchidos, devem respeitar a política de unicidade
definida. - A palavra-passe nunca deve ser armazenada em texto simples.

#### `roles`

Define os papéis disponíveis.

  Campo    Tipo sugerido   Restrições   Descrição
  -------- --------------- ------------ --------------------------------
  `id`     SMALLINT        PK           Identificador
  `code`   VARCHAR(40)     UQ, NN       Código, por exemplo `CUSTOMER`
  `name`   VARCHAR(80)     NN           Nome apresentado

Papéis iniciais sugeridos: `CUSTOMER`, `OPERATOR`, `ADMIN`,
`DELIVERY_AGENT`. O papel de entregador só será necessário se a
plataforma gerir diretamente essa operação.

#### `user_roles`

Associação entre utilizadores e papéis.

  Campo           Tipo sugerido   Restrições          Descrição
  --------------- --------------- ------------------- --------------------
  `user_id`       UUID            PK, FK → users.id   Utilizador
  `role_id`       SMALLINT        PK, FK → roles.id   Papel
  `assigned_at`   TIMESTAMP       NN                  Data de atribuição

A chave primária composta impede a atribuição duplicada do mesmo papel
ao mesmo utilizador.

#### `customer_addresses`

Endereços guardados por um cliente.

  Campo                        Tipo sugerido   Restrições          Descrição
  ---------------------------- --------------- ------------------- -------------------------
  `id`                         UUID            PK                  Identificador
  `user_id`                    UUID            FK → users.id, NN   Proprietário
  `label`                      VARCHAR(60)     NULL                Ex.: Casa, Trabalho
  `recipient_name`             VARCHAR(150)    NN                  Nome de quem recebe
  `phone`                      VARCHAR(30)     NN                  Contacto
  `province`                   VARCHAR(100)    NULL                Província
  `municipality`               VARCHAR(100)    NULL                Município
  `district_or_neighborhood`   VARCHAR(120)    NN                  Distrito ou bairro
  `street_address`             VARCHAR(255)    NN                  Rua e número/referência
  `additional_directions`      TEXT            NULL                Instruções adicionais
  `latitude`                   DECIMAL(10,7)   NULL                Latitude, se recolhida
  `longitude`                  DECIMAL(10,7)   NULL                Longitude, se recolhida
  `is_default`                 BOOLEAN         NN                  Endereço predefinido
  `created_at`                 TIMESTAMP       NN                  Criação

As coordenadas são opcionais. A recolha de localização deve ser
justificada e respeitar a privacidade.

------------------------------------------------------------------------

### 5.2. Catálogo de produtos

#### `categories`

Categorias e subcategorias.

  Campo           Tipo sugerido   Restrições                 Descrição
  --------------- --------------- -------------------------- ------------------------
  `id`            UUID            PK                         Identificador
  `parent_id`     UUID            FK → categories.id, NULL   Categoria superior
  `name`          VARCHAR(100)    NN                         Nome
  `slug`          VARCHAR(120)    UQ, NN                     Identificador amigável
  `description`   TEXT            NULL                       Descrição
  `is_active`     BOOLEAN         NN                         Estado
  `sort_order`    INTEGER         NN                         Ordem de apresentação

Uma categoria pode ter várias subcategorias. A referência a si própria
permite hierarquia.

#### `products`

Informação principal de cada produto.

  Campo                           Tipo sugerido   Restrições               Descrição
  ------------------------------- --------------- ------------------------ ------------------------
  `id`                            UUID            PK                       Identificador
  `category_id`                   UUID            FK → categories.id, NN   Categoria
  `name`                          VARCHAR(180)    NN                       Nome
  `slug`                          VARCHAR(200)    UQ, NN                   URL amigável
  `description`                   TEXT            NN                       Descrição
  `product_type`                  VARCHAR(30)     NN                       `STANDARD` ou `CUSTOM`
  `pricing_type`                  VARCHAR(30)     NN                       `FIXED` ou `QUOTE`
  `base_price`                    DECIMAL(12,2)   NULL                     Preço base
  `currency_code`                 CHAR(3)         NN                       Código da moeda
  `availability_status`           VARCHAR(30)     NN                       Disponibilidade
  `preparation_lead_time_hours`   INTEGER         NULL                     Antecedência mínima
  `is_active`                     BOOLEAN         NN                       Publicado/ativo
  `created_at`                    TIMESTAMP       NN                       Criação
  `updated_at`                    TIMESTAMP       NN                       Atualização

**Regras de integridade:** - `base_price` é obrigatório para produtos de
preço fixo e pode ser nulo para produtos sob orçamento. - `base_price`
não pode ser negativo. - `preparation_lead_time_hours`, quando
preenchido, não pode ser negativo. - `availability_status` deve
pertencer a um conjunto controlado de valores.

#### `product_images`

Imagens associadas a um produto.

  Campo          Tipo sugerido   Restrições             Descrição
  -------------- --------------- ---------------------- -----------------------
  `id`           UUID            PK                     Identificador
  `product_id`   UUID            FK → products.id, NN   Produto
  `image_url`    VARCHAR(500)    NN                     Localização da imagem
  `alt_text`     VARCHAR(180)    NULL                   Texto alternativo
  `sort_order`   INTEGER         NN                     Ordem
  `is_primary`   BOOLEAN         NN                     Imagem principal

#### `product_variants`

Opções vendáveis de um produto, como tamanho ou sabor.

  ------------------------------------------------------------------------
  Campo              Tipo sugerido     Restrições        Descrição
  ------------------ ----------------- ----------------- -----------------
  `id`               UUID              PK                Identificador

  `product_id`       UUID              FK → products.id, Produto
                                       NN                

  `sku`              VARCHAR(80)       UQ, NULL          Código interno

  `name`             VARCHAR(120)      NN                Nome da variante

  `attributes`       JSON/JSONB        NN                Atributos, por
                                                         exemplo tamanho e
                                                         sabor

  `price`            DECIMAL(12,2)     NULL              Preço da variante

  `stock_quantity`   INTEGER           NULL              Quantidade
                                                         física, se
                                                         controlada

  `is_active`        BOOLEAN           NN                Estado
  ------------------------------------------------------------------------

O campo `attributes` permite flexibilidade, mas os atributos essenciais
para pesquisa, relatórios ou validações frequentes poderão exigir
tabelas próprias numa versão posterior.

#### Informação alimentar

Ingredientes, alergénios e conservação podem começar por campos
estruturados associados ao produto. Para maior rastreabilidade,
recomenda-se separar esta informação em entidades próprias quando o
catálogo e os requisitos operacionais crescerem.

Proposta opcional: - `product_ingredients`: `id`, `product_id`,
`ingredient_name`, `is_allergen`. - `product_storage_instructions`:
`id`, `product_id`, `instructions`, `temperature_min`,
`temperature_max`, `shelf_life_description`.

A informação deve ser fornecida e validada pelo responsável pelo
produto. O sistema não deve inferir ausência de alergénios.

------------------------------------------------------------------------

### 5.3. Carrinho e compra

#### `carts`

Carrinho ativo de um cliente ou sessão.

  ----------------------------------------------------------------------------
  Campo                  Tipo sugerido     Restrições        Descrição
  ---------------------- ----------------- ----------------- -----------------
  `id`                   UUID              PK                Identificador

  `user_id`              UUID              FK → users.id,    Cliente
                                           NULL              autenticado

  `session_token_hash`   VARCHAR(255)      NULL              Identificador de
                                                             sessão protegido

  `status`               VARCHAR(20)       NN                `ACTIVE`,
                                                             `CONVERTED`,
                                                             `ABANDONED`

  `currency_code`        CHAR(3)           NN                Moeda

  `created_at`           TIMESTAMP         NN                Criação

  `updated_at`           TIMESTAMP         NN                Atualização
  ----------------------------------------------------------------------------

Se for permitida compra como convidado, o carrinho poderá estar
associado a uma sessão. A política de duração e recuperação da sessão
deverá ser definida.

#### `cart_items`

Itens de um carrinho.

  Campo                Tipo sugerido   Restrições                       Descrição
  -------------------- --------------- -------------------------------- ---------------------
  `id`                 UUID            PK                               Identificador
  `cart_id`            UUID            FK → carts.id, NN                Carrinho
  `product_id`         UUID            FK → products.id, NN             Produto
  `variant_id`         UUID            FK → product_variants.id, NULL   Variante
  `quantity`           DECIMAL(10,3)   NN                               Quantidade
  `selected_options`   JSON/JSONB      NULL                             Opções selecionadas
  `added_at`           TIMESTAMP       NN                               Data de inclusão

A quantidade decimal permite uma eventual venda por peso ou medida. Se o
negócio vender apenas unidades inteiras, deverá ser usado um tipo
inteiro e uma validação correspondente.

#### `orders`

Cabeçalho da encomenda.

  -----------------------------------------------------------------------------------
  Campo                         Tipo sugerido     Restrições        Descrição
  ----------------------------- ----------------- ----------------- -----------------
  `id`                          UUID              PK                Identificador
                                                                    interno

  `order_number`                VARCHAR(30)       UQ, NN            Referência
                                                                    pública

  `user_id`                     UUID              FK → users.id,    Cliente
                                                  NULL conforme     
                                                  compra convidado  

  `customer_name`               VARCHAR(150)      NN                Nome no momento
                                                                    da compra

  `customer_email`              VARCHAR(255)      NULL              E-mail no momento
                                                                    da compra

  `customer_phone`              VARCHAR(30)       NN                Telefone no
                                                                    momento da compra

  `status`                      VARCHAR(40)       NN                Estado
                                                                    operacional

  `payment_status`              VARCHAR(40)       NN                Estado financeiro

  `fulfilment_method`           VARCHAR(20)       NN                `DELIVERY` ou
                                                                    `PICKUP`

  `delivery_address_snapshot`   JSON/JSONB        NULL              Cópia do
                                                                    endereço, se
                                                                    entrega

  `requested_delivery_at`       TIMESTAMP         NULL              Data/hora
                                                                    pretendida

  `subtotal`                    DECIMAL(12,2)     NN                Subtotal

  `discount_total`              DECIMAL(12,2)     NN                Descontos

  `delivery_fee`                DECIMAL(12,2)     NN                Taxa de entrega

  `grand_total`                 DECIMAL(12,2)     NN                Total

  `currency_code`               CHAR(3)           NN                Moeda

  `customer_notes`              TEXT              NULL              Observações

  `created_at`                  TIMESTAMP         NN                Criação

  `updated_at`                  TIMESTAMP         NN                Atualização
  -----------------------------------------------------------------------------------

**Nota:** `delivery_address_snapshot` guarda os dados usados naquela
encomenda. Assim, uma alteração posterior ao endereço guardado na conta
não modifica a morada histórica.

#### `order_items`

Linhas da encomenda com cópia dos dados comerciais no momento da compra.

  ------------------------------------------------------------------------------------
  Campo                     Tipo sugerido     Restrições             Descrição
  ------------------------- ----------------- ---------------------- -----------------
  `id`                      UUID              PK                     Identificador

  `order_id`                UUID              FK → orders.id, NN     Encomenda

  `product_id`              UUID              FK → products.id, NULL Referência ao
                                              se produto             produto
                                              removido/anónimo       

  `variant_id`              UUID              FK →                   Referência à
                                              product_variants.id,   variante
                                              NULL                   

  `product_name_snapshot`   VARCHAR(180)      NN                     Nome no momento
                                                                     da compra

  `variant_snapshot`        JSON/JSONB        NULL                   Opções/variante
                                                                     no momento da
                                                                     compra

  `unit_price`              DECIMAL(12,2)     NN                     Preço unitário

  `quantity`                DECIMAL(10,3)     NN                     Quantidade

  `line_total`              DECIMAL(12,2)     NN                     Total da linha

  `custom_details`          JSON/JSONB        NULL                   Especificações
                                                                     personalizadas
  ------------------------------------------------------------------------------------

Os valores históricos devem manter-se mesmo que o produto ou a variante
sejam posteriormente alterados ou desativados.

------------------------------------------------------------------------

### 5.4. Pedidos personalizados e orçamentos

#### `custom_order_requests`

Pedido de produto personalizado submetido pelo cliente.

  Campo                   Tipo sugerido   Restrições                         Descrição
  ----------------------- --------------- ---------------------------------- ----------------------
  `id`                    UUID            PK                                 Identificador
  `request_number`        VARCHAR(30)     UQ, NN                             Referência pública
  `user_id`               UUID            FK → users.id, NULL se convidado   Cliente
  `product_id`            UUID            FK → products.id, NN               Produto base
  `customer_name`         VARCHAR(150)    NN                                 Nome
  `customer_phone`        VARCHAR(30)     NN                                 Contacto
  `requested_for`         TIMESTAMP       NULL                               Data pretendida
  `description`           TEXT            NN                                 Descrição do pedido
  `reference_image_url`   VARCHAR(500)    NULL                               Imagem de referência
  `status`                VARCHAR(30)     NN                                 Estado do pedido
  `created_at`            TIMESTAMP       NN                                 Criação

#### `quotes`

Orçamentos apresentados para um pedido personalizado.

  -------------------------------------------------------------------------------------
  Campo                 Tipo sugerido     Restrições                  Descrição
  --------------------- ----------------- --------------------------- -----------------
  `id`                  UUID              PK                          Identificador

  `custom_request_id`   UUID              FK →                        Pedido
                                          custom_order_requests.id,   
                                          NN                          

  `version_number`      INTEGER           NN                          Versão

  `amount`              DECIMAL(12,2)     NN                          Valor

  `currency_code`       CHAR(3)           NN                          Moeda

  `description`         TEXT              NN                          Condições e
                                                                      detalhe

  `valid_until`         TIMESTAMP         NN                          Validade

  `status`              VARCHAR(20)       NN                          `DRAFT`, `SENT`,
                                                                      `ACCEPTED`,
                                                                      `REJECTED`,
                                                                      `EXPIRED`

  `created_by`          UUID              FK → users.id, NN           Operador

  `created_at`          TIMESTAMP         NN                          Criação
  -------------------------------------------------------------------------------------

Um pedido pode ter várias versões de orçamento, mas apenas uma versão
aceite deverá originar a conversão comercial definida pelo negócio.

**Ponto a decidir:** a aceitação de um orçamento pode criar diretamente
uma encomenda ou criar primeiro uma proposta de encomenda que aguarda
confirmação/pagamento.

------------------------------------------------------------------------

### 5.5. Pagamentos e reembolsos

#### `payments`

Registo financeiro associado a uma encomenda.

  Campo                  Tipo sugerido   Restrições           Descrição
  ---------------------- --------------- -------------------- --------------------
  `id`                   UUID            PK                   Identificador
  `order_id`             UUID            FK → orders.id, NN   Encomenda
  `provider`             VARCHAR(80)     NULL                 Prestador
  `method`               VARCHAR(40)     NN                   Método
  `amount`               DECIMAL(12,2)   NN                   Valor
  `currency_code`        CHAR(3)         NN                   Moeda
  `status`               VARCHAR(30)     NN                   Estado
  `provider_reference`   VARCHAR(150)    NULL                 Referência externa
  `paid_at`              TIMESTAMP       NULL                 Confirmação
  `created_at`           TIMESTAMP       NN                   Criação

Uma encomenda poderá ter mais do que um registo de pagamento se forem
permitidas tentativas, pagamentos parciais ou combinações de métodos. A
política deverá ser definida.

#### `payment_transactions`

Tentativas e eventos recebidos do prestador de pagamento.

  ---------------------------------------------------------------------------------
  Campo                       Tipo sugerido     Restrições        Descrição
  --------------------------- ----------------- ----------------- -----------------
  `id`                        UUID              PK                Identificador

  `payment_id`                UUID              FK → payments.id, Pagamento
                                                NN                

  `external_transaction_id`   VARCHAR(150)      NULL, UQ quando   Identificador
                                                presente          externo

  `event_type`                VARCHAR(60)       NN                Tipo de evento

  `status`                    VARCHAR(30)       NN                Resultado

  `amount`                    DECIMAL(12,2)     NULL              Valor comunicado

  `currency_code`             CHAR(3)           NULL              Moeda comunicada

  `received_at`               TIMESTAMP         NN                Receção

  `processed_at`              TIMESTAMP         NULL              Processamento

  `payload_reference`         VARCHAR(255)      NULL              Referência segura
                                                                  ao evento
  ---------------------------------------------------------------------------------

Não se recomenda guardar indiscriminadamente payloads com dados
sensíveis. A integração deve validar a autenticidade das notificações do
prestador e tratar eventos repetidos de forma idempotente.

#### `refunds`

Pedidos e operações de reembolso.

  Campo                  Tipo sugerido   Restrições             Descrição
  ---------------------- --------------- ---------------------- ---------------------
  `id`                   UUID            PK                     Identificador
  `payment_id`           UUID            FK → payments.id, NN   Pagamento de origem
  `amount`               DECIMAL(12,2)   NN                     Valor a reembolsar
  `reason`               TEXT            NN                     Motivo
  `status`               VARCHAR(30)     NN                     Estado
  `requested_by`         UUID            FK → users.id, NN      Solicitante
  `approved_by`          UUID            FK → users.id, NULL    Aprovador
  `provider_reference`   VARCHAR(150)    NULL                   Referência externa
  `created_at`           TIMESTAMP       NN                     Criação
  `processed_at`         TIMESTAMP       NULL                   Processamento

A soma dos reembolsos concluídos não deve exceder o montante
efetivamente recebido, salvo ajustamento financeiro explicitamente
autorizado.

------------------------------------------------------------------------

### 5.6. Histórico operacional e stock

#### `order_status_history`

Histórico das alterações de estado da encomenda.

  Campo               Tipo sugerido   Restrições            Descrição
  ------------------- --------------- --------------------- ------------------------
  `id`                UUID            PK                    Identificador
  `order_id`          UUID            FK → orders.id, NN    Encomenda
  `previous_status`   VARCHAR(40)     NULL                  Estado anterior
  `new_status`        VARCHAR(40)     NN                    Novo estado
  `changed_by`        UUID            FK → users.id, NULL   Utilizador responsável
  `note`              TEXT            NULL                  Observação
  `created_at`        TIMESTAMP       NN                    Data/hora

#### `stock_movements`

Movimentos de entrada, saída e ajuste de stock.

  -----------------------------------------------------------------------------
  Campo              Tipo sugerido     Restrições             Descrição
  ------------------ ----------------- ---------------------- -----------------
  `id`               UUID              PK                     Identificador

  `variant_id`       UUID              FK →                   Variante
                                       product_variants.id,   
                                       NN                     

  `movement_type`    VARCHAR(30)       NN                     `IN`, `OUT`,
                                                              `ADJUSTMENT`,
                                                              `RETURN`

  `quantity`         DECIMAL(10,3)     NN                     Quantidade
                                                              movimentada

  `reference_type`   VARCHAR(40)       NULL                   Tipo de origem

  `reference_id`     UUID              NULL                   Identificador de
                                                              origem

  `reason`           TEXT              NULL                   Motivo

  `created_by`       UUID              FK → users.id, NN      Responsável

  `created_at`       TIMESTAMP         NN                     Data/hora
  -----------------------------------------------------------------------------

O saldo pode ser mantido em `product_variants.stock_quantity` para
consulta rápida, desde que cada alteração seja acompanhada de um
movimento e exista um processo de reconciliação. Se o stock não for
controlado no MVP, estas funcionalidades podem ser simplificadas.

------------------------------------------------------------------------

### 5.7. Entregas e zonas

#### `delivery_zones`

Zonas em que a entrega está disponível.

  Campo                 Tipo sugerido   Restrições   Descrição
  --------------------- --------------- ------------ ---------------
  `id`                  UUID            PK           Identificador
  `name`                VARCHAR(120)    NN           Nome da zona
  `description`         TEXT            NULL         Descrição
  `delivery_fee`        DECIMAL(12,2)   NN           Taxa base
  `is_active`           BOOLEAN         NN           Estado
  `estimated_minutes`   INTEGER         NULL         Estimativa

#### `deliveries`

Execução da entrega ou levantamento.

  ------------------------------------------------------------------------------
  Campo                 Tipo sugerido     Restrições           Descrição
  --------------------- ----------------- -------------------- -----------------
  `id`                  UUID              PK                   Identificador

  `order_id`            UUID              FK → orders.id, UQ,  Encomenda
                                          NN                   

  `delivery_zone_id`    UUID              FK →                 Zona
                                          delivery_zones.id,   
                                          NULL                 

  `delivery_agent_id`   UUID              FK → users.id, NULL  Entregador, se
                                                               aplicável

  `method`              VARCHAR(20)       NN                   `DELIVERY` ou
                                                               `PICKUP`

  `status`              VARCHAR(30)       NN                   Estado logístico

  `scheduled_at`        TIMESTAMP         NULL                 Agendamento

  `dispatched_at`       TIMESTAMP         NULL                 Saída

  `completed_at`        TIMESTAMP         NULL                 Conclusão

  `failure_reason`      TEXT              NULL                 Motivo de
                                                               insucesso

  `recipient_name`      VARCHAR(150)      NULL                 Quem recebeu

  `proof_reference`     VARCHAR(500)      NULL                 Referência de
                                                               comprovativo
  ------------------------------------------------------------------------------

A relação de uma encomenda para uma entrega está modelada como
um-para-um no MVP. Se forem permitidas entregas parciais ou múltiplas
tentativas registadas como entidades separadas, esta cardinalidade
deverá ser alterada.

------------------------------------------------------------------------

### 5.8. Notificações e auditoria

#### `notifications`

Notificações enviadas ou a enviar.

  Campo                   Tipo sugerido   Restrições          Descrição
  ----------------------- --------------- ------------------- ---------------------------
  `id`                    UUID            PK                  Identificador
  `user_id`               UUID            FK → users.id, NN   Destinatário
  `channel`               VARCHAR(20)     NN                  Canal
  `template_code`         VARCHAR(80)     NN                  Modelo de mensagem
  `subject`               VARCHAR(180)    NULL                Assunto
  `status`                VARCHAR(20)     NN                  Estado de envio
  `related_entity_type`   VARCHAR(40)     NULL                Entidade relacionada
  `related_entity_id`     UUID            NULL                Identificador relacionado
  `sent_at`               TIMESTAMP       NULL                Envio
  `created_at`            TIMESTAMP       NN                  Criação

#### `audit_logs`

Registo de ações críticas.

  Campo           Tipo sugerido   Restrições            Descrição
  --------------- --------------- --------------------- ------------------------------
  `id`            UUID            PK                    Identificador
  `user_id`       UUID            FK → users.id, NULL   Autor
  `action`        VARCHAR(100)    NN                    Ação
  `entity_type`   VARCHAR(80)     NN                    Tipo de entidade
  `entity_id`     UUID            NULL                  Registo afetado
  `before_data`   JSON/JSONB      NULL                  Dados anteriores, filtrados
  `after_data`    JSON/JSONB      NULL                  Dados posteriores, filtrados
  `ip_address`    VARCHAR(45)     NULL                  IP, se necessário
  `created_at`    TIMESTAMP       NN                    Data/hora

Os registos de auditoria devem evitar guardar palavras-passe, tokens,
dados completos de cartões ou outros segredos.

------------------------------------------------------------------------

## 6. Diagrama Entidade-Relacionamento

O diagrama seguinte representa o núcleo do modelo proposto para o MVP.
Algumas entidades opcionais, como ingredientes, avaliações, promoções e
vendedores externos, foram deixadas fora para manter o diagrama legível.

``` mermaid
erDiagram
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigned
    USERS ||--o{ CUSTOMER_ADDRESSES : saves
    CATEGORIES ||--o{ PRODUCTS : groups
    CATEGORIES o|--o{ CATEGORIES : parent_of
    PRODUCTS ||--o{ PRODUCT_IMAGES : has
    PRODUCTS ||--o{ PRODUCT_VARIANTS : offers
    USERS o|--o{ CARTS : owns
    CARTS ||--o{ CART_ITEMS : contains
    PRODUCTS ||--o{ CART_ITEMS : selected
    PRODUCT_VARIANTS o|--o{ CART_ITEMS : variant
    USERS o|--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS o|--o{ ORDER_ITEMS : referenced
    PRODUCT_VARIANTS o|--o{ ORDER_ITEMS : referenced
    ORDERS ||--o{ PAYMENTS : has
    PAYMENTS ||--o{ PAYMENT_TRANSACTIONS : records
    PAYMENTS ||--o{ REFUNDS : may_have
    ORDERS ||--o{ ORDER_STATUS_HISTORY : tracks
    PRODUCT_VARIANTS ||--o{ STOCK_MOVEMENTS : moves
    ORDERS ||--o| DELIVERIES : fulfilled_by
    DELIVERY_ZONES o|--o{ DELIVERIES : serves
    USERS o|--o{ DELIVERIES : assigned
    USERS ||--o{ NOTIFICATIONS : receives
    USERS o|--o{ AUDIT_LOGS : performs
    USERS o|--o{ CUSTOM_ORDER_REQUESTS : submits
    PRODUCTS ||--o{ CUSTOM_ORDER_REQUESTS : requested_as
    CUSTOM_ORDER_REQUESTS ||--o{ QUOTES : receives

    USERS {
        uuid id PK
        string full_name
        string email
        string phone
        string password_hash
        boolean is_active
    }
    ROLES {
        int id PK
        string code
        string name
    }
    USER_ROLES {
        uuid user_id PK, FK
        int role_id PK, FK
        datetime assigned_at
    }
    CUSTOMER_ADDRESSES {
        uuid id PK
        uuid user_id FK
        string district_or_neighborhood
        string street_address
        boolean is_default
    }
    CATEGORIES {
        uuid id PK
        uuid parent_id FK
        string name
        string slug
    }
    PRODUCTS {
        uuid id PK
        uuid category_id FK
        string name
        string product_type
        string pricing_type
        decimal base_price
        string currency_code
        string availability_status
    }
    PRODUCT_IMAGES {
        uuid id PK
        uuid product_id FK
        string image_url
        boolean is_primary
    }
    PRODUCT_VARIANTS {
        uuid id PK
        uuid product_id FK
        string sku
        string name
        decimal price
        decimal stock_quantity
    }
    CARTS {
        uuid id PK
        uuid user_id FK
        string status
        string currency_code
    }
    CART_ITEMS {
        uuid id PK
        uuid cart_id FK
        uuid product_id FK
        uuid variant_id FK
        decimal quantity
    }
    ORDERS {
        uuid id PK
        string order_number
        uuid user_id FK
        string status
        string payment_status
        string fulfilment_method
        decimal grand_total
        string currency_code
    }
    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        uuid variant_id FK
        string product_name_snapshot
        decimal unit_price
        decimal quantity
        decimal line_total
    }
    PAYMENTS {
        uuid id PK
        uuid order_id FK
        string method
        decimal amount
        string status
    }
    PAYMENT_TRANSACTIONS {
        uuid id PK
        uuid payment_id FK
        string event_type
        string status
    }
    REFUNDS {
        uuid id PK
        uuid payment_id FK
        decimal amount
        string status
    }
    ORDER_STATUS_HISTORY {
        uuid id PK
        uuid order_id FK
        string previous_status
        string new_status
        datetime created_at
    }
    STOCK_MOVEMENTS {
        uuid id PK
        uuid variant_id FK
        string movement_type
        decimal quantity
    }
    DELIVERY_ZONES {
        uuid id PK
        string name
        decimal delivery_fee
        boolean is_active
    }
    DELIVERIES {
        uuid id PK
        uuid order_id FK
        uuid delivery_zone_id FK
        uuid delivery_agent_id FK
        string method
        string status
    }
    CUSTOM_ORDER_REQUESTS {
        uuid id PK
        uuid user_id FK
        uuid product_id FK
        string request_number
        string status
    }
    QUOTES {
        uuid id PK
        uuid custom_request_id FK
        int version_number
        decimal amount
        string status
    }
    NOTIFICATIONS {
        uuid id PK
        uuid user_id FK
        string channel
        string status
    }
    AUDIT_LOGS {
        uuid id PK
        uuid user_id FK
        string action
        string entity_type
        uuid entity_id
    }
```

**Nota sobre Mermaid:** a sintaxe e a apresentação do diagrama podem
variar conforme o renderizador. O diagrama é uma representação lógica;
não substitui as restrições, índices e validações descritos neste
documento.

------------------------------------------------------------------------

## 7. Relações e cardinalidades principais

  -----------------------------------------------------------------------
  Relação                 Cardinalidade           Interpretação
  ----------------------- ----------------------- -----------------------
  Utilizador --- Papéis   N:N                     Um utilizador pode ter
                                                  vários papéis; um papel
                                                  pode pertencer a vários
                                                  utilizadores

  Utilizador ---          1:N                     Um cliente pode guardar
  Endereços                                       vários endereços

  Categoria --- Produtos  1:N                     Uma categoria pode
                                                  agrupar vários produtos

  Categoria ---           1:N                     Uma categoria pode ter
  Subcategorias                                   subcategorias

  Produto --- Variantes   1:N                     Um produto pode ter
                                                  várias variantes

  Produto --- Imagens     1:N                     Um produto pode ter
                                                  várias imagens

  Carrinho --- Itens      1:N                     Um carrinho contém
                                                  vários itens

  Encomenda --- Itens     1:N                     Uma encomenda contém um
                                                  ou mais itens

  Encomenda ---           1:N                     Uma encomenda pode ter
  Pagamentos                                      várias tentativas ou
                                                  pagamentos, conforme a
                                                  política

  Pagamento ---           1:N                     Um pagamento pode ter
  Transações                                      vários
                                                  eventos/transações

  Pagamento ---           1:N                     Um pagamento pode
  Reembolsos                                      originar reembolsos
                                                  parciais ou totais

  Encomenda --- Histórico 1:N                     Uma encomenda tem
                                                  vários registos de
                                                  estado

  Encomenda --- Entrega   1:0..1                  No modelo inicial, uma
                                                  encomenda tem no máximo
                                                  uma operação logística

  Pedido personalizado    1:N                     Um pedido pode receber
  --- Orçamentos                                  várias versões de
                                                  orçamento
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 8. Restrições e regras de integridade

As seguintes regras devem ser implementadas na base de dados sempre que
possível e complementadas pela lógica do servidor.

### 8.1. Restrições de valores

-   Preços, taxas, totais e montantes de pagamento não podem ser
    negativos.
-   Quantidades devem ser superiores a zero.
-   `valid_until` de um orçamento deve ser posterior à data de criação.
-   A moeda deve usar um código consistente, por exemplo ISO 4217,
    depois de definida.
-   Campos de estado devem aceitar apenas valores controlados.

### 8.2. Unicidade

-   `users.email`, quando preenchido, deve ser único segundo a política
    definida.
-   `users.phone`, quando preenchido, deve ser único segundo a política
    definida.
-   `products.slug` deve ser único.
-   `orders.order_number` deve ser único.
-   `custom_order_requests.request_number` deve ser único.
-   `product_variants.sku`, quando preenchido, deve ser único.
-   A combinação `user_roles(user_id, role_id)` deve ser única.

### 8.3. Integridade referencial

-   Um item de encomenda deve pertencer a uma encomenda existente.
-   Uma variante selecionada deve pertencer ao produto correspondente.
-   Um movimento de stock deve referir uma variante existente.
-   Um pagamento deve referir uma encomenda existente.
-   Uma transação deve referir um pagamento existente.
-   A eliminação de produtos já usados em encomendas não deve apagar o
    histórico comercial.

### 8.4. Eliminação lógica

Recomenda-se desativar ou arquivar produtos, categorias e contas sempre
que existam referências históricas. A eliminação física deve ser
reservada a registos sem dependências e permitida pela política de
retenção.

### 8.5. Consistência monetária

-   Todos os valores de uma encomenda devem usar a mesma moeda.
-   `grand_total` deve corresponder ao subtotal, descontos, taxa de
    entrega e outros encargos aprovados.
-   O servidor deve recalcular os totais; não deve confiar nos valores
    enviados pelo navegador.
-   Os valores de cada item devem ser guardados como snapshot no momento
    da confirmação.

### 8.6. Consistência de estados

-   Alterações de estado devem ser validadas no servidor.
-   Cada alteração operacional deve gerar um registo em
    `order_status_history`.
-   Uma transição inválida deve ser rejeitada.
-   O estado do pagamento não deve ser usado como substituto do estado
    operacional da encomenda.

------------------------------------------------------------------------

## 9. Índices recomendados

Índices iniciais a considerar:

  -------------------------------------------------------------------------------------
  Tabela                   Índice                               Finalidade
  ------------------------ ------------------------------------ -----------------------
  `users`                  `email` único, quando preenchido     Pesquisa e autenticação

  `users`                  `phone` único, quando preenchido     Pesquisa e autenticação

  `products`               `slug` único                         Página do produto

  `products`               `(category_id, is_active)`           Listagem por categoria

  `products`               `(is_active, availability_status)`   Catálogo disponível

  `product_variants`       `product_id`                         Variantes de um produto

  `orders`                 `order_number` único                 Consulta por referência

  `orders`                 `(user_id, created_at)`              Histórico do cliente

  `orders`                 `(status, created_at)`               Painel operacional

  `payments`               `(order_id, status)`                 Consulta financeira

  `payment_transactions`   `external_transaction_id` único,     Idempotência e
                           quando presente                      reconciliação

  `order_status_history`   `(order_id, created_at)`             Histórico

  `stock_movements`        `(variant_id, created_at)`           Auditoria de stock

  `notifications`          `(user_id, status, created_at)`      Caixa de notificações
  -------------------------------------------------------------------------------------

Os índices definitivos devem ser escolhidos com base nas consultas reais
e no volume esperado. Índices adicionais aumentam o custo de escrita e
armazenamento.

------------------------------------------------------------------------

## 10. Decisões de arquitetura de dados

### 10.1. Identificadores

Recomenda-se UUID para identificadores internos, reduzindo dependência
de sequências previsíveis e facilitando futuras integrações. Uma
referência curta e legível (`order_number`) deve ser gerada
separadamente para comunicação com o cliente.

### 10.2. Tipos monetários

Usar `DECIMAL`/`NUMERIC`, nunca `FLOAT` ou `REAL` para valores
monetários. A precisão e escala devem ser confirmadas com a moeda e os
prestadores de pagamento.

### 10.3. Campos JSON

JSON/JSONB é adequado para atributos variáveis de variantes, opções
personalizadas e snapshots. Não deve substituir tabelas relacionais para
dados que precisem de integridade referencial, filtros frequentes ou
relatórios complexos.

### 10.4. Datas e fusos horários

Guardar timestamps de forma consistente, preferencialmente em UTC, e
apresentar datas/horas no fuso local da operação. A aplicação deve
distinguir data pretendida pelo cliente, data confirmada e data efetiva
de execução.

### 10.5. Ficheiros e imagens

As imagens devem ser guardadas num serviço de armazenamento de
ficheiros/objetos. A base de dados guarda apenas a referência, metadados
e permissões de acesso. Não se recomenda guardar ficheiros binários
diretamente nas tabelas principais.

### 10.6. Histórico e snapshots

Dados que expliquem uma transação concluída --- nome, variante, preço,
quantidade, endereço e moeda --- devem ser preservados como snapshots,
mesmo quando os registos de catálogo ou perfil mudem.

------------------------------------------------------------------------

## 11. Entidades que podem ficar fora do MVP

As seguintes funcionalidades podem ser adicionadas posteriormente, sem
bloquear a primeira versão:

-   `reviews` e `review_reports`: avaliações e moderação;
-   `coupons`, `promotions` e `promotion_products`: campanhas e
    descontos;
-   `vendors` e `vendor_users`: marketplace;
-   `vendor_commissions` e `vendor_payouts`: comissões e liquidações;
-   `delivery_attempts`: várias tentativas de entrega;
-   `ingredients` e `product_ingredients`: catálogo estruturado de
    ingredientes;
-   `allergens` e `product_allergens`: alergénios normalizados;
-   `business_hours` e `production_capacity`: horários e capacidade;
-   `wishlists`: lista de favoritos.

Não se recomenda criar estas tabelas antecipadamente sem requisitos
validados, exceto quando uma decisão do negócio as torne necessárias
desde o início.

------------------------------------------------------------------------

## 12. Mapeamento para os casos de uso

  -----------------------------------------------------------------------
  Caso de uso / atividade             Entidades principais
  ----------------------------------- -----------------------------------
  Criar conta e autenticar            `users`, `roles`, `user_roles`

  Gerir endereços                     `customer_addresses`

  Consultar catálogo                  `categories`, `products`,
                                      `product_images`,
                                      `product_variants`

  Adicionar ao carrinho               `carts`, `cart_items`

  Finalizar compra                    `orders`, `order_items`,
                                      `payments`, `deliveries`

  Consultar encomendas                `orders`, `order_items`,
                                      `order_status_history`

  Processar pagamento                 `payments`, `payment_transactions`

  Gerir reembolso                     `refunds`, `payments`, `audit_logs`

  Gerir produtos                      `products`, `categories`,
                                      `product_images`,
                                      `product_variants`

  Gerir stock                         `product_variants`,
                                      `stock_movements`

  Receber pedido personalizado        `custom_order_requests`, `quotes`

  Gerir entrega                       `deliveries`, `delivery_zones`

  Enviar notificações                 `notifications`

  Auditar operações                   `audit_logs`
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 13. Decisões pendentes que alteram o modelo

  -------------------------------------------------------------------------
  ID                      Decisão                 Efeito no modelo
  ----------------------- ----------------------- -------------------------
  MD-001                  Loja própria ou         Marketplace exige
                          marketplace             vendedores, permissões,
                                                  comissões e liquidações

  MD-002                  Compra como convidado   Afeta obrigatoriedade de
                                                  `user_id` em carrinhos e
                                                  encomendas

  MD-003                  Stock físico ou         Define se
                          produção por encomenda  `stock_movements` e
                                                  quantidades são
                                                  essenciais no MVP

  MD-004                  Produtos vendidos por   Define tipo e validação
                          peso/medida             de `quantity`

  MD-005                  Personalização por      Define se
                          orçamento               `custom_order_requests` e
                                                  `quotes` são obrigatórias

  MD-006                  Pagamento parcial ou    Afeta cardinalidade e
                          múltiplos métodos       regras de `payments`

  MD-007                  Entregas parciais ou    Pode alterar a relação
                          várias tentativas       entre `orders` e
                                                  `deliveries`

  MD-008                  Vários locais de        Pode exigir entidade
                          produção/levantamento   `locations`

  MD-009                  Moeda e prestadores de  Afeta precisão,
                          pagamento               integração e
                                                  reconciliação

  MD-010                  Requisitos de           Pode justificar tabelas
                          informação alimentar    normalizadas para
                                                  ingredientes e alergénios
  -------------------------------------------------------------------------

------------------------------------------------------------------------

## 14. Critérios de validação do MER

Antes de aprovar este modelo, confirmar:

-   [ ] Todas as entidades necessárias aos casos de uso do MVP estão
    representadas.
-   [ ] Cada tabela tem uma chave primária definida.
-   [ ] As relações possuem cardinalidades coerentes.
-   [ ] As chaves estrangeiras preservam a integridade dos dados.
-   [ ] Os itens de encomenda conservam snapshots comerciais.
-   [ ] O endereço usado numa encomenda não muda quando o cliente edita
    o seu perfil.
-   [ ] Estado da encomenda e estado do pagamento são independentes.
-   [ ] A modelação suporta os métodos de pagamento escolhidos.
-   [ ] A modelação suporta o processo real de entrega ou levantamento.
-   [ ] As regras de stock ou produção estão refletidas.
-   [ ] O fluxo de produtos personalizados está definido.
-   [ ] Os dados alimentares necessários podem ser apresentados e
    mantidos.
-   [ ] Os dados pessoais recolhidos são proporcionais à finalidade.
-   [ ] Os índices e restrições foram revistos para as consultas
    previstas.

------------------------------------------------------------------------

## 15. Próxima fase

Após validar o MER e decidir os pontos pendentes, a próxima etapa
recomendada é:

**FASE 6 --- Arquitetura do Sistema e Especificação Técnica**

A Fase 6 deverá definir: - Arquitetura geral e componentes; - Frontend,
backend e API; - Autenticação e autorização; - Integração com pagamentos
e notificações; - Armazenamento de imagens; - Segurança, logs e
backups; - Ambientes de desenvolvimento, testes e produção; - Estrutura
inicial do projeto e estratégia de implementação.

O modelo de dados definitivo deverá ser aprovado antes de criar as
migrações da base de dados.
