# Documento 06 --- Arquitetura do Sistema e Especificação Técnica

**Projeto:** Plataforma de comércio eletrónico de bolos, gelados gourmet
e outros alimentos\
**Fase:** 6 --- Arquitetura do sistema e especificação técnica\
**Versão:** 1.0\
**Estado:** Proposta técnica para validação\
**Data:** 17 de novembro de 2026

------------------------------------------------------------------------

## 1. Objetivo

Este documento define a arquitetura técnica proposta para a plataforma,
identificando os componentes, tecnologias, responsabilidades,
integrações, requisitos de segurança, ambientes e estratégia de
implementação.

A arquitetura deve suportar o MVP sem complexidade desnecessária, mas
permitir evolução futura para novas funcionalidades, maior volume de
utilização e, caso seja aprovado, um modelo marketplace.

Este documento não inicia ainda a implementação. O seu objetivo é
estabelecer uma base técnica aprovada antes da criação do repositório,
das migrações e dos módulos da aplicação.

## 2. Decisões e pressupostos

A proposta parte dos seguintes pressupostos, ainda sujeitos a validação:

1.  A primeira versão será uma aplicação Web responsiva.
2.  O modelo inicial será uma loja própria, sem vendedores externos.
3.  A aplicação terá áreas distintas para clientes e
    administração/operação.
4.  O backend disponibilizará uma API para comunicação com o frontend.
5.  A base de dados principal será relacional.
6.  Os pagamentos serão integrados apenas com prestadores efetivamente
    escolhidos e disponíveis.
7.  As entregas poderão ser geridas internamente ou por parceiro,
    conforme decisão comercial.
8.  A aplicação deverá poder servir de base a uma futura aplicação
    mobile.
9.  A implementação será organizada por módulos e funcionalidades, com
    testes desde o início.

**Decisões pendentes:** fornecedor de alojamento, domínio, prestador de
pagamentos, canais de notificação, política de autenticação, modelo
definitivo de entrega e eventual evolução para marketplace.

------------------------------------------------------------------------

## 3. Arquitetura recomendada

### 3.1. Abordagem geral

Recomenda-se uma arquitetura de **monólito modular**, com frontend e
backend organizados em camadas e módulos de negócio bem delimitados.

Esta abordagem é adequada ao MVP porque: - Reduz o custo e a
complexidade operacional; - Facilita o desenvolvimento e a depuração; -
Permite transações consistentes entre encomendas, pagamentos e stock; -
Evita introduzir microserviços antes de existir necessidade real; -
Permite separar serviços no futuro se o volume e as necessidades
justificarem.

O monólito modular não significa código desorganizado. Cada módulo deve
ter responsabilidades claras e comunicar através de interfaces internas
definidas.

### 3.2. Diagrama de arquitetura lógica

``` mermaid
flowchart TB
    C[Cliente / Navegador] --> FE[Frontend Web]
    A[Operador / Administrador] --> FE
    FE --> API[Backend / API]
    API --> AUTH[Autenticação e autorização]
    API --> CAT[Catálogo e produtos]
    API --> CART[Carrinho e checkout]
    API --> ORD[Encomendas]
    API --> PAY[Pagamentos]
    API --> INV[Stock e produção]
    API --> DEL[Entregas]
    API --> NOT[Notificações]
    AUTH --> DB[(PostgreSQL)]
    CAT --> DB
    CART --> DB
    ORD --> DB
    PAY --> DB
    INV --> DB
    DEL --> DB
    NOT --> DB
    API --> OBJ[Armazenamento de imagens]
    PAY --> PSP[Prestador de pagamento]
    NOT --> MSG[Prestador de e-mail / SMS / WhatsApp]
    DEL --> EXT[Parceiro logístico, se aplicável]
```

O diagrama é conceptual. Na implementação, os módulos podem residir no
mesmo processo backend e partilhar a mesma base de dados, respeitando
fronteiras lógicas.

------------------------------------------------------------------------

## 4. Tecnologias propostas

