# Levantamento de Requisitos

## Plataforma de comércio eletrónico de bolos, doces e outros alimentos

**Versão:** 0.1 --- Documento inicial\
**Data:** 17 de novembro de 2026\
**Estado:** Rascunho para validação\
**Mercado inicial considerado:** Angola (a confirmar)\
**Nome do projeto:** Por definir

------------------------------------------------------------------------

## 1. Introdução

Este documento reúne os requisitos iniciais para uma plataforma digital
de venda e encomenda de bolos, gelados gourmet, doces, salgados, bebidas
e outros produtos alimentares.

O objetivo é estabelecer uma base comum para as próximas etapas:
validação do negócio, desenho das interfaces, modelação da base de
dados, definição da arquitetura e desenvolvimento do produto.

Este levantamento é uma primeira versão. As decisões ainda não
confirmadas estão identificadas como **\[A CONFIRMAR\]** e não devem ser
tratadas como requisitos definitivos.

## 2. Visão do produto

A plataforma deverá permitir que clientes descubram produtos
alimentares, consultem informações, façam encomendas e acompanhem o
respetivo estado.

A visão inicial contempla um modelo que poderá evoluir para um
marketplace com vários vendedores. Para reduzir a complexidade da
primeira entrega, recomenda-se lançar um MVP com um único operador ou
com um grupo controlado de vendedores e preparar a arquitetura para
expansão.

### 2.1 Objetivos principais

-   Facilitar a descoberta e compra de produtos alimentares.
-   Permitir que vendedores ou operadores publiquem e atualizem os seus
    produtos.
-   Organizar o processo de receção, preparação e entrega das
    encomendas.
-   Disponibilizar ferramentas administrativas para gerir a operação.
-   Criar uma base tecnológica que permita, futuramente, disponibilizar
    aplicações móveis.

### 2.2 Indicadores de sucesso sugeridos

-   Número de clientes registados.
-   Número de encomendas realizadas.
-   Taxa de conversão de visitas em encomendas.
-   Percentagem de encomendas concluídas.
-   Tempo médio entre confirmação e entrega.
-   Taxa de cancelamento.
-   Satisfação e avaliação dos clientes.

As metas quantitativas serão definidas depois de validar o modelo de
negócio.

## 3. Âmbito do projeto

### 3.1 Incluído no MVP

1.  Website responsivo, adaptado a telemóveis, tablets e computadores.
2.  Catálogo de produtos e categorias.
3.  Pesquisa e filtros básicos.
4.  Páginas de detalhe dos produtos.
5.  Carrinho de compras.
6.  Registo, autenticação e gestão básica de conta.
7.  Finalização de encomendas.
8.  Seleção de modalidade de levantamento ou entrega, conforme a
    operação definida.
9.  Registo e acompanhamento do estado das encomendas.
10. Painel administrativo para gerir produtos, categorias, clientes e
    encomendas.
11. Informação de contacto, políticas e ajuda.

### 3.2 Fora do MVP (evolução futura)

-   Aplicações nativas Android e iOS em React Native.
-   Marketplace totalmente aberto, com inscrição autónoma de vendedores.
-   Carteira digital e sistema de créditos.
-   Programa de fidelização e pontos.
-   Recomendações personalizadas por inteligência artificial.
-   Rastreamento GPS em tempo real.
-   Gestão automática de frota e entregadores.
-   Campanhas avançadas, cupões complexos e publicidade paga.
-   Integrações contabilísticas ou ERP.

Estes itens poderão ser priorizados após o lançamento e avaliação do
MVP.

