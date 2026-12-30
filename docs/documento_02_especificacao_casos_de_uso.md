# Documento 02 --- Especificação dos Casos de Uso

## Plataforma de comércio eletrónico de bolos, gelados gourmet e outros alimentos

**Versão:** 0.1 --- Rascunho para validação\
**Data:** 17 de novembro de 2026\
**Estado:** Pendente de validação do modelo de negócio\
**Documento relacionado:** Documento 01 --- Levantamento de Requisitos

------------------------------------------------------------------------

## 1. Objetivo

Este documento descreve as interações entre os utilizadores (atores) e a
plataforma, identificando os principais casos de uso, os seus objetivos,
pré-condições, pós-condições e fluxos.

A especificação deriva do levantamento inicial de requisitos. Os casos
de uso deverão ser revistos quando forem tomadas as decisões pendentes
sobre o modelo de negócio, pagamentos, entregas e âmbito do MVP.

## 2. Âmbito

A plataforma permitirá consultar produtos alimentares, gerir contas,
criar encomendas, gerir produtos e acompanhar o processo de preparação e
entrega.

O documento considera, para efeitos de planeamento, os seguintes perfis:
visitante, cliente, vendedor, administrador e entregador. A existência
de vendedores independentes e de entregadores com contas próprias ainda
precisa de ser confirmada.

## 3. Atores

  -----------------------------------------------------------------------
  Ator                    Descrição               Objetivos principais
  ----------------------- ----------------------- -----------------------
  Visitante               Pessoa que utiliza a    Consultar, pesquisar e
                          plataforma sem iniciar  explorar produtos
                          sessão                  

  Cliente                 Pessoa com conta na     Gerir perfil, comprar
                          plataforma              produtos e acompanhar
                                                  encomendas

  Vendedor/Operador       Responsável por         Gerir catálogo e
                          disponibilizar produtos processar encomendas
                          e preparar encomendas   atribuídas

  Administrador           Responsável pela gestão Gerir utilizadores,
                          global da plataforma    catálogo, encomendas e
                                                  configurações

  Entregador              Pessoa responsável pela Consultar entregas
                          entrega, se existir     atribuídas e atualizar
                          operação própria        o seu estado
  -----------------------------------------------------------------------

### 3.1 Generalização e permissões

Os atores não devem ter permissões implícitas além das descritas. O
administrador possui funções de gestão global; o vendedor/operador só
pode gerir os recursos que lhe forem atribuídos; o cliente só pode
consultar e gerir os seus próprios dados e encomendas.

A política final de permissões deverá ser especificada na arquitetura e
nos requisitos de segurança.

## 4. Lista de casos de uso

### 4.1 Autenticação e contas

  -----------------------------------------------------------------------
  Código                  Caso de uso             Ator(es)
  ----------------------- ----------------------- -----------------------
  UC001                   Criar conta de cliente  Visitante

  UC002                   Iniciar sessão          Cliente, Vendedor,
                                                  Administrador,
                                                  Entregador

  UC003                   Terminar sessão         Utilizador autenticado

  UC004                   Recuperar palavra-passe Cliente, Vendedor,
                                                  Administrador,
                                                  Entregador

  UC005                   Consultar e atualizar   Cliente
                          perfil                  

  UC006                   Gerir utilizadores e    Administrador
                          permissões              
  -----------------------------------------------------------------------

### 4.2 Catálogo e produtos

  Código   Caso de uso                        Ator(es)
  -------- ---------------------------------- ----------------------------------
  UC007    Consultar catálogo de produtos     Visitante, Cliente
  UC008    Pesquisar produtos                 Visitante, Cliente
  UC009    Filtrar produtos                   Visitante, Cliente
  UC010    Consultar detalhes de um produto   Visitante, Cliente
  UC011    Criar produto                      Vendedor/Operador, Administrador
  UC012    Editar produto                     Vendedor/Operador, Administrador
  UC013    Desativar produto                  Vendedor/Operador, Administrador
  UC014    Gerir categorias                   Administrador

### 4.3 Carrinho e compras

  Código   Caso de uso                         Ator(es)
  -------- ----------------------------------- ----------
  UC015    Adicionar produto ao carrinho       Cliente
  UC016    Atualizar quantidade no carrinho    Cliente
  UC017    Remover produto do carrinho         Cliente
  UC018    Finalizar compra                    Cliente
  UC019    Selecionar método de pagamento      Cliente
  UC020    Confirmar encomenda                 Cliente
  UC021    Consultar histórico de encomendas   Cliente
  UC022    Consultar estado de encomenda       Cliente