A seguinte stack é uma recomendação inicial, não uma decisão
irreversível.

  -----------------------------------------------------------------------
  Camada                  Tecnologia proposta     Responsabilidade
  ----------------------- ----------------------- -----------------------
  Frontend Web            Next.js com React       Interface, navegação e
                                                  páginas

  Linguagem               TypeScript              Tipagem e consistência
                                                  do código

  Estilos                 Tailwind CSS            Interface responsiva e
                                                  sistema visual

  Backend                 Node.js com API         Regras de negócio e
                          organizada por módulos  operações

  Framework backend       NestJS ou API do        Endpoints, validação e
                          próprio Next.js         serviços

  Base de dados           PostgreSQL              Dados transacionais

  ORM                     Prisma                  Modelação, consultas e
                                                  migrações

  Autenticação            Sessões seguras ou      Identidade e controlo
                          fornecedor              de acesso
                          especializado           

  Armazenamento           Serviço compatível com  Imagens e ficheiros
                          armazenamento de        
                          objetos                 

  Testes                  Vitest/Jest e           Testes unitários,
                          Playwright              integração e interface

  Controlo de versões     Git                     Histórico e colaboração

  Integração contínua     Pipeline CI/CD do       Verificações e
                          fornecedor escolhido    publicação
  -----------------------------------------------------------------------

### 4.1. Decisão entre backend Next.js e NestJS

Duas opções são viáveis:

**Opção A --- Next.js com API integrada** - Menos componentes para
gerir; - Adequada a um MVP de dimensão moderada; - Mais simples para uma
equipa pequena; - Exige disciplina para manter separação entre interface
e regras de negócio.

**Opção B --- Next.js no frontend e NestJS no backend** - Separação mais
explícita entre frontend e backend; - Organização modular forte; - API
mais facilmente reutilizável por uma futura aplicação mobile; - Mais
configuração e operação inicial.

**Recomendação:** para uma plataforma que poderá evoluir para aplicações
mobile e integrações, considerar Next.js no frontend e NestJS no
backend. Se a equipa e o orçamento forem muito reduzidos, a opção A é
uma alternativa válida, desde que a lógica de negócio seja organizada em
módulos independentes.

A decisão deve considerar experiência da equipa, orçamento, alojamento e
necessidade de API pública para clientes mobile.

------------------------------------------------------------------------

## 5. Componentes e responsabilidades

### 5.1. Frontend Web

Responsável por: - Página inicial e apresentação da loja; - Navegação
por categorias; - Pesquisa e filtros; - Página de produto e seleção de
variantes; - Personalização e pedido de orçamento; - Carrinho e
checkout; - Conta e histórico de encomendas; - Área administrativa e
operacional; - Mensagens de validação e estados de carregamento.

O frontend não deve decidir preços finais, permissões, disponibilidade
real ou confirmação de pagamento. Essas decisões pertencem ao backend.

### 5.2. Backend / API

Responsável por: - Receber e validar pedidos; - Aplicar regras de
negócio; - Autenticar e autorizar utilizadores; - Calcular preços e
totais; - Criar e atualizar encomendas; - Integrar pagamentos; -
Controlar disponibilidade e stock; - Gerir entregas e notificações; -
Registar auditoria; - Expor dados necessários ao frontend.

### 5.3. Base de dados

O PostgreSQL será a fonte principal de verdade para os dados
transacionais: - Utilizadores e permissões; - Produtos, categorias e
variantes; - Carrinhos e encomendas; - Pagamentos e respetivos
eventos; - Stock e movimentos; - Entregas; - Pedidos personalizados e
orçamentos; - Histórico e auditoria.

### 5.4. Armazenamento de ficheiros

As imagens dos produtos e imagens de referência dos pedidos
personalizados devem ser guardadas num serviço de armazenamento de
objetos, não diretamente nas tabelas principais.

A base de dados guarda: - Identificador do ficheiro; - URL ou chave de
armazenamento; - Tipo e tamanho; - Entidade a que pertence; - Data de
carregamento.

O backend deve validar tipo, dimensão e tamanho dos ficheiros e
controlar quem pode carregar, consultar ou remover imagens.

------------------------------------------------------------------------

## 6. Organização modular do backend

Estrutura lógica recomendada:

  Módulo            Responsabilidades
  ----------------- --------------------------------------------------------
  `auth`            Registo, autenticação, sessões e recuperação de acesso
  `users`           Perfis e dados de utilizador
  `roles`           Papéis e permissões
  `catalog`         Categorias, produtos, imagens e variantes
  `cart`            Carrinhos e respetivos itens
  `checkout`        Validação e confirmação da compra
  `orders`          Encomendas, itens e histórico
  `payments`        Pagamentos, eventos e reembolsos
  `inventory`       Stock e movimentos
  `custom-orders`   Pedidos personalizados e orçamentos
  `deliveries`      Zonas, modalidades e entregas
  `notifications`   Mensagens e notificações
  `admin`           Operações administrativas
  `audit`           Registo de ações críticas