## 4. Tipos de utilizador e permissões

  -----------------------------------------------------------------------
  Perfil                  Descrição               Permissões principais
  ----------------------- ----------------------- -----------------------
  Visitante               Pessoa que ainda não    Consultar catálogo,
                          iniciou sessão          pesquisar produtos e
                                                  ver informação pública

  Cliente                 Pessoa que compra na    Gerir perfil, carrinho,
                          plataforma              encomendas e
                                                  avaliações, quando
                                                  disponíveis

  Operador/Vendedor       Responsável pela        Gerir os seus produtos
                          disponibilização dos    e consultar/atualizar
                          produtos e preparação   encomendas autorizadas
                          das encomendas          

  Administrador           Responsável pela gestão Gerir utilizadores,
                          global                  catálogo, vendedores,
                                                  encomendas e
                                                  configurações

  Entregador              Pessoa responsável pela Consultar entregas
                          entrega, caso exista    atribuídas e atualizar
                          operação própria        estados permitidos
  -----------------------------------------------------------------------

**Nota:** A existência de vendedores independentes e de entregadores com
contas próprias depende do modelo operacional a confirmar.

## 5. Requisitos funcionais

Os requisitos abaixo usam identificadores para facilitar a
rastreabilidade e os testes.

### 5.1 Catálogo e navegação

  -----------------------------------------------------------------------
  ID                      Requisito               Prioridade
  ----------------------- ----------------------- -----------------------
  RF-001                  O sistema deve          Alta
                          apresentar uma página   
                          inicial com categorias, 
                          produtos em destaque e  
                          campanhas ativas.       

  RF-002                  O sistema deve permitir Alta
                          consultar produtos sem  
                          iniciar sessão.         

  RF-003                  O sistema deve          Alta
                          organizar os produtos   
                          por categorias, por     
                          exemplo: bolos,         
                          gelados, doces,         
                          salgados e bebidas.     

  RF-004                  O sistema deve          Alta
                          apresentar, para cada   
                          produto, nome,          
                          descrição, preço,       
                          imagens e               
                          disponibilidade.        

  RF-005                  O sistema deve permitir Média
                          pesquisar produtos por  
                          nome ou palavra-chave.  

  RF-006                  O sistema deve permitir Média
                          filtrar produtos por    
                          categoria e, se         
                          aplicável, por faixa de 
                          preço e                 
                          disponibilidade.        

  RF-007                  O sistema deve          Alta
                          apresentar opções ou    
                          variantes do produto,   
                          como tamanho, sabor ou  
                          dimensão, quando        
                          aplicável.              

  RF-008                  O sistema deve indicar  Alta
                          quando um produto está  
                          indisponível ou         
                          temporariamente         
                          esgotado.               
  -----------------------------------------------------------------------

### 5.2 Conta e autenticação

  -----------------------------------------------------------------------
  ID                      Requisito               Prioridade
  ----------------------- ----------------------- -----------------------
  RF-009                  O sistema deve permitir Alta
                          o registo de clientes.  

  RF-010                  O sistema deve permitir Alta
                          iniciar e terminar      
                          sessão de forma segura. 

  RF-011                  O sistema deve permitir Média
                          recuperar o acesso à    
                          conta.                  

  RF-012                  O cliente deve poder    Média
                          consultar e atualizar   
                          os seus dados de        
                          perfil.                 

  RF-013                  O cliente deve poder    Média
                          guardar um ou mais      
                          endereços, caso a       
                          entrega ao domicílio    
                          seja disponibilizada.   

  RF-014                  O sistema deve aplicar  Alta
                          permissões diferentes   
                          consoante o perfil do   
                          utilizador.             
  -----------------------------------------------------------------------

