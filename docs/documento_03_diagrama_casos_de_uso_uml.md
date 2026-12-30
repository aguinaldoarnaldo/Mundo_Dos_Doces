# Documento 03 --- Diagrama de Casos de Uso UML

## Plataforma de comércio eletrónico de bolos, gelados gourmet e outros alimentos

**Versão:** 0.1 --- Rascunho para validação\
**Data:** 17 de novembro de 2026\
**Estado:** Pendente de validação do modelo de negócio\
**Documentos relacionados:** - Documento 01 --- Levantamento de
Requisitos - Documento 02 --- Especificação dos Casos de Uso

------------------------------------------------------------------------

## 1. Objetivo

Este documento apresenta a representação visual dos principais atores e
casos de uso da plataforma, utilizando a notação UML (Unified Modeling
Language).

O diagrama ajuda a compreender: - Quem utiliza o sistema. - Que
funcionalidades cada ator pode executar. - Quais funcionalidades
dependem de outras. - Qual é o limite entre as responsabilidades dos
utilizadores e as funcionalidades internas da plataforma.

Os diagramas são disponibilizados em código PlantUML para que possam ser
renderizados e posteriormente exportados como imagens.

## 2. Atores identificados

  -----------------------------------------------------------------------
  Ator                    Descrição               Principais interações
  ----------------------- ----------------------- -----------------------
  Visitante               Pessoa que ainda não    Consultar catálogo,
                          iniciou sessão          pesquisar produtos,
                                                  consultar detalhes e
                                                  criar conta

  Cliente                 Utilizador que realiza  Gerir carrinho,
                          compras                 finalizar compras e
                                                  acompanhar encomendas

  Vendedor/Operador       Responsável por         Gerir produtos e
                          produtos e preparação   processar encomendas
                          de encomendas           atribuídas

  Administrador           Responsável pela gestão Gerir utilizadores,
                          global                  vendedores, categorias,
                                                  encomendas e
                                                  configurações

  Entregador              Responsável por         Consultar entregas
                          executar entregas       atribuídas e atualizar
                                                  o estado da entrega
  -----------------------------------------------------------------------

**Atenção:** Vendedor e Entregador são atores previstos na visão de
evolução. A sua inclusão no MVP depende da decisão sobre o modelo
operacional.

## 3. Diagrama geral de casos de uso

O diagrama seguinte apresenta uma visão global dos atores e das
funcionalidades principais.