Cada módulo deverá conter, conforme a complexidade: - Controladores ou
handlers HTTP; - Serviços com regras de negócio; - Repositórios ou
camada de acesso a dados; - DTOs e validações; - Tipos e constantes; -
Testes.

Os controladores devem ser finos: recebem o pedido, validam a entrada e
delegam a execução aos serviços.

------------------------------------------------------------------------

## 7. Organização do frontend

Áreas principais:

### 7.1. Área pública

-   Página inicial;
-   Catálogo;
-   Categorias;
-   Detalhe do produto;
-   Informação sobre a loja;
-   Contactos e apoio;
-   Políticas de compra, entrega e privacidade.

### 7.2. Área do cliente

-   Registo e autenticação;
-   Perfil;
-   Endereços;
-   Carrinho;
-   Checkout;
-   Pedidos de orçamento;
-   Histórico e detalhe das encomendas.

### 7.3. Área administrativa

-   Painel de resumo;
-   Gestão de produtos;
-   Gestão de categorias;
-   Gestão de variantes;
-   Gestão de encomendas;
-   Gestão de pedidos personalizados;
-   Gestão de pagamentos e reembolsos, conforme permissões;
-   Gestão de zonas e entregas;
-   Gestão de utilizadores e permissões;
-   Histórico de operações.

A interface administrativa deve ser protegida no servidor. Ocultar um
botão no frontend não constitui controlo de autorização suficiente.

------------------------------------------------------------------------

## 8. API e comunicação

### 8.1. Estilo de API

Recomenda-se uma API HTTP REST com JSON para o MVP. A API deverá ter
versão, por exemplo `/api/v1`, para permitir evolução sem quebrar
clientes existentes.

### 8.2. Exemplos de recursos

  -----------------------------------------------------------------------
  Recurso                             Operações previstas
  ----------------------------------- -----------------------------------
  `/api/v1/auth`                      Registo, login, logout, recuperação

  `/api/v1/products`                  Listagem e detalhe

  `/api/v1/categories`                Listagem de categorias

  `/api/v1/cart`                      Consultar e atualizar carrinho

  `/api/v1/checkout`                  Validar e confirmar compra

  `/api/v1/orders`                    Criar e consultar encomendas

  `/api/v1/custom-requests`           Criar e acompanhar pedidos
                                      personalizados

  `/api/v1/payments`                  Iniciar e consultar pagamentos

  `/api/v1/deliveries`                Consultar informação logística

  `/api/v1/admin/products`            Operações administrativas de
                                      catálogo

  `/api/v1/admin/orders`              Operações administrativas de
                                      encomendas
  -----------------------------------------------------------------------

A lista é indicativa. Os endpoints definitivos serão especificados
durante o desenho técnico detalhado.

### 8.3. Regras de comunicação

-   Usar HTTPS em todos os ambientes acessíveis externamente.
-   Validar todos os dados recebidos no servidor.
-   Aplicar autenticação e autorização por endpoint.
-   Não devolver dados internos desnecessários.
-   Usar códigos HTTP coerentes.
-   Padronizar mensagens de erro sem expor detalhes internos.
-   Implementar paginação nas listagens.
-   Aplicar limites de pedidos em operações sensíveis.
-   Registar identificadores de correlação para facilitar diagnóstico.

### 8.4. Idempotência

Operações como confirmação de checkout e processamento de eventos de
pagamento devem suportar idempotência. Repetir a mesma chamada não pode
criar encomendas, cobranças ou reembolsos duplicados.

------------------------------------------------------------------------

## 9. Fluxos técnicos críticos

### 9.1. Fluxo de compra

1.  O cliente consulta o catálogo.
2.  O frontend solicita ao backend os dados do produto.
3.  O cliente adiciona o produto ao carrinho.
4.  O backend valida produto, variante e quantidade.
5.  No checkout, o backend volta a validar preço, disponibilidade e
    modalidade de entrega.
6.  O backend calcula o total.
7.  O cliente confirma a encomenda.
8.  O backend cria a encomenda e os respetivos itens numa transação de
    base de dados.
9.  O pagamento é iniciado, quando aplicável.
10. A confirmação do prestador é validada no backend.
11. O estado financeiro é atualizado e a encomenda segue o fluxo
    operacional aprovado.