### 5.3 Carrinho e encomendas

  -----------------------------------------------------------------------
  ID                      Requisito               Prioridade
  ----------------------- ----------------------- -----------------------
  RF-015                  O cliente deve poder    Alta
                          adicionar produtos ao   
                          carrinho.               

  RF-016                  O cliente deve poder    Alta
                          alterar quantidades e   
                          remover produtos do     
                          carrinho.               

  RF-017                  O sistema deve          Alta
                          recalcular o subtotal e 
                          o total sempre que o    
                          carrinho for alterado.  

  RF-018                  O sistema deve validar  Alta
                          a disponibilidade dos   
                          produtos antes da       
                          confirmação da          
                          encomenda.              

  RF-019                  O cliente deve poder    Média
                          indicar observações     
                          relevantes para a       
                          encomenda, quando       
                          permitido.              

  RF-020                  O cliente deve poder    Alta
                          escolher entre          
                          levantamento e entrega, 
                          caso ambas as opções    
                          estejam disponíveis.    

  RF-021                  O sistema deve          Alta
                          apresentar um resumo da 
                          encomenda antes da      
                          confirmação.            

  RF-022                  O sistema deve gerar um Alta
                          número ou código único  
                          para cada encomenda.    

  RF-023                  O cliente deve poder    Alta
                          consultar o histórico e 
                          os detalhes das suas    
                          encomendas.             

  RF-024                  O cliente deve poder    Alta
                          acompanhar o estado da  
                          encomenda.              

  RF-025                  O sistema deve permitir Média
                          cancelar uma encomenda  
                          apenas quando as regras 
                          e o estado da encomenda 
                          o permitirem.           
  -----------------------------------------------------------------------

### 5.4 Pagamentos

  -----------------------------------------------------------------------
  ID                      Requisito               Prioridade
  ----------------------- ----------------------- -----------------------
  RF-026                  O sistema deve          Alta
                          apresentar os métodos   
                          de pagamento que        
                          estiverem ativos.       

  RF-027                  O sistema deve registar Alta
                          o método de pagamento   
                          escolhido e o respetivo 
                          estado.                 

  RF-028                  O sistema deve permitir Média
                          registar pagamentos     
                          confirmados manualmente 
                          por um administrador,   
                          se esse processo for    
                          adotado.                

  RF-029                  Se existir integração   Média
                          com um prestador de     
                          pagamentos, o sistema   
                          deve receber e validar  
                          a confirmação do        
                          pagamento através de    
                          mecanismos seguros.     

  RF-030                  O sistema deve          Alta
                          distinguir encomendas   
                          pagas, pendentes,       
                          recusadas e             
                          reembolsadas, conforme  
                          os métodos disponíveis. 
  -----------------------------------------------------------------------

**Nota:** Multicaixa Express, transferência bancária, pagamento na
entrega e cartões são opções a avaliar. A disponibilidade técnica e
comercial de cada método deve ser confirmada antes da implementação.

### 5.5 Gestão de produtos

  -----------------------------------------------------------------------
  ID                      Requisito               Prioridade
  ----------------------- ----------------------- -----------------------
  RF-031                  O utilizador autorizado Alta
                          deve poder criar,       
                          editar, consultar e     
                          desativar produtos.     

  RF-032                  O utilizador autorizado Alta
                          deve poder associar     
                          imagens aos produtos.   

  RF-033                  O utilizador autorizado Alta
                          deve poder definir      
                          preço, categoria e      
                          disponibilidade.        

  RF-034                  O sistema deve permitir Média
                          gerir variantes, como   
                          tamanhos e sabores.     

  RF-035                  O sistema deve permitir Média
                          atualizar a             
                          disponibilidade ou      
                          quantidade em stock,    
                          quando aplicável.       

  RF-036                  O sistema deve permitir Baixa
                          destacar produtos na    
                          página inicial.         
  -----------------------------------------------------------------------

### 5.6 Gestão de encomendas

  -----------------------------------------------------------------------
  ID                      Requisito               Prioridade
  ----------------------- ----------------------- -----------------------
  RF-037                  O administrador deve    Alta
                          poder consultar todas   
                          as encomendas.          

  RF-038                  O operador autorizado   Alta
                          deve poder consultar as 
                          encomendas que lhe      
                          estão atribuídas.       

  RF-039                  O utilizador autorizado Alta
                          deve poder atualizar o  
                          estado de uma           
                          encomenda.              

  RF-040                  O sistema deve guardar  Média
                          o histórico de          
                          alterações de estado.   

  RF-041                  O sistema deve permitir Alta
                          consultar os dados      
                          necessários para        
                          preparar e entregar a   
                          encomenda.              

  RF-042                  O sistema deve permitir Média
                          filtrar encomendas por  
                          data, estado e cliente. 
  -----------------------------------------------------------------------