``` plantuml
@startuml
left to right direction
skinparam packageStyle rectangle
skinparam shadowing false

actor Visitante
actor Cliente
actor "Vendedor / Operador" as Vendedor
actor Administrador
actor Entregador

rectangle "Plataforma de Comércio Alimentar" {
  usecase "Criar conta" as UC001
  usecase "Iniciar sessão" as UC002
  usecase "Consultar catálogo" as UC007
  usecase "Pesquisar produtos" as UC008
  usecase "Filtrar produtos" as UC009
  usecase "Consultar detalhes\ndo produto" as UC010

  usecase "Gerir carrinho" as UCCart
  usecase "Adicionar produto" as UC015
  usecase "Atualizar quantidade" as UC016
  usecase "Remover produto" as UC017
  usecase "Finalizar compra" as UC018
  usecase "Validar carrinho" as UCValCart
  usecase "Calcular total" as UCTotal
  usecase "Validar disponibilidade" as UCStock
  usecase "Registar encomenda" as UCOrder
  usecase "Selecionar pagamento" as UC019
  usecase "Consultar histórico" as UC021
  usecase "Consultar estado\nda encomenda" as UC022

  usecase "Gerir produtos" as UCProducts
  usecase "Criar produto" as UC011
  usecase "Editar produto" as UC012
  usecase "Desativar produto" as UC013
  usecase "Processar encomendas" as UCProcess
  usecase "Consultar encomendas" as UC023
  usecase "Aceitar encomenda" as UC024
  usecase "Rejeitar encomenda" as UC025
  usecase "Atualizar estado" as UC026

  usecase "Gerir utilizadores" as UC006
  usecase "Gerir categorias" as UC014
  usecase "Gerir vendedores" as UC034
  usecase "Consultar relatórios" as UC036
  usecase "Configurar entregas" as UC037
  usecase "Configurar pagamentos" as UC038
  usecase "Gerir todas as encomendas" as UC027

  usecase "Consultar entregas atribuídas" as UC029
  usecase "Atualizar estado da entrega" as UC031
  usecase "Confirmar entrega" as UC032

  usecase "Processar pagamento online" as UCPayment
  usecase "Notificar cliente" as UCNotify
}

Visitante --> UC007
Visitante --> UC008
Visitante --> UC009
Visitante --> UC010
Visitante --> UC001

Cliente --> UC002
Cliente --> UC007
Cliente --> UC008
Cliente --> UC009
Cliente --> UC010
Cliente --> UCCart
Cliente --> UC018
Cliente --> UC019
Cliente --> UC021
Cliente --> UC022

UCCart .> UC015 : <<include>>
UCCart .> UC016 : <<include>>
UCCart .> UC017 : <<include>>

Vendedor --> UC002
Vendedor --> UCProducts
Vendedor --> UCProcess

UCProducts .> UC011 : <<include>>
UCProducts .> UC012 : <<include>>
UCProducts .> UC013 : <<include>>

UCProcess .> UC023 : <<include>>
UCProcess .> UC024 : <<include>>
UCProcess .> UC025 : <<include>>
UCProcess .> UC026 : <<include>>

Administrador --> UC002
Administrador --> UC006
Administrador --> UC014
Administrador --> UC034
Administrador --> UC027
Administrador --> UC036
Administrador --> UC037
Administrador --> UC038
Administrador --> UCProducts

Entregador --> UC002
Entregador --> UC029
Entregador --> UC031
Entregador --> UC032

UC018 .> UCValCart : <<include>>
UC018 .> UCTotal : <<include>>
UC018 .> UCStock : <<include>>
UC018 .> UCOrder : <<include>>
UCPayment .> UC018 : <<extend>>
UCNotify .> UC026 : <<extend>>
UCNotify .> UC031 : <<extend>>

@enduml
```

## 4. Diagramas por módulo

Para facilitar a leitura e a manutenção, os casos de uso também são
separados por módulo. Estes diagramas são complementares ao diagrama
geral.

### 4.1 Autenticação e gestão de contas

``` plantuml
@startuml
left to right direction
skinparam shadowing false

actor Visitante
actor Cliente
actor "Vendedor / Operador" as Vendedor
actor Administrador
actor Entregador

rectangle "Autenticação e Contas" {
  usecase "Criar conta" as UC001
  usecase "Iniciar sessão" as UC002
  usecase "Terminar sessão" as UC003
  usecase "Recuperar palavra-passe" as UC004
  usecase "Atualizar perfil" as UC005
  usecase "Gerir utilizadores" as UC006
}

Visitante --> UC001
Cliente --> UC002
Cliente --> UC003
Cliente --> UC004
Cliente --> UC005
Vendedor --> UC002
Vendedor --> UC003
Vendedor --> UC004
Administrador --> UC002
Administrador --> UC003
Administrador --> UC004
Administrador --> UC006
Entregador --> UC002
Entregador --> UC003
Entregador --> UC004
@enduml
```

### 4.2 Catálogo e gestão de produtos

``` plantuml
@startuml
left to right direction
skinparam shadowing false

actor Visitante
actor Cliente
actor "Vendedor / Operador" as Vendedor
actor Administrador

rectangle "Catálogo e Produtos" {
  usecase "Consultar catálogo" as UC007
  usecase "Pesquisar produtos" as UC008
  usecase "Filtrar produtos" as UC009
  usecase "Consultar detalhes" as UC010
  usecase "Criar produto" as UC011
  usecase "Editar produto" as UC012
  usecase "Desativar produto" as UC013
  usecase "Gerir categorias" as UC014
}

Visitante --> UC007
Visitante --> UC008
Visitante --> UC009
Visitante --> UC010
Cliente --> UC007
Cliente --> UC008
Cliente --> UC009
Cliente --> UC010
Vendedor --> UC011
Vendedor --> UC012
Vendedor --> UC013
Administrador --> UC011
Administrador --> UC012
Administrador --> UC013
Administrador --> UC014
@enduml
```