12. O cliente recebe uma notificação.

O passo exato em que a encomenda fica confirmada e o stock é reservado
ou reduzido depende das regras de negócio aprovadas.

### 9.2. Fluxo de pagamento eletrónico

1.  O backend cria um registo de pagamento pendente.
2.  O backend comunica com o prestador através de uma integração segura.
3.  O cliente conclui o processo no canal do prestador.
4.  O prestador envia uma confirmação ou o backend consulta o estado.
5.  O backend valida autenticidade, referência, valor e moeda.
6.  O evento é registado e processado de forma idempotente.
7.  O pagamento é atualizado.
8.  A encomenda é atualizada segundo as regras aprovadas.

O frontend nunca deve poder marcar diretamente um pagamento como
concluído.

### 9.3. Fluxo de pedido personalizado

1.  O cliente escolhe um produto personalizável.
2.  Preenche as características e a data pretendida.
3.  O backend cria um pedido com estado inicial.
4.  O operador avalia capacidade, materiais e prazo.
5.  O operador prepara um orçamento.
6.  O cliente recebe a proposta.
7.  O cliente aceita ou rejeita dentro da validade.
8.  Se aceitar, o sistema cria ou permite confirmar a encomenda segundo
    o processo aprovado.

### 9.4. Fluxo de atualização de encomenda

1.  Um utilizador autorizado solicita a alteração.
2.  O backend verifica o papel e a permissão.
3.  O serviço valida se a transição é permitida.
4.  O estado é atualizado.
5.  O histórico é gravado na mesma transação.
6.  É agendada a notificação correspondente.

------------------------------------------------------------------------

## 10. Autenticação e autorização

### 10.1. Autenticação

A autenticação deverá usar um mecanismo seguro de sessão ou tokens,
escolhido em função da arquitetura.

Para uma aplicação Web tradicional, recomenda-se avaliar sessões seguras
em cookies `HttpOnly`, `Secure` e `SameSite`, com proteção contra CSRF
quando aplicável.

Se for adotada autenticação por tokens: - Tokens de curta duração; -
Estratégia segura de renovação; - Revogação de sessões; - Armazenamento
seguro no cliente; - Proteção contra roubo e reutilização.

### 10.2. Autorização

Recomenda-se controlo baseado em papéis e permissões (RBAC).

Papéis iniciais: - `CUSTOMER`; - `OPERATOR`; - `ADMIN`; -
`DELIVERY_AGENT`, se necessário.

Exemplos: - Cliente: consultar e gerir os próprios dados e encomendas. -
Operador: gerir catálogo e encomendas conforme permissões atribuídas. -
Administrador: gerir configurações, utilizadores e permissões. -
Entregador: consultar apenas entregas que lhe foram atribuídas e
atualizar os estados permitidos.

A autorização deve ser verificada em todas as operações no backend,
incluindo a propriedade dos registos consultados.

------------------------------------------------------------------------

## 11. Segurança

A segurança deve ser considerada desde o início.

### 11.1. Medidas mínimas

-   HTTPS obrigatório em produção;
-   Hash seguro de palavras-passe com algoritmo apropriado;
-   Proteção contra SQL injection através de consultas
    parametrizadas/ORM;
-   Validação e normalização de entradas;
-   Proteção contra XSS e CSRF, conforme o mecanismo de autenticação;
-   Limitação de tentativas de login e operações sensíveis;
-   Gestão segura de segredos e variáveis de ambiente;
-   Política de permissões com princípio do menor privilégio;
-   Registos de auditoria para operações críticas;
-   Backups e testes de recuperação;
-   Atualização regular das dependências;
-   Verificação de vulnerabilidades no pipeline.

### 11.2. Dados de pagamento

-   Não armazenar dados completos de cartão ou credenciais de pagamento
    na aplicação.
-   Utilizar páginas, SDKs ou mecanismos oficiais do prestador
    escolhido.
-   Validar assinaturas ou mecanismos de autenticação dos webhooks.
-   Não confiar em mensagens de sucesso enviadas apenas pelo navegador.
-   Proteger referências e dados de transação.

### 11.3. Dados pessoais

-   Recolher apenas os dados necessários.
-   Limitar acesso por função.
-   Definir prazos de conservação.
-   Proteger exports e ficheiros descarregáveis.
-   Definir procedimentos para pedidos dos titulares dos dados.
-   Validar as obrigações legais aplicáveis ao mercado onde a plataforma
    operar.