### 5.7 Entregas

  -----------------------------------------------------------------------
  ID                      Requisito               Prioridade
  ----------------------- ----------------------- -----------------------
  RF-043                  O sistema deve registar Alta
                          o endereço e as         
                          instruções de entrega,  
                          quando aplicável.       

  RF-044                  O sistema deve          Alta
                          apresentar a taxa de    
                          entrega antes da        
                          confirmação, se         
                          existir.                

  RF-045                  O sistema deve permitir Média
                          definir zonas de        
                          entrega e respetivos    
                          custos, caso a operação 
                          utilize entregas        
                          próprias.               

  RF-046                  O sistema deve permitir Média
                          atualizar o estado da   
                          entrega.                

  RF-047                  O sistema deve permitir Média
                          identificar encomendas  
                          para levantamento no    
                          estabelecimento.        
  -----------------------------------------------------------------------

### 5.8 Administração

  -----------------------------------------------------------------------
  ID                      Requisito               Prioridade
  ----------------------- ----------------------- -----------------------
  RF-048                  O administrador deve    Alta
                          poder gerir contas e    
                          permissões dos          
                          utilizadores.           

  RF-049                  O administrador deve    Alta
                          poder gerir categorias  
                          e produtos.             

  RF-050                  O administrador deve    Alta
                          poder consultar         
                          encomendas e            
                          pagamentos.             

  RF-051                  O administrador deve    Média
                          poder configurar        
                          informações gerais da   
                          plataforma.             

  RF-052                  O sistema deve          Média
                          apresentar indicadores  
                          básicos, como total de  
                          encomendas e vendas num 
                          período.                

  RF-053                  O sistema deve permitir Média
                          ativar ou desativar     
                          produtos e contas,      
                          respeitando as          
                          permissões.             
  -----------------------------------------------------------------------

### 5.9 Comunicação e notificações

  -----------------------------------------------------------------------
  ID                      Requisito               Prioridade
  ----------------------- ----------------------- -----------------------
  RF-054                  O sistema deve          Alta
                          apresentar ao cliente a 
                          confirmação da receção  
                          da encomenda.           

  RF-055                  O sistema deve informar Média
                          o cliente sobre         
                          alterações importantes  
                          do estado da encomenda. 

  RF-056                  O sistema deve          Média
                          disponibilizar os       
                          contactos de apoio ao   
                          cliente.                
  -----------------------------------------------------------------------

Os canais (email, SMS, WhatsApp ou notificações push) serão escolhidos
após validação de custos, integrações e preferências do público.

## 6. Requisitos não funcionais

  -----------------------------------------------------------------------
  ID                      Requisito               Critério/descrição
  ----------------------- ----------------------- -----------------------
  RNF-001                 Responsividade          A plataforma deve
                                                  funcionar em
                                                  telemóveis, tablets e
                                                  computadores.

  RNF-002                 Usabilidade             A navegação e a
                                                  finalização da compra
                                                  devem ser simples e
                                                  claras.

  RNF-003                 Desempenho              As páginas e operações
                                                  comuns devem responder
                                                  em tempo adequado,
                                                  mesmo em ligações
                                                  móveis mais lentas.

  RNF-004                 Segurança               As palavras-passe devem
                                                  ser armazenadas com
                                                  técnicas de hash
                                                  seguras; nunca em texto
                                                  simples.

  RNF-005                 Autorização             Cada perfil só pode
                                                  aceder às
                                                  funcionalidades e aos
                                                  dados para os quais tem
                                                  permissão.

  RNF-006                 Proteção de dados       Os dados pessoais devem
                                                  ser recolhidos e
                                                  utilizados apenas para
                                                  finalidades legítimas e
                                                  informadas.

  RNF-007                 Disponibilidade         A solução deve ser
                                                  alojada num serviço
                                                  fiável e ter
                                                  procedimentos de
                                                  recuperação.

  RNF-008                 Backup                  A base de dados deve
                                                  ter cópias de segurança
                                                  regulares e um processo
                                                  de recuperação
                                                  testável.

  RNF-009                 Compatibilidade         A plataforma deve
                                                  funcionar nas versões
                                                  recentes dos principais
                                                  navegadores.

  RNF-010                 Manutenibilidade        O código deve ser
                                                  organizado por módulos,
                                                  documentado e testável.

  RNF-011                 Escalabilidade          A arquitetura deve
                                                  permitir aumentar o
                                                  número de produtos,
                                                  clientes e encomendas.

  RNF-012                 Acessibilidade          A interface deve
                                                  considerar contraste,
                                                  navegação por teclado,
                                                  textos alternativos e
                                                  formulários
                                                  compreensíveis.

  RNF-013                 Auditoria               Operações
                                                  administrativas e
                                                  alterações relevantes
                                                  devem poder ser
                                                  rastreadas.

  RNF-014                 Integridade             O sistema deve evitar
                                                  duplicação de
                                                  encomendas e
                                                  inconsistências entre
                                                  pagamentos e estados.
  -----------------------------------------------------------------------