### 4.4 Processamento de encomendas

  Código   Caso de uso                      Ator(es)
  -------- -------------------------------- -------------------
  UC023    Consultar encomendas recebidas   Vendedor/Operador
  UC024    Aceitar encomenda                Vendedor/Operador
  UC025    Rejeitar encomenda               Vendedor/Operador
  UC026    Atualizar estado de preparação   Vendedor/Operador
  UC027    Consultar todas as encomendas    Administrador
  UC028    Gerir pedidos de cancelamento    Administrador

### 4.5 Entregas

  Código   Caso de uso                     Ator(es)
  -------- ------------------------------- ------------
  UC029    Consultar entregas atribuídas   Entregador
  UC030    Aceitar entrega atribuída       Entregador
  UC031    Atualizar estado da entrega     Entregador
  UC032    Confirmar entrega               Entregador

### 4.6 Administração

  Código   Caso de uso                           Ator(es)
  -------- ------------------------------------- ---------------
  UC033    Consultar dashboard administrativo    Administrador
  UC034    Gerir vendedores/lojas                Administrador
  UC035    Gerir clientes                        Administrador
  UC036    Consultar relatórios de vendas        Administrador
  UC037    Configurar zonas e taxas de entrega   Administrador
  UC038    Configurar métodos de pagamento       Administrador

## 5. Especificação detalhada dos casos de uso prioritários

### UC001 --- Criar conta de cliente

  -----------------------------------------------------------------------
  Campo                               Descrição
  ----------------------------------- -----------------------------------
  Ator principal                      Visitante

  Objetivo                            Criar uma conta para realizar
                                      compras e acompanhar encomendas

  Pré-condições                       O visitante não está autenticado

  Pós-condições                       A conta é criada, caso os dados
                                      sejam válidos

  Prioridade                          Alta
  -----------------------------------------------------------------------

**Fluxo principal:**

1.  O visitante abre a página de registo.
2.  O sistema apresenta o formulário.
3.  O visitante preenche os dados solicitados.
4.  O visitante submete o formulário.
5.  O sistema valida os campos.
6.  O sistema verifica se já existe uma conta com o identificador
    fornecido.
7.  O sistema cria a conta.
8.  O sistema apresenta uma confirmação e, se aplicável, solicita a
    verificação do contacto.

**Fluxos alternativos e exceções:**

-   **A1 --- Campos obrigatórios em falta:** o sistema identifica os
    campos e solicita a correção.
-   **A2 --- Dados inválidos:** o sistema apresenta mensagens de
    validação.
-   **A3 --- Conta já existente:** o sistema informa o visitante e
    apresenta a opção de iniciar sessão ou recuperar o acesso.
-   **A4 --- Falha técnica:** o sistema informa que não foi possível
    concluir o registo e não cria uma conta incompleta.

### UC007 --- Consultar catálogo de produtos

  -----------------------------------------------------------------------
  Campo                               Descrição
  ----------------------------------- -----------------------------------
  Ator principal                      Visitante

  Atores secundários                  Cliente

  Objetivo                            Explorar os produtos disponíveis

  Pré-condições                       A plataforma está acessível

  Pós-condições                       O catálogo ou os resultados
                                      selecionados são apresentados

  Prioridade                          Alta
  -----------------------------------------------------------------------

**Fluxo principal:**

1.  O utilizador acede à página inicial ou ao catálogo.
2.  O sistema apresenta categorias e produtos disponíveis.
3.  O utilizador seleciona uma categoria, se desejar.
4.  O sistema apresenta os produtos correspondentes.
5.  O utilizador seleciona um produto.
6.  O sistema abre a página de detalhes do produto.

**Fluxos alternativos:**

-   **A1 --- Categoria sem produtos:** o sistema apresenta uma mensagem
    informativa.
-   **A2 --- Falha ao carregar o catálogo:** o sistema apresenta uma
    mensagem e permite tentar novamente.

### UC015 --- Adicionar produto ao carrinho

  Campo            Descrição
  ---------------- ---------------------------------------------------------
  Ator principal   Cliente
  Objetivo         Adicionar um produto e as respetivas opções ao carrinho
  Pré-condições    Cliente autenticado; produto ativo e disponível
  Pós-condições    O item é adicionado ou atualizado no carrinho
  Prioridade       Alta