### 11.4. Segurança de uploads

-   Permitir apenas formatos necessários;
-   Validar MIME type e conteúdo;
-   Definir limites de tamanho;
-   Gerar nomes de ficheiro não previsíveis;
-   Não executar ficheiros carregados;
-   Controlar acesso a imagens privadas de pedidos personalizados.

------------------------------------------------------------------------

## 12. Integrações externas

### 12.1. Pagamentos

A integração dependerá dos métodos escolhidos e dos prestadores
disponíveis no mercado de operação.

Antes de selecionar um prestador, avaliar: - Métodos suportados; -
Disponibilidade para empresas e comerciantes; - Custos e comissões; -
Processo de integração e homologação; - Webhooks e confirmação de
pagamentos; - Reembolsos; - Documentação e suporte; - Requisitos legais
e contratuais.

A arquitetura deverá encapsular cada prestador por trás de uma interface
interna, para reduzir dependência de um único fornecedor.

### 12.2. E-mail, SMS e WhatsApp

A camada de notificações deverá permitir vários canais sem acoplar as
regras de negócio a um fornecedor específico.

A escolha deve considerar: - Disponibilidade no país; - Custos por
mensagem; - Entrega e relatórios; - Consentimento e regras de
comunicação; - Templates e suporte a português.

### 12.3. Mapas e localização

A integração com mapas pode ser considerada para facilitar endereços e
entregas. Não é obrigatória no MVP se a operação conseguir validar
endereços através de bairro, rua e referências.

### 12.4. Parceiros logísticos

Se houver integração com parceiro externo, a comunicação deverá ser
isolada num módulo adaptador. A plataforma deve conservar o seu próprio
estado operacional e não depender exclusivamente do estado recebido do
parceiro.

------------------------------------------------------------------------

## 13. Ambientes e publicação

Recomenda-se separar, no mínimo, três ambientes:

  -----------------------------------------------------------------------
  Ambiente                Finalidade              Dados
  ----------------------- ----------------------- -----------------------
  Desenvolvimento         Trabalho local da       Dados fictícios
                          equipa                  

  Testes/Staging          Validação antes da      Dados fictícios ou
                          publicação              anonimizados

  Produção                Utilização real         Dados reais protegidos
  -----------------------------------------------------------------------

### 13.1. Regras por ambiente

-   Credenciais e segredos separados;
-   Bases de dados distintas;
-   Integrações de teste separadas das integrações reais;
-   Migrações aplicadas de forma controlada;
-   Acesso à produção restrito;
-   Backups automáticos e monitorizados;
-   Logs e alertas de erro.

### 13.2. Pipeline de publicação

O pipeline deverá executar, pelo menos: 1. Instalação reprodutível de
dependências; 2. Verificação de formatação e lint; 3. Verificação de
tipos; 4. Testes unitários; 5. Testes de integração; 6. Build da
aplicação; 7. Verificações de segurança aplicáveis; 8. Publicação em
staging; 9. Aprovação; 10. Publicação em produção; 11. Verificação de
saúde após publicação.

As migrações de base de dados devem ser compatíveis com a versão da
aplicação durante a publicação e ter plano de recuperação.

------------------------------------------------------------------------

## 14. Observabilidade, manutenção e backups

### 14.1. Logs

Os logs devem permitir identificar: - Erros e exceções; - Pedidos HTTP
relevantes; - Falhas de integração; - Eventos de pagamento; - Alterações
de estado; - Problemas de envio de notificações.

Não devem conter palavras-passe, tokens, dados completos de cartão ou
informação pessoal desnecessária.

### 14.2. Monitorização

Monitorizar: - Disponibilidade da aplicação; - Tempo de resposta; - Taxa
de erros; - Uso de CPU, memória e armazenamento; - Estado da base de
dados; - Falhas de jobs e notificações; - Falhas de integração com
pagamentos.

### 14.3. Backups

Definir: - Frequência de backup; - Retenção; - Localização segura; -
Encriptação; - Responsável; - Procedimento de restauro; - Testes
regulares de recuperação.

Um backup só é considerado fiável depois de ser testado através de um
processo de restauro.

------------------------------------------------------------------------

## 15. Desempenho e escalabilidade