### 4.3 Carrinho, compra e encomendas do cliente

``` plantuml
@startuml
left to right direction
skinparam shadowing false

actor Cliente

rectangle "Compras e Encomendas" {
  usecase "Adicionar produto ao carrinho" as UC015
  usecase "Atualizar quantidade" as UC016
  usecase "Remover produto" as UC017
  usecase "Finalizar compra" as UC018
  usecase "Selecionar pagamento" as UC019
  usecase "Validar carrinho" as UCValCart
  usecase "Calcular total" as UCTotal
  usecase "Validar disponibilidade" as UCStock
  usecase "Registar encomenda" as UCOrder
  usecase "Processar pagamento online" as UCPayment
  usecase "Consultar histórico" as UC021
  usecase "Consultar estado da encomenda" as UC022
}

Cliente --> UC015
Cliente --> UC016
Cliente --> UC017
Cliente --> UC018
Cliente --> UC019
Cliente --> UC021
Cliente --> UC022

UC018 .> UCValCart : <<include>>
UC018 .> UCTotal : <<include>>
UC018 .> UCStock : <<include>>
UC018 .> UCOrder : <<include>>
UCPayment .> UC018 : <<extend>>
@enduml
```

### 4.4 Operação do vendedor

``` plantuml
@startuml
left to right direction
skinparam shadowing false

actor "Vendedor / Operador" as Vendedor
actor Administrador

rectangle "Operação do Vendedor" {
  usecase "Consultar encomendas recebidas" as UC023
  usecase "Aceitar encomenda" as UC024
  usecase "Rejeitar encomenda" as UC025
  usecase "Atualizar estado de preparação" as UC026
  usecase "Notificar cliente" as UCNotify
}

Vendedor --> UC023
Vendedor --> UC024
Vendedor --> UC025
Vendedor --> UC026
Administrador --> UC023
Administrador --> UC026

UCNotify .> UC026 : <<extend>>
@enduml
```

### 4.5 Administração

``` plantuml
@startuml
left to right direction
skinparam shadowing false

actor Administrador

rectangle "Administração" {
  usecase "Consultar dashboard" as UC033
  usecase "Gerir vendedores" as UC034
  usecase "Gerir clientes" as UC035
  usecase "Consultar relatórios de vendas" as UC036
  usecase "Configurar zonas e taxas de entrega" as UC037
  usecase "Configurar métodos de pagamento" as UC038
  usecase "Gerir todas as encomendas" as UC027
  usecase "Gerir categorias" as UC014
  usecase "Gerir utilizadores" as UC006
}

Administrador --> UC033
Administrador --> UC034
Administrador --> UC035
Administrador --> UC036
Administrador --> UC037
Administrador --> UC038
Administrador --> UC027
Administrador --> UC014
Administrador --> UC006
@enduml
```

### 4.6 Entregas

``` plantuml
@startuml
left to right direction
skinparam shadowing false

actor Entregador

rectangle "Gestão de Entregas" {
  usecase "Consultar entregas atribuídas" as UC029
  usecase "Aceitar entrega" as UC030
  usecase "Atualizar estado da entrega" as UC031
  usecase "Confirmar entrega" as UC032
  usecase "Notificar cliente" as UCNotify
}

Entregador --> UC029
Entregador --> UC030
Entregador --> UC031
Entregador --> UC032
UCNotify .> UC031 : <<extend>>
@enduml
```

## 5. Interpretação das relações UML

### 5.1 Associação

Uma linha entre um ator e um caso de uso indica que o ator participa
naquela funcionalidade.

Exemplo: o Cliente está associado a "Finalizar compra".

### 5.2 `<<include>>`

Indica que um caso de uso inclui obrigatoriamente o comportamento de
outro caso de uso.

Exemplo: "Finalizar compra" inclui a validação do carrinho e da
disponibilidade dos produtos.

A seta tracejada aponta para o caso de uso incluído.

### 5.3 `<<extend>>`

Indica um comportamento opcional ou condicionado que pode estender um
caso de uso base.