**Fluxo principal:**

1.  O cliente consulta os detalhes de um produto.
2.  O cliente seleciona as variantes obrigatórias, como tamanho ou
    sabor.
3.  O cliente indica a quantidade.
4.  O cliente seleciona a opção de adicionar ao carrinho.
5.  O sistema valida as opções e a disponibilidade.
6.  O sistema adiciona o item ao carrinho.
7.  O sistema atualiza o subtotal e o total apresentado.
8.  O sistema confirma a operação.

**Fluxos alternativos:**

-   **A1 --- Variante obrigatória não selecionada:** o sistema solicita
    a seleção.
-   **A2 --- Quantidade inválida:** o sistema solicita uma quantidade
    válida.
-   **A3 --- Produto indisponível:** o sistema informa o cliente e
    impede a adição.
-   **A4 --- Disponibilidade alterada:** o sistema informa a quantidade
    ou disponibilidade atualizada.

### UC018 --- Finalizar compra

  -----------------------------------------------------------------------
  Campo                               Descrição
  ----------------------------------- -----------------------------------
  Ator principal                      Cliente

  Objetivo                            Submeter uma encomenda a partir do
                                      carrinho

  Pré-condições                       Cliente autenticado e carrinho com
                                      pelo menos um item válido

  Pós-condições                       Encomenda registada com
                                      identificador único e estado
                                      inicial adequado

  Prioridade                          Alta
  -----------------------------------------------------------------------

**Fluxo principal:**

1.  O cliente abre o carrinho.
2.  O sistema apresenta os produtos, variantes, quantidades e preços.
3.  O cliente confirma ou altera o conteúdo do carrinho.
4.  O cliente seleciona a modalidade: entrega ou levantamento, conforme
    disponível.
5.  Se escolher entrega, o cliente seleciona ou informa o endereço.
6.  O sistema verifica a zona de entrega e calcula a taxa, quando
    aplicável.
7.  O sistema apresenta o resumo: produtos, subtotal, descontos, taxa de
    entrega e total.
8.  O cliente seleciona um método de pagamento disponível.
9.  O cliente confirma a encomenda.
10. O sistema valida novamente os preços, as opções e a disponibilidade.
11. O sistema regista a encomenda e os respetivos itens.
12. O sistema gera um código único.
13. O sistema apresenta a confirmação e o estado inicial da encomenda.

**Fluxos alternativos e exceções:**

-   **A1 --- Carrinho vazio:** o sistema impede a finalização e orienta
    o cliente para o catálogo.
-   **A2 --- Zona não abrangida:** o sistema informa que a entrega não
    está disponível e, se aplicável, oferece levantamento.
-   **A3 --- Produto indisponível ou preço alterado:** o sistema
    atualiza o resumo e solicita nova confirmação.
-   **A4 --- Falha na criação da encomenda:** o sistema informa o
    cliente e evita criar registos duplicados.
-   **A5 --- Pagamento não confirmado:** a encomenda fica num estado
    pendente apropriado ao método escolhido; não deve ser marcada como
    paga sem confirmação válida.
-   **A6 --- Pagamento na entrega:** o sistema regista o método e mantém
    o pagamento como por cobrar até à confirmação.

### UC024 --- Aceitar encomenda

  -----------------------------------------------------------------------
  Campo                               Descrição
  ----------------------------------- -----------------------------------
  Ator principal                      Vendedor/Operador

  Objetivo                            Aceitar uma encomenda que lhe foi
                                      atribuída

  Pré-condições                       Vendedor autenticado; encomenda
                                      visível e ainda elegível para
                                      decisão

  Pós-condições                       Encomenda passa ao estado
                                      confirmado

  Prioridade                          Alta
  -----------------------------------------------------------------------

**Fluxo principal:**

1.  O vendedor inicia sessão.
2.  O vendedor abre a área de encomendas.
3.  O sistema apresenta as encomendas atribuídas que aguardam decisão.
4.  O vendedor seleciona uma encomenda.
5.  O sistema apresenta os produtos, quantidades, variantes e
    observações.
6.  O vendedor verifica a capacidade de preparação.
7.  O vendedor seleciona a opção de aceitar.
8.  O sistema valida a permissão e o estado atual.
9.  O sistema atualiza a encomenda para confirmada.
10. O sistema regista a alteração e disponibiliza o novo estado ao
    cliente.

**Fluxos alternativos:**