Para o MVP, recomenda-se: - Paginação no catálogo e nos painéis; -
Otimização e redimensionamento de imagens; - Cache apenas onde for
seguro e útil; - Consultas indexadas; - Evitar chamadas repetidas
desnecessárias; - Processar notificações e tarefas demoradas fora do
pedido HTTP quando necessário; - Monitorizar antes de otimizar
prematuramente.

A evolução poderá incluir: - Cache distribuída; - Filas de tarefas; -
CDN; - Separação de serviços; - Réplicas de leitura; - Aplicação mobile
nativa.

Estas opções não são requisitos iniciais sem evidência de necessidade.

------------------------------------------------------------------------

## 16. Estrutura de repositório proposta

Se for adotada uma organização com frontend e backend separados:

``` text
plataforma-alimentar/
├── apps/
│   ├── web/                 # Aplicação Next.js
│   └── api/                 # API NestJS, se escolhida
├── packages/
│   ├── shared/              # Tipos e utilitários partilhados
│   └── config/              # Configurações partilhadas
├── docs/                    # Documentação do projeto
├── infrastructure/          # Configuração de infraestrutura
├── scripts/                 # Scripts de apoio
├── .env.example
├── .gitignore
└── README.md
```

Se for escolhida a API integrada do Next.js, a estrutura pode ser
simplificada para uma única aplicação, mantendo módulos de domínio
separados.

Exemplo de organização interna do backend:

``` text
src/
├── modules/
│   ├── auth/
│   ├── users/
│   ├── catalog/
│   ├── cart/
│   ├── checkout/
│   ├── orders/
│   ├── payments/
│   ├── inventory/
│   ├── custom-orders/
│   ├── deliveries/
│   ├── notifications/
│   └── audit/
├── common/
│   ├── guards/
│   ├── decorators/
│   ├── filters/
│   ├── interceptors/
│   └── validators/
├── database/
└── main.ts
```

Esta é uma estrutura de referência; não deve ser criada mecanicamente
antes de a stack ser aprovada.

------------------------------------------------------------------------

## 17. Estratégia de testes

  -----------------------------------------------------------------------
  Tipo de teste           O que valida            Exemplos
  ----------------------- ----------------------- -----------------------
  Unitário                Regras isoladas         Cálculo de totais,
                                                  transições de estado

  Integração              Interação entre módulos Criar encomenda,
                          e base de dados         reservar stock

  API                     Contratos e permissões  Cliente não consulta
                                                  encomenda alheia

  End-to-end              Fluxos completos        Catálogo até
                                                  confirmação da compra

  Segurança               Proteção da aplicação   Acesso indevido,
                                                  validação de entradas

  Aceitação               Requisitos de negócio   Pedido personalizado e
                                                  entrega
  -----------------------------------------------------------------------

Fluxos prioritários para testes: - Registo e autenticação; - Consulta de
produtos; - Carrinho e revalidação de preços; - Checkout e prevenção de
duplicados; - Pagamento pendente, confirmado e falhado; - Alterações de
estado da encomenda; - Pedido personalizado e orçamento; - Permissões
administrativas; - Entrega e levantamento.

------------------------------------------------------------------------

## 18. Requisitos não funcionais e metas iniciais

As metas seguintes são propostas para discussão e não garantias de
desempenho:

  -----------------------------------------------------------------------
  Área                                Meta inicial proposta
  ----------------------------------- -----------------------------------
  Disponibilidade                     Definir objetivo de disponibilidade
                                      compatível com orçamento e
                                      alojamento

  Segurança                           HTTPS, controlo de acesso e gestão
                                      de segredos obrigatórios

  Responsividade                      Utilização adequada em telemóveis,
                                      tablets e computadores

  Acessibilidade                      Seguir boas práticas WCAG, com
                                      objetivo a definir

  Desempenho                          Páginas principais rápidas em
                                      condições normais de rede

  Recuperação                         Backups testados e objetivos
                                      RPO/RTO definidos

  Manutenção                          Código modular, testes e
                                      documentação

  Compatibilidade                     Versões atuais dos principais
                                      navegadores

  Integridade                         Operações críticas transacionais e
                                      idempotentes
  -----------------------------------------------------------------------

Devem ser definidos valores mensuráveis para disponibilidade, tempo de
resposta, RPO e RTO depois de escolhido o alojamento e estimado o volume
de utilização.

------------------------------------------------------------------------

## 19. Plano de implementação técnica