## 7. Regras de negócio iniciais

As regras seguintes são propostas e precisam de validação com quem irá
operar o negócio.

1.  Cada encomenda deve possuir um identificador único.
2.  O preço apresentado ao cliente deve ser o preço válido no momento da
    confirmação da encomenda.
3.  O total da encomenda deve considerar produtos, taxas de entrega e
    descontos aplicáveis.
4.  Um produto indisponível não deve poder ser confirmado numa nova
    encomenda.
5.  Uma encomenda só deve ser considerada paga depois de existir
    confirmação válida do pagamento, ou quando o método escolhido for
    pagamento na entrega.
6.  As alterações de estado devem respeitar uma sequência operacional
    definida.
7.  O cliente só pode consultar as suas próprias encomendas.
8.  Um vendedor só pode gerir os produtos e encomendas que lhe forem
    atribuídos.
9.  Produtos alimentares podem exigir prazo de preparação, data/hora de
    entrega ou encomenda antecipada.
10. Produtos personalizados, como bolos por encomenda, podem exigir
    confirmação manual dos detalhes antes da produção.
11. As condições de cancelamento, troca e reembolso devem ser
    apresentadas ao cliente antes da compra.
12. A taxa e a disponibilidade de entrega devem depender das zonas
    efetivamente servidas.

## 8. Estados sugeridos para uma encomenda

Fluxo inicial proposto:

1.  **Pendente de confirmação** --- encomenda recebida e a aguardar
    validação.
2.  **Confirmada** --- encomenda aceite pelo operador.
3.  **Em preparação** --- produtos em preparação.
4.  **Pronta para levantamento/expedição** --- encomenda preparada.
5.  **Em entrega** --- encomenda entregue ao serviço de transporte.
6.  **Concluída** --- cliente recebeu ou levantou a encomenda.
7.  **Cancelada** --- encomenda cancelada segundo as regras aplicáveis.

Os estados podem variar consoante o método de pagamento e a modalidade
de entrega.

## 9. Dados principais a gerir

A modelação da base de dados deverá considerar, pelo menos, as seguintes
entidades:

-   **Utilizador:** nome, contacto, email (se utilizado), credenciais e
    perfil.
-   **Endereço:** dados de localização e instruções de entrega.
-   **Vendedor/Loja:** nome comercial, descrição, contactos e estado.
-   **Categoria:** nome, descrição e estado.
-   **Produto:** nome, descrição, preço, imagens, disponibilidade e
    categoria.
-   **Variante do produto:** tamanho, sabor, opção e eventual acréscimo
    de preço.
-   **Carrinho:** cliente e produtos selecionados.
-   **Item do carrinho:** produto, variante, quantidade e preço
    apresentado.
-   **Encomenda:** cliente, data, estado, totais e modalidade de
    entrega.
-   **Item da encomenda:** produto, variante, quantidade e preço
    registado no momento da compra.