-   **A1 --- Encomenda já processada:** o sistema informa que a
    encomenda já não pode ser aceite.
-   **A2 --- Vendedor sem permissão:** o sistema recusa a operação.
-   **A3 --- Incapacidade de preparação:** o vendedor poderá iniciar o
    fluxo de rejeição, sujeito às regras definidas.

### UC026 --- Atualizar estado de preparação

  -----------------------------------------------------------------------
  Campo                               Descrição
  ----------------------------------- -----------------------------------
  Ator principal                      Vendedor/Operador

  Objetivo                            Registar a evolução da preparação
                                      da encomenda

  Pré-condições                       Encomenda atribuída ao vendedor e
                                      num estado que permita a transição

  Pós-condições                       Novo estado registado com data e
                                      hora

  Prioridade                          Alta
  -----------------------------------------------------------------------

**Fluxo principal:**

1.  O vendedor abre uma encomenda atribuída.
2.  O sistema apresenta o estado atual e as transições permitidas.
3.  O vendedor seleciona o novo estado.
4.  O sistema valida se a transição é permitida.
5.  O sistema atualiza o estado.
6.  O sistema regista o utilizador, a data e a hora da alteração.
7.  O sistema disponibiliza a atualização ao cliente.

**Fluxos alternativos:**

-   **A1 --- Transição inválida:** o sistema impede a alteração e
    informa os estados permitidos.
-   **A2 --- Encomenda não atribuída ao vendedor:** o sistema recusa o
    acesso.
-   **A3 --- Falha técnica:** o estado anterior é preservado e o sistema
    informa que a operação não foi concluída.

## 6. Relações entre casos de uso

As relações UML devem ser usadas com significado preciso:

-   `<<include>>` representa um comportamento obrigatório reutilizado
    por outro caso de uso.
-   `<<extend>>` representa um comportamento adicional que ocorre apenas
    sob determinada condição.
-   A associação liga um ator a um caso de uso com o qual interage.

Relações candidatas a validar no diagrama:

  -----------------------------------------------------------------------
  Caso de uso base  Relação           Caso de uso       Observação
                                      relacionado       
  ----------------- ----------------- ----------------- -----------------
  Finalizar compra  `<<include>>`     Validar carrinho  Validação
  (UC018)                                               necessária antes
                                                        da submissão

  Finalizar compra  `<<include>>`     Calcular total    O resumo deve
  (UC018)                                               refletir os
                                                        custos aplicáveis

  Finalizar compra  `<<include>>`     Validar           A disponibilidade
  (UC018)                             disponibilidade   deve ser
                                                        confirmada antes
                                                        do registo

  Finalizar compra  `<<include>>`     Registar          Resultado central
  (UC018)                             encomenda         do processo

  Finalizar compra  `<<extend>>`      Processar         Apenas quando
  (UC018)                             pagamento online  existir pagamento
                                                        online integrado

  Consultar         `<<extend>>`      Filtrar produtos  A filtragem é uma
  catálogo (UC007)                    (UC009)           interação
                                                        opcional durante
                                                        a consulta

  Atualizar estado  `<<extend>>`      Notificar cliente A notificação
  de preparação                                         pode ocorrer
  (UC026)                                               quando há
                                                        alteração
                                                        relevante
  -----------------------------------------------------------------------

**Nota UML:** os casos de uso auxiliares referidos na tabela (por
exemplo, "Validar carrinho", "Calcular total" e "Registar encomenda")
podem ser formalizados como casos de uso próprios no diagrama, ou
tratados como passos internos do fluxo, conforme o nível de detalhe
escolhido. O diagrama final deverá evitar excesso de elementos técnicos.

## 7. Fluxo geral de compra

O fluxo de negócio proposto é:

1.  O visitante consulta o catálogo.
2.  O visitante cria conta ou inicia sessão.
3.  O cliente escolhe um produto.
4.  O cliente seleciona variantes e quantidade.
5.  O cliente adiciona o produto ao carrinho.
6.  O cliente revê o carrinho.
7.  O cliente escolhe entrega ou levantamento.
8.  O sistema calcula os custos aplicáveis.
9.  O cliente escolhe o método de pagamento.
10. O cliente confirma a encomenda.
11. O sistema regista a encomenda.
12. O vendedor/operador aceita e prepara a encomenda.
13. A encomenda é levantada ou entregue.
14. O estado final é registado e apresentado ao cliente.