Exemplo: "Processar pagamento online" só se aplica quando o cliente
escolhe um método de pagamento online e a integração está disponível.

A seta tracejada aponta para o caso de uso base.

**Nota:** as relações `include` e `extend` devem representar
dependências funcionais reais, não apenas a ordem dos passos. Algumas
atividades podem permanecer como passos internos da descrição textual,
sem se tornarem casos de uso autónomos.

## 6. Limites e pressupostos do diagrama

1.  O sistema está representado como uma única plataforma lógica.
2.  O diagrama não representa detalhes internos de implementação, como
    controladores, tabelas ou endpoints.
3.  Os pagamentos online são opcionais e dependem da integração com um
    prestador.
4.  O ator Entregador só será necessário se a plataforma gerir
    diretamente as entregas ou integrar entregadores.
5.  O ator Vendedor será necessário no MVP apenas se houver vendedores
    ou operadores com acesso próprio.
6.  O diagrama não define ainda se um carrinho pode conter produtos de
    vários vendedores.
7.  A gestão de produtos personalizados poderá exigir casos de uso
    adicionais, como "Solicitar orçamento" e "Aprovar especificações".

## 7. Decisões pendentes

  -----------------------------------------------------------------------
  ID                Questão           Consequência no   Estado
                                      diagrama          
  ----------------- ----------------- ----------------- -----------------
  UML-001           O lançamento será Confirma ou       Por decidir
                    uma loja própria  remove o ator     
                    ou marketplace?   Vendedor          
                                      independente      

  UML-002           Quem fará as      Confirma ou       Por decidir
                    entregas?         remove o ator     
                                      Entregador        

  UML-003           Haverá compra sem Acrescenta um     Por decidir
                    conta?            fluxo de compra   
                                      como convidado    

  UML-004           Quais métodos de  Ajusta o caso de  Por validar
                    pagamento serão   uso de pagamento  
                    usados?                             

  UML-005           Como serão        Pode acrescentar  Por decidir
                    tratados bolos    pedido de         
                    personalizados?   orçamento e       
                                      aprovação         

  UML-006           O carrinho poderá Afeta a           Por decidir
                    juntar produtos   finalização e     
                    de várias lojas?  divisão de        
                                      encomendas        
  -----------------------------------------------------------------------

## 8. Como renderizar os diagramas

Os blocos de código deste documento usam PlantUML. Para gerar imagens:

1.  Copiar o conteúdo de um bloco `plantuml`.
2.  Colar num editor ou renderizador PlantUML.
3.  Gerar o diagrama.
4.  Exportar em PNG, SVG ou PDF.
5.  Guardar as imagens na documentação do projeto, se necessário.

O código-fonte PlantUML deve ser mantido junto do documento para
permitir alterações futuras.

## 9. Critérios de validação

Esta fase poderá ser considerada concluída quando:

-   Todos os atores estiverem confirmados.
-   Os casos de uso do diagrama corresponderem aos requisitos aprovados.
-   As associações entre atores e funcionalidades estiverem corretas.
-   As relações `include` e `extend` tiverem sido revistas.
-   Os diagramas forem renderizados sem erros.
-   Os elementos fora do MVP estiverem claramente identificados.

## 10. Próxima fase

Depois de validar os diagramas, a próxima etapa será a **FASE 4 ---
Regras de Negócio detalhadas**.

Nessa fase vamos formalizar regras como: - Cálculo do preço e total da
encomenda. - Disponibilidade e stock dos produtos. - Encomendas de bolos
personalizados. - Cancelamentos e reembolsos. - Pagamentos. - Taxas e
zonas de entrega. - Permissões de clientes, vendedores e
administradores.

------------------------------------------------------------------------

## 11. Aprovação

  Responsável                Nome        Data        Estado
  -------------------------- ----------- ----------- ----------
  Responsável pelo negócio   A definir   A definir   Pendente
  Responsável técnico        A definir   A definir   Pendente

**Nota final:** este diagrama é uma representação preliminar baseada nos
documentos 01 e 02. Deve ser atualizado após a validação do modelo de
negócio e do âmbito definitivo do MVP.