-   **Pagamento:** método, valor, referência e estado.
-   **Entrega:** endereço, taxa, responsável e estado.
-   **Avaliação:** cliente, produto, classificação e comentário, se esta
    funcionalidade for aprovada.

Esta lista é conceptual; não representa ainda o modelo final da base de
dados.

## 10. Requisitos específicos para produtos alimentares

A plataforma deve considerar particularidades que não existem em lojas
online genéricas:

-   Produtos feitos por encomenda podem precisar de antecedência mínima.
-   Bolos podem ter tamanhos, sabores, recheios, mensagens e
    personalizações.
-   Gelados e produtos refrigerados podem exigir condições especiais de
    transporte.
-   Alguns produtos podem ter disponibilidade limitada por dia.
-   Ingredientes e alergénios devem poder ser informados pelo vendedor,
    quando aplicável.
-   O prazo de validade ou conservação pode ser relevante para
    determinados produtos.
-   Fotografias devem representar o produto de forma fiel.
-   O vendedor deve conseguir suspender temporariamente um produto.

As informações sobre ingredientes, alergénios, conservação e segurança
alimentar devem ser confirmadas pelos responsáveis pelos produtos e
adequadas às obrigações aplicáveis.

## 11. Arquitetura tecnológica preliminar

A seleção final depende da experiência da equipa, orçamento e
integrações necessárias. Como ponto de partida, recomenda-se:

  -----------------------------------------------------------------------
  Camada                  Tecnologia sugerida     Finalidade
  ----------------------- ----------------------- -----------------------
  Interface Web           Next.js, React e        Website responsivo e
                          TypeScript              páginas do cliente

  Estilos                 Tailwind CSS            Sistema visual e
                                                  componentes

  Backend/API             Next.js API ou serviço  Regras de negócio e
                          Node.js                 operações

  Base de dados           PostgreSQL              Persistência dos dados

  ORM                     Prisma                  Acesso tipado à base de
                                                  dados

  Autenticação            Solução segura          Gestão de sessões e
                          compatível com a        identidade
                          arquitetura             

  Imagens                 Serviço de              Fotografias dos
                          armazenamento de        produtos
                          ficheiros               

  Alojamento              Serviço cloud adequado  Publicação da aplicação

  Testes                  Testes unitários e de   Verificação da
                          integração              qualidade
  -----------------------------------------------------------------------

A aplicação mobile com React Native fica prevista para uma fase
posterior. O backend deverá expor uma API que possa ser utilizada tanto
pelo website como pelas futuras aplicações móveis.

## 12. Riscos e pontos de atenção

  -----------------------------------------------------------------------
  Risco                   Possível impacto        Medida preventiva
  ----------------------- ----------------------- -----------------------
  Modelo de marketplace   Alterações na           Decidir se haverá um ou
  não definido            arquitetura e nas       vários vendedores no
                          permissões              MVP

  Pagamentos sem          Dificuldade em          Validar prestadores e
  integração confirmada   automatizar             processos antes de
                          confirmações            desenvolver

  Entregas sem zonas e    Encomendas com custos   Definir zonas, taxas e
  preços definidos        incorretos              responsáveis

  Produtos personalizados Erros na produção ou    Criar campos e processo
                          expectativas            de confirmação
                          desalinhadas            específicos

  Produtos perecíveis     Perdas, atrasos e       Definir
                          problemas de qualidade  disponibilidade,
                                                  preparação e transporte

  Dados pessoais          Risco de exposição ou   Aplicar controlo de
                          uso inadequado          acesso e boas práticas
                                                  de proteção

  Crescimento prematuro   Atrasos e aumento de    Priorizar o MVP e adiar
  do âmbito               custos                  funcionalidades
                                                  avançadas
  -----------------------------------------------------------------------

## 13. Critérios gerais de aceitação do MVP

O MVP poderá ser considerado pronto para testes com utilizadores quando:

-   Um visitante consegue consultar e pesquisar produtos.
-   Um cliente consegue criar conta e iniciar sessão.
-   Um cliente consegue adicionar produtos ao carrinho e alterar
    quantidades.