## 8. Estados sugeridos da encomenda

  ------------------------------------------------------------------------
  Estado                   Significado             Responsável típico
  ------------------------ ----------------------- -----------------------
  Pendente de confirmação  Encomenda recebida e a  Sistema/Vendedor
                           aguardar decisão        

  Confirmada               Encomenda aceite        Vendedor/Operador

  Em preparação            Produtos em preparação  Vendedor/Operador

  Pronta para              Preparação concluída    Vendedor/Operador
  levantamento/expedição                           

  Em entrega               Encomenda entregue ao   Entregador/Operador
                           serviço de transporte   

  Concluída                Encomenda levantada ou  Entregador/Operador
                           entregue                

  Cancelada                Encomenda cancelada de  Ator autorizado
                           acordo com as regras    
  ------------------------------------------------------------------------

A lista final de estados e as transições permitidas devem ser definidas
nas regras de negócio. O estado de pagamento deve ser gerido
separadamente do estado operacional da encomenda.

## 9. Regras de autorização relevantes

1.  Um cliente só pode consultar as suas próprias encomendas.
2.  Um vendedor só pode consultar e alterar encomendas que lhe estejam
    atribuídas.
3.  Um vendedor só pode gerir produtos pertencentes à sua loja, se o
    modelo multi-vendedor for aprovado.
4.  O entregador só pode consultar entregas que lhe tenham sido
    atribuídas.
5.  O administrador pode consultar e gerir os recursos globais,
    respeitando a auditoria das operações.
6.  O sistema deve validar as permissões no servidor, não apenas ocultar
    opções na interface.

## 10. Pontos pendentes de validação

  -------------------------------------------------------------------------
  ID                Questão             Impacto nos casos Estado
                                        de uso            
  ----------------- ------------------- ----------------- -----------------
  PV-001            A plataforma começa Define se o ator  Por decidir
                    como loja própria,  Vendedor é        
                    marketplace ou loja necessário no MVP 
                    com expansão        e como se         
                    futura?             atribuem          
                                        encomendas        

  PV-002            O lançamento será   Afeta seleção de  Por decidir
                    em Luanda ou em     endereço, zonas e 
                    todo o território   disponibilidade   
                    angolano?           de entrega        

  PV-003            Quem realiza as     Define se o ator  Por decidir
                    entregas?           Entregador e os   
                                        UC029--UC032      
                                        entram no MVP     

  PV-004            Quais métodos de    Define os fluxos  Por validar
                    pagamento serão     de pagamento e    
                    disponibilizados?   confirmação       

  PV-005            Será possível       Afeta UC001 e     Por decidir
                    comprar sem criar   UC018             
                    conta?                                

  PV-006            Como serão tratadas Pode exigir       Por decidir
                    encomendas de bolos pedido de         
                    personalizados?     orçamento ou      
                                        aprovação antes   
                                        da compra         

  PV-007            Os produtos terão   Afeta             Por decidir
                    stock, produção por disponibilidade e 
                    encomenda ou ambos? validação do      
                                        carrinho          

  PV-008            Qual será a         Afeta UC025 e     Por decidir
                    política de         UC028             
                    cancelamento?                         
  -------------------------------------------------------------------------

## 11. Critérios de validação desta fase

A especificação poderá ser considerada validada quando:

-   Os atores e as suas responsabilidades estiverem confirmados.
-   Os casos de uso do MVP estiverem identificados.
-   Os fluxos principais e alternativos de compra estiverem revistos.
-   As regras de autorização estiverem alinhadas com os perfis.
-   Os estados da encomenda e as transições estiverem definidos.
-   Os pontos pendentes com impacto na implementação tiverem decisões
    registadas.

## 12. Próxima etapa

Após a validação deste documento, a próxima atividade será criar o
**Diagrama de Casos de Uso UML**, representando os atores, as
funcionalidades e as relações entre os casos de uso.

Em seguida, poderemos detalhar as regras de negócio e construir o Modelo
Entidade-Relacionamento (MER).

------------------------------------------------------------------------

## 13. Aprovação

  Responsável                Nome        Data        Estado
  -------------------------- ----------- ----------- ----------
  Responsável pelo negócio   A definir   A definir   Pendente
  Responsável técnico        A definir   A definir   Pendente

**Nota:** este documento é uma especificação preliminar. Os casos de uso
e atores devem ser ajustados depois de o modelo operacional e o âmbito
do MVP serem confirmados.