A implementação deverá ocorrer por incrementos:

### Incremento 1 --- Fundação

-   Criar repositório;
-   Configurar ambientes;
-   Configurar frontend e backend;
-   Ligar base de dados;
-   Configurar lint, testes e pipeline;
-   Implementar tratamento de erros e logs.

### Incremento 2 --- Identidade e catálogo

-   Utilizadores e autenticação;
-   Papéis e permissões;
-   Categorias;
-   Produtos, imagens e variantes;
-   Área administrativa de catálogo.

### Incremento 3 --- Compra

-   Carrinho;
-   Checkout;
-   Criação de encomendas;
-   Histórico e consulta de encomendas;
-   Validação de preços e disponibilidade.

### Incremento 4 --- Operação

-   Gestão de encomendas;
-   Estados e histórico;
-   Stock ou capacidade de produção;
-   Pedidos personalizados e orçamentos.

### Incremento 5 --- Pagamentos e entrega

-   Integração com prestador selecionado;
-   Webhooks e reconciliação;
-   Zonas e taxas de entrega;
-   Entrega ou levantamento;
-   Notificações.

### Incremento 6 --- Qualidade e lançamento

-   Testes end-to-end;
-   Testes de segurança;
-   Revisão de conteúdo e políticas;
-   Backups e restauro;
-   Staging e publicação;
-   Monitorização pós-lançamento.

A ordem poderá ser ajustada em função das decisões comerciais e das
dependências dos prestadores externos.

------------------------------------------------------------------------

## 20. Decisões técnicas pendentes

  -----------------------------------------------------------------------
  ID                      Decisão                 Opções / observações
  ----------------------- ----------------------- -----------------------
  AT-001                  Backend                 API integrada no
                                                  Next.js ou NestJS
                                                  separado

  AT-002                  Alojamento              Plataforma gerida,
                                                  cloud ou servidor
                                                  próprio

  AT-003                  Base de dados gerida    Serviço PostgreSQL
                                                  gerido ou instalação
                                                  administrada

  AT-004                  Autenticação            Sessões próprias ou
                                                  fornecedor
                                                  especializado

  AT-005                  Pagamentos              Prestador e métodos
                                                  efetivamente
                                                  disponíveis

  AT-006                  Notificações            E-mail, SMS, WhatsApp
                                                  ou combinação

  AT-007                  Armazenamento           Serviço de objetos e
                                                  CDN, se necessário

  AT-008                  Domínio                 Nome e domínio
                                                  comercial

  AT-009                  Aplicação mobile        Apenas Web no MVP ou
                                                  necessidade imediata

  AT-010                  Marketplace             Fora do MVP ou
                                                  requisito inicial

  AT-011                  Entregas                Operação própria ou
                                                  integração logística

  AT-012                  Objetivos operacionais  Disponibilidade, RPO,
                                                  RTO e monitorização
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 21. Critérios de aprovação da arquitetura

A Fase 6 pode ser considerada aprovada quando:

-   [ ] A stack tecnológica estiver escolhida.
-   [ ] A abordagem de backend estiver definida.
-   [ ] A arquitetura modular e responsabilidades estiverem aceites.
-   [ ] O modelo de autenticação e autorização estiver definido.
-   [ ] A estratégia de base de dados e migrações estiver aprovada.
-   [ ] Os prestadores externos necessários estiverem identificados ou
    explicitamente adiados.
-   [ ] Os ambientes de desenvolvimento, teste e produção estiverem
    planeados.
-   [ ] Os requisitos mínimos de segurança estiverem aceites.
-   [ ] A estratégia de backups e recuperação estiver definida.
-   [ ] A estrutura do repositório estiver aprovada.
-   [ ] Os incrementos de implementação estiverem priorizados.

------------------------------------------------------------------------

## 22. Próxima fase

Depois de validar a arquitetura, a próxima etapa recomendada é:

**FASE 7 --- UI/UX: Estrutura de Navegação, Wireframes e Protótipo**

A Fase 7 deverá definir: - Identidade visual provisória; - Mapa de
páginas; - Navegação do cliente; - Navegação administrativa; -
Wireframes para telemóvel e computador; - Componentes reutilizáveis; -
Fluxos de catálogo, carrinho, checkout e gestão de encomendas; - Estados
vazios, erros, carregamento e confirmação.

A implementação visual deverá respeitar os fluxos e regras aprovados nas
fases anteriores.