-   O sistema calcula corretamente o total da encomenda.
-   O cliente consegue submeter uma encomenda com os dados necessários.
-   O administrador consegue consultar e atualizar a encomenda.
-   O cliente consegue consultar o estado da sua encomenda.
-   Os utilizadores não conseguem aceder a dados ou funções fora das
    suas permissões.
-   A aplicação funciona corretamente em telemóveis e computadores.
-   Existem testes para os fluxos principais e um processo de backup
    configurado.

## 14. Decisões pendentes de validação

Estas decisões devem ser respondidas antes de fechar os requisitos e
avançar para a modelação detalhada.

  ---------------------------------------------------------------------------
  ID                Questão           Opções/observações    Estado
  ----------------- ----------------- --------------------- -----------------
  DP-001            Qual é o modelo   Loja própria;         Por decidir
                    de negócio        marketplace; loja     
                    inicial?          própria com expansão  
                                      para vendedores       

  DP-002            Qual será a área  Luanda; várias        Por decidir
                    de lançamento?    províncias; todo o    
                                      território angolano   

  DP-003            Quem fará as      Vendedor; equipa da   Por decidir
                    entregas?         plataforma; parceiro  
                                      logístico;            
                                      levantamento no local 

  DP-004            Que pagamentos    Multicaixa Express;   Por validar
                    serão aceites?    transferência;        
                                      pagamento na entrega; 
                                      cartão                

  DP-005            Será obrigatório  Conta obrigatória ou  Por decidir
                    criar conta para  compra como convidado 
                    comprar?                                

  DP-006            Como serão        Encomenda direta ou   Por decidir
                    tratados bolos    pedido sujeito a      
                    personalizados?   aprovação/orçamento   

  DP-007            Haverá stock ou   Stock, produção sob   Por decidir
                    produção por      encomenda ou          
                    encomenda?        combinação            

  DP-008            Como será         Taxa fixa, por zona,  Por decidir
                    calculada a       distância ou          
                    entrega?          confirmação manual    

  DP-009            Quais serão os    Telefone, WhatsApp,   Por decidir
                    canais de apoio?  email ou formulário   

  DP-010            Qual será a       Moderna, divertida,   Por decidir
                    identidade        premium ou combinação 
                    visual?                                 

  DP-011            Haverá vários     Sim ou não            Por decidir
                    vendedores no                           
                    primeiro                                
                    lançamento?                             

  DP-012            Qual será o nome  Nome comercial a      Por decidir
                    da plataforma?    definir               
  ---------------------------------------------------------------------------

## 15. Próximas etapas

Depois da validação deste documento, recomenda-se seguir esta ordem:

1.  **Fechar as decisões pendentes:** validar o modelo de negócio, área
    de lançamento, pagamentos e entregas.
2.  **Concluir os requisitos:** ajustar prioridades, regras de negócio e
    critérios de aceitação.
3.  **Criar os casos de uso e fluxos:** descrever os percursos de
    cliente, vendedor, administrador e entregador, se aplicável.
4.  **Desenhar o modelo de dados:** elaborar o diagrama
    entidade-relacionamento.
5.  **Definir a arquitetura:** estrutura do projeto, API, autenticação,
    permissões e integrações.
6.  **Criar o protótipo UI/UX:** desenhar as principais páginas e
    validar a experiência.
7.  **Implementar o MVP:** desenvolver por módulos e testar cada fluxo.
8.  **Testar com utilizadores reais:** recolher feedback antes do
    lançamento público.

------------------------------------------------------------------------

## 16. Aprovação do documento

  Responsável                Nome        Data        Estado
  -------------------------- ----------- ----------- ----------
  Responsável pelo negócio   A definir   A definir   Pendente
  Responsável técnico        A definir   A definir   Pendente

**Nota final:** este documento é uma base inicial de levantamento de
requisitos, não uma especificação fechada. Os requisitos devem ser
revistos e aprovados pelos responsáveis pelo negócio antes do início do
desenvolvimento.
