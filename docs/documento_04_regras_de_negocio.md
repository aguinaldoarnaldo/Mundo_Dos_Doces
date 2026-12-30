# Documento 04 --- Regras de Negócio Detalhadas

**Projeto:** Plataforma de comércio eletrónico de bolos, gelados gourmet
e outros alimentos\
**Fase:** 4 --- Especificação das regras de negócio\
**Estado:** Proposta para validação\
**Versão:** 1.0\
**Data:** 17 de novembro de 2026

------------------------------------------------------------------------

## 1. Objetivo

Este documento define as regras de negócio que deverão orientar o
funcionamento da plataforma, desde a apresentação dos produtos até à
conclusão das encomendas, pagamentos e entregas.

As regras aqui descritas são uma **proposta inicial**. Sempre que uma
decisão comercial ainda não tenha sido confirmada, a regra é
identificada como pendente. Não se deve transformar uma proposta em
comportamento definitivo do sistema sem aprovação do responsável pelo
negócio.

## 2. Âmbito e pressupostos

A plataforma permitirá apresentar e vender bolos, gelados gourmet,
doces, salgados, bebidas e outros produtos alimentares.

Para facilitar a definição do MVP, este documento considera
provisoriamente:

-   Uma operação inicial centralizada, com um único negócio ou operador
    principal.
-   Uma aplicação Web responsiva.
-   Produtos disponíveis para venda imediata e produtos preparados por
    encomenda.
-   Entrega ao cliente e/ou levantamento, conforme as opções que o
    negócio vier a disponibilizar.
-   Gestão administrativa das encomendas e do catálogo.

**Importante:** ainda é necessário decidir se o produto será uma loja
própria, um marketplace com vários vendedores ou uma loja própria
preparada para evoluir para marketplace. As regras relativas a
vendedores externos, comissões e separação de operações dependem dessa
decisão.

## 3. Convenções

Cada regra possui:

-   **ID:** identificador único.
-   **Prioridade:** `MVP`, `Pós-MVP` ou `A decidir`.
-   **Estado:** `Proposta`, `Pendente de decisão` ou `A validar`.
-   **Regra:** comportamento que o sistema deverá respeitar.

As prioridades são recomendações iniciais e devem ser confirmadas
durante a validação do âmbito.

------------------------------------------------------------------------

## 4. Regras de preços e valores

### RB-001 --- Preço obrigatório para produtos publicados

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   Todo produto disponível para compra direta deve possuir um preço
    válido e superior ou igual a zero.
-   Um produto sem preço definido não pode ser adicionado ao carrinho
    nem comprado diretamente.
-   Produtos personalizados que dependam de avaliação podem apresentar a
    indicação "Sob orçamento", em vez de um preço final.

### RB-002 --- Moeda da operação

-   **Prioridade:** MVP
-   **Estado:** Pendente de decisão
-   A moeda de apresentação e cobrança deve ser definida antes da
    implementação do checkout.
-   Se o mercado inicial for Angola, recomenda-se avaliar o uso do
    kwanza (AOA), confirmando também os requisitos dos prestadores de
    pagamento escolhidos.
-   Todos os valores devem ser armazenados e calculados com precisão
    decimal adequada, evitando operações monetárias com números de ponto
    flutuante sem controlo de arredondamento.

### RB-003 --- Total da encomenda

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   O total deve ser calculado com base em:
    -   Soma dos preços dos itens multiplicados pelas respetivas
        quantidades;
    -   Descontos aplicáveis e válidos;
    -   Taxa de entrega, quando aplicável;
    -   Outros encargos previamente apresentados ao cliente.
-   O cliente deve visualizar o resumo do valor antes de confirmar a
    encomenda.

### RB-004 --- Registo do preço no momento da compra

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   Ao criar a encomenda, o sistema deve guardar uma cópia do nome,
    variante, preço unitário, quantidade e demais características
    relevantes de cada item.
-   Alterações posteriores ao catálogo não podem modificar o valor
    histórico de uma encomenda já criada.

### RB-005 --- Revalidação de preços no checkout

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   Antes da confirmação da encomenda, o sistema deve verificar se os
    preços do carrinho continuam válidos.
-   Se um preço tiver mudado, o cliente deve ser informado e confirmar
    novamente o novo total.
-   O sistema não deve concluir silenciosamente uma compra com um valor
    diferente daquele que foi apresentado ao cliente.

### RB-006 --- Descontos e promoções

-   **Prioridade:** Pós-MVP
-   **Estado:** Proposta
-   Cada promoção deverá ter condições claras, período de validade,
    produtos elegíveis e limites de utilização.
-   O sistema deve impedir a aplicação de promoções expiradas ou
    incompatíveis.
-   A possibilidade de acumular descontos deve ser definida pelo
    administrador.

### RB-007 --- Arredondamento

-   **Prioridade:** MVP
-   **Estado:** A validar
-   O sistema deve aplicar uma regra única e consistente de
    arredondamento monetário.
-   A regra deve ser compatível com a moeda e com o prestador de
    pagamento escolhido.

------------------------------------------------------------------------

## 5. Regras de produtos, variantes e personalização

### RB-008 --- Informação mínima do produto

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   Um produto publicado deve possuir, no mínimo:
    -   Nome;
    -   Descrição;
    -   Categoria;
    -   Imagem ou indicação visual adequada;
    -   Estado de disponibilidade;
    -   Preço ou indicação de que depende de orçamento.
-   Informações adicionais, como ingredientes, alergénios, conservação e
    prazo de validade, devem ser registadas sempre que sejam relevantes
    para o produto.

### RB-009 --- Variantes de produto

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   Um produto pode possuir variantes, como tamanho, peso, sabor,
    recheio ou embalagem.
-   Cada variante pode ter preço, disponibilidade e limites próprios.
-   O cliente deve selecionar as opções obrigatórias antes de adicionar
    o produto ao carrinho.

### RB-010 --- Produtos personalizados

-   **Prioridade:** MVP
-   **Estado:** Pendente de decisão
-   Bolos e outros produtos personalizados podem seguir um fluxo de
    pedido de orçamento, em vez de compra imediata.
-   O formulário de personalização poderá recolher tamanho, sabor,
    recheio, cobertura, tema, texto a colocar no bolo, data pretendida e
    observações.
-   O sistema deve distinguir um pedido de orçamento de uma encomenda
    confirmada.
-   O preço final só deve ser apresentado como confirmado depois da
    avaliação e aceitação pelo operador.

### RB-011 --- Prazo mínimo para produtos personalizados

-   **Prioridade:** MVP
-   **Estado:** Pendente de decisão
-   O negócio deve definir, por produto ou categoria, o prazo mínimo
    necessário para preparação.
-   O sistema deve impedir ou sinalizar datas que não respeitem esse
    prazo.
-   Exceções só poderão ser aceites por um operador autorizado.

### RB-012 --- Aprovação de orçamento

-   **Prioridade:** MVP, se existir personalização por orçamento
-   **Estado:** Proposta
-   Um orçamento deve possuir validade definida.
-   O cliente deve aceitar expressamente o preço e as condições antes de
    o pedido passar a encomenda confirmada.
-   Um orçamento expirado não pode ser aceite sem nova validação do
    operador.

### RB-013 --- Alterações a pedidos personalizados

-   **Prioridade:** MVP
-   **Estado:** Pendente de decisão
-   O negócio deve definir até que momento o cliente pode solicitar
    alterações.
-   Alterações que afetem preço, materiais ou prazo devem ser
    reavaliadas e aceites pelo cliente.
-   Depois de iniciada a produção, alterações podem deixar de ser
    permitidas ou exigir novo orçamento.

### RB-014 --- Informação alimentar

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   O responsável pelo produto deve fornecer informação correta sobre
    ingredientes, alergénios conhecidos, condições de conservação e
    outras advertências relevantes.
-   A plataforma deve apresentar essa informação de forma acessível
    quando estiver disponível.
-   A plataforma não deve inventar nem inferir ingredientes ou garantias
    de ausência de alergénios.
-   A informação publicada deve ser validada pelo responsável pelo
    produto e revista sempre que a receita ou fornecedor mude.

------------------------------------------------------------------------

## 6. Regras de disponibilidade, stock e produção

### RB-015 --- Estado de disponibilidade

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   Cada produto ou variante deve ter um estado de disponibilidade, por
    exemplo:
    -   Disponível;
    -   Indisponível;
    -   Temporariamente esgotado;
    -   Sob encomenda.
-   Produtos indisponíveis não podem ser comprados diretamente.

### RB-016 --- Produtos com stock controlado

-   **Prioridade:** MVP, se houver venda a partir de stock
-   **Estado:** Pendente de decisão
-   Para produtos controlados por stock, a quantidade disponível deve
    ser atualizada após uma venda confirmada, de acordo com o fluxo de
    pagamento definido.
-   O sistema não deve permitir que a quantidade vendida ultrapasse a
    quantidade disponível.
-   Deve ser definido se o stock é reduzido na criação da encomenda, na
    confirmação do pagamento ou na aceitação pelo operador.

### RB-017 --- Produtos preparados por encomenda

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   Produtos produzidos após a compra devem ser identificados como "Sob
    encomenda".
-   A sua disponibilidade deve considerar a capacidade de produção e o
    prazo necessário, não apenas uma quantidade física em stock.
-   O operador deve poder aceitar ou rejeitar uma encomenda quando a
    capacidade de produção não permitir cumprir o pedido.

### RB-018 --- Reserva temporária de stock

-   **Prioridade:** Pós-MVP
-   **Estado:** Proposta
-   Se o negócio optar por reservar stock durante o checkout, a reserva
    deve ter um prazo de expiração.
-   Quando o prazo terminar sem conclusão do processo, a quantidade
    reservada deve regressar à disponibilidade.
-   O prazo e o evento que confirma a reserva devem ser definidos antes
    da implementação.

### RB-019 --- Datas e horários de preparação

-   **Prioridade:** MVP
-   **Estado:** Pendente de decisão
-   Quando um produto depender de preparação para uma data específica, o
    sistema deve recolher a data e, se necessário, a janela horária
    pretendida.
-   O sistema deve considerar horários de funcionamento, dias sem
    produção e capacidade diária, caso esses dados sejam configurados.
-   Uma data solicitada pelo cliente só é considerada confirmada quando
    o sistema ou operador a validar.

------------------------------------------------------------------------

## 7. Regras do carrinho e checkout

### RB-020 --- Carrinho associado ao cliente ou sessão

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   O carrinho deve manter os itens selecionados durante a navegação.
-   Se for permitida compra como convidado, o carrinho pode ser
    associado temporariamente à sessão do navegador.
-   A política de recuperação do carrinho após autenticação deve ser
    definida.

### RB-021 --- Quantidades válidas

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   A quantidade de cada item deve ser um número inteiro positivo, salvo
    produtos vendidos por peso ou medida, caso essa modalidade seja
    aprovada.
-   O sistema deve respeitar limites mínimos e máximos configurados para
    cada produto.

### RB-022 --- Revalidação antes da confirmação

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   No checkout, o sistema deve revalidar preço, disponibilidade,
    variantes, quantidade e condições de entrega.
-   Se algum item já não estiver disponível, o cliente deve poder
    corrigir o carrinho antes de concluir.

### RB-023 --- Confirmação explícita

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   A encomenda só deve ser criada depois de o cliente confirmar o
    resumo final e as condições relevantes.
-   O botão de confirmação deve evitar submissões acidentais e
    duplicadas.

### RB-024 --- Prevenção de encomendas duplicadas

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   Repetições da mesma submissão causadas por cliques múltiplos,
    atualização da página ou falhas de rede não devem criar encomendas
    duplicadas.
-   A implementação deve usar um mecanismo de idempotência ou controlo
    equivalente.

### RB-025 --- Dados de contacto e entrega

-   **Prioridade:** MVP
-   **Estado:** Pendente de decisão
-   Antes de confirmar, o cliente deve fornecer os dados necessários
    para o método escolhido: entrega ou levantamento.
-   Para entrega, devem ser recolhidos endereço, contacto e instruções
    úteis.
-   Para levantamento, devem ser apresentados local e horário
    aplicáveis.

------------------------------------------------------------------------

## 8. Regras de encomendas e estados

### RB-026 --- Identificador único

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   Cada encomenda deve receber um identificador único e não
    reutilizável.
-   O identificador deve ser apresentado ao cliente e usado no
    atendimento e na administração.

### RB-027 --- Estados da encomenda

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   Recomenda-se o seguinte conjunto inicial de estados:
    -   `PENDENTE_CONFIRMACAO`;
    -   `AGUARDANDO_PAGAMENTO`;
    -   `CONFIRMADA`;
    -   `EM_PREPARACAO`;
    -   `PRONTA`;
    -   `EM_ENTREGA`;
    -   `CONCLUIDA`;
    -   `CANCELADA`;
    -   `REJEITADA`.
-   Os estados finais e as transições permitidas devem ser validados com
    o processo real do negócio.

### RB-028 --- Transições válidas

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   Uma encomenda só pode avançar para um estado permitido a partir do
    estado atual.
-   O sistema deve impedir transições incoerentes, como marcar uma
    encomenda cancelada como em preparação sem reabertura autorizada.
-   Cada alteração deve registar utilizador, data/hora, estado anterior
    e novo estado.

### RB-029 --- Separação entre estado da encomenda e estado do pagamento

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   O estado operacional da encomenda deve ser independente do estado do
    pagamento.
-   Estados de pagamento sugeridos:
    -   `NAO_INICIADO`;
    -   `PENDENTE`;
    -   `PAGO`;
    -   `FALHOU`;
    -   `CANCELADO`;
    -   `REEMBOLSO_PENDENTE`;
    -   `REEMBOLSADO`.
-   Uma encomenda pode estar confirmada operacionalmente e ter pagamento
    pendente, se o método de pagamento e a política comercial
    permitirem.

### RB-030 --- Rejeição de encomendas

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   Um operador autorizado pode rejeitar uma encomenda quando não houver
    capacidade, produto ou condições para a executar.
-   Deve ser registado um motivo.
-   Se já tiver ocorrido pagamento, o sistema deve encaminhar o caso
    para o procedimento de reembolso aplicável.

### RB-031 --- Histórico da encomenda

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   O cliente deve poder consultar o estado atual e o histórico
    essencial da sua encomenda.
-   O histórico administrativo deve conservar as alterações relevantes
    para auditoria e atendimento.

------------------------------------------------------------------------

## 9. Regras de pagamento

### RB-032 --- Métodos de pagamento

-   **Prioridade:** MVP
-   **Estado:** Pendente de decisão
-   Os métodos possíveis a avaliar incluem pagamento por referência ou
    carteira móvel, Multicaixa Express, transferência bancária, cartão e
    pagamento na entrega.
-   A disponibilidade de cada método depende de acordos, integração
    técnica, custos e requisitos do prestador.
-   Nenhum método deve ser anunciado como disponível antes de estar
    integrado e testado.

### RB-033 --- Confirmação de pagamento

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   Um pagamento eletrónico só deve ser marcado como pago após
    confirmação fiável do prestador ou validação administrativa prevista
    no processo.
-   Uma captura de ecrã ou declaração do cliente, isoladamente, não deve
    ser tratada automaticamente como confirmação definitiva.
-   Para transferências sujeitas a conferência manual, o pagamento deve
    permanecer pendente até validação.

### RB-034 --- Pagamento na entrega

-   **Prioridade:** A decidir
-   **Estado:** Pendente de decisão
-   Se for permitido pagamento na entrega, a encomenda deve ser
    identificada como pagamento a cobrar no momento da entrega.
-   O sistema deve registar o valor a cobrar e o resultado da cobrança.
-   O negócio deve definir como são tratados pagamentos parciais,
    recusas e falta de troco.

### RB-035 --- Falha de pagamento

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   Se o pagamento falhar, o cliente deve receber uma indicação clara e
    poder tentar novamente quando permitido.
-   A falha de pagamento não deve criar múltiplas encomendas para a
    mesma tentativa.
-   O sistema deve conservar o registo técnico necessário para
    reconciliação, sem expor dados sensíveis.

### RB-036 --- Reembolsos

-   **Prioridade:** MVP
-   **Estado:** Pendente de decisão
-   O negócio deve definir motivos elegíveis, responsável pela
    aprovação, prazo, método e registo dos reembolsos.
-   O estado de reembolso deve ser acompanhado separadamente do estado
    operacional da encomenda.
-   A plataforma deve informar o cliente sobre o resultado do pedido.

------------------------------------------------------------------------

## 10. Regras de entrega e levantamento

### RB-037 --- Modalidades de recebimento

-   **Prioridade:** MVP
-   **Estado:** Pendente de decisão
-   O negócio deve decidir se disponibiliza entrega, levantamento no
    estabelecimento ou ambas as modalidades.
-   O checkout deve apresentar apenas as modalidades efetivamente
    disponíveis para a encomenda.

### RB-038 --- Zonas de entrega

-   **Prioridade:** MVP, se houver entrega
-   **Estado:** Pendente de decisão
-   As zonas atendidas devem ser configuráveis.
-   O sistema deve impedir ou sinalizar encomendas para endereços fora
    da área de serviço.
-   O negócio deve definir como valida bairros, referências e endereços
    com localização imprecisa.

### RB-039 --- Taxa de entrega

-   **Prioridade:** MVP, se houver entrega
-   **Estado:** Pendente de decisão
-   A taxa pode variar por zona, distância, valor da encomenda ou outra
    regra comercial aprovada.
-   O valor deve ser apresentado antes da confirmação.
-   Alterações à taxa depois da confirmação exigem comunicação e
    aceitação do cliente, salvo procedimento previamente acordado e
    legalmente válido.

### RB-040 --- Prazo estimado

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   O sistema deve apresentar uma estimativa de entrega ou levantamento
    quando essa informação estiver disponível.
-   Uma estimativa não deve ser apresentada como garantia absoluta, a
    menos que o negócio assuma esse compromisso.
-   A confirmação do horário deve considerar preparação, disponibilidade
    e capacidade logística.

### RB-041 --- Responsabilidade pela entrega

-   **Prioridade:** MVP
-   **Estado:** Pendente de decisão
-   Deve ficar definido se a entrega será realizada por equipa própria,
    estafeta contratado, parceiro externo ou pelo próprio cliente
    através de levantamento.
-   O sistema deve registar o responsável ou modalidade aplicável à
    encomenda.

### RB-042 --- Comprovativo de entrega

-   **Prioridade:** Pós-MVP
-   **Estado:** Proposta
-   Poderá ser registado um comprovativo de entrega, como confirmação do
    cliente, nome de quem recebeu ou observação do entregador.
-   O tipo de comprovativo e os dados recolhidos devem respeitar a
    privacidade.
-   Rastreamento GPS em tempo real não é considerado requisito do MVP,
    salvo decisão expressa em contrário.

### RB-043 --- Entrega não concluída

-   **Prioridade:** MVP
-   **Estado:** Pendente de decisão
-   O negócio deve definir o procedimento quando o cliente não estiver
    disponível, o endereço estiver incorreto ou a entrega não puder ser
    realizada.
-   O sistema deve permitir registar a ocorrência, o motivo e a decisão
    tomada: nova tentativa, levantamento, cancelamento ou outra solução
    aprovada.

------------------------------------------------------------------------

## 11. Cancelamentos, devoluções e reclamações

### RB-044 --- Pedido de cancelamento

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   O cliente pode solicitar o cancelamento através dos canais
    disponibilizados.
-   O pedido não significa cancelamento automático: deve ser avaliado
    segundo o estado da encomenda e a política aprovada.
-   O sistema deve registar a data, o motivo e a decisão.

### RB-045 --- Cancelamento antes da produção

-   **Prioridade:** MVP
-   **Estado:** Pendente de decisão
-   O negócio deve definir em que condições uma encomenda pode ser
    cancelada antes do início da preparação.
-   Quando o cancelamento for aceite, o sistema deve atualizar os
    estados operacional e financeiro de forma coerente.

### RB-046 --- Produtos personalizados ou perecíveis

-   **Prioridade:** MVP
-   **Estado:** A validar
-   As condições de cancelamento, devolução ou reembolso de produtos
    personalizados e perecíveis devem ser definidas de forma clara antes
    da compra.
-   A política deve ser validada à luz das normas de proteção do
    consumidor e demais regras aplicáveis no mercado de operação.
-   Não se deve presumir que todos os produtos personalizados ou
    perecíveis estão automaticamente excluídos de qualquer solução ou
    direito do consumidor.

### RB-047 --- Reclamações e problemas com a encomenda

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   O cliente deve ter um canal para comunicar problemas, como produto
    incorreto, atraso, embalagem danificada ou qualidade insatisfatória.
-   Cada ocorrência deve receber um registo, estado de tratamento e
    responsável.
-   A solução deve ser documentada: esclarecimento, substituição,
    crédito, reembolso ou outra medida aprovada.

------------------------------------------------------------------------

## 12. Utilizadores, permissões e administração

### RB-048 --- Acesso por função

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   O acesso às funcionalidades deve depender da função atribuída ao
    utilizador.
-   Um cliente só pode consultar e gerir os seus próprios dados e
    encomendas.
-   Um operador só pode executar as tarefas operacionais que lhe forem
    autorizadas.
-   O administrador pode gerir configurações e permissões, de acordo com
    a política de segurança.

### RB-049 --- Proteção de operações administrativas

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   Ações sensíveis, como alterar preços, cancelar encomendas, aprovar
    reembolsos ou gerir utilizadores, devem exigir autenticação e
    autorização adequadas.
-   Operações críticas devem ficar registadas num histórico de
    auditoria.

### RB-050 --- Dados do cliente

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   A plataforma deve recolher apenas os dados necessários para conta,
    compra, pagamento, entrega e atendimento.
-   O acesso aos dados deve ser limitado a utilizadores que necessitem
    deles para executar as suas funções.
-   Devem ser definidos procedimentos para pedidos de correção, consulta
    ou eliminação de dados, respeitando as obrigações legais aplicáveis.

### RB-051 --- Conta obrigatória ou compra como convidado

-   **Prioridade:** A decidir
-   **Estado:** Pendente de decisão
-   O negócio deve decidir se o cliente precisa de criar conta ou se
    pode finalizar a compra como convidado.
-   Se existir compra como convidado, devem ser definidos os mecanismos
    para consultar a encomenda e receber notificações com segurança.

------------------------------------------------------------------------

## 13. Notificações e comunicação

### RB-052 --- Notificações de eventos importantes

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   O sistema deve poder notificar o cliente sobre eventos relevantes,
    como:
    -   Encomenda recebida;
    -   Encomenda confirmada ou rejeitada;
    -   Pagamento confirmado ou com falha;
    -   Início ou conclusão da preparação;
    -   Saída para entrega;
    -   Encomenda concluída ou cancelada.
-   Os canais disponíveis --- e-mail, SMS, WhatsApp ou notificações na
    plataforma --- dependem de decisão e integração.

### RB-053 --- Mensagens claras

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   As mensagens devem indicar o que aconteceu e, quando aplicável, a
    ação que o cliente deve tomar.
-   Não devem afirmar que o pagamento foi recebido ou que a entrega foi
    concluída sem confirmação correspondente.

### RB-054 --- Preferências de comunicação

-   **Prioridade:** Pós-MVP
-   **Estado:** Proposta
-   O cliente poderá gerir preferências de comunicação não essenciais,
    respeitando as mensagens necessárias à execução da encomenda e as
    regras legais aplicáveis.

------------------------------------------------------------------------

## 14. Avaliações, cupões e marketplace

### RB-055 --- Avaliações de produtos

-   **Prioridade:** Pós-MVP
-   **Estado:** Proposta
-   Se forem ativadas avaliações, apenas clientes com uma encomenda
    concluída do produto deverão poder publicar uma avaliação
    verificada.
-   O negócio deve definir regras de moderação, denúncia e remoção de
    conteúdo abusivo ou enganador.

### RB-056 --- Cupões

-   **Prioridade:** Pós-MVP
-   **Estado:** Proposta
-   Cada cupão deve possuir código, validade, condições, limite de
    utilização e âmbito de aplicação.
-   O sistema deve validar todas as condições no checkout.

### RB-057 --- Vários vendedores

-   **Prioridade:** A decidir
-   **Estado:** Pendente de decisão
-   Se a plataforma for marketplace, cada vendedor deverá ter um perfil
    próprio e acesso apenas aos seus produtos e encomendas autorizadas.
-   Deve ser definido se uma compra pode conter produtos de vários
    vendedores ou se o checkout gera encomendas separadas.
-   A divisão de pagamentos, entregas, comissões, reembolsos e
    responsabilidades deve ser especificada antes de implementar o
    marketplace.

### RB-058 --- Comissões e liquidação de vendedores

-   **Prioridade:** Pós-MVP, se houver marketplace
-   **Estado:** Pendente de decisão
-   A plataforma deverá definir a comissão por vendedor ou categoria, o
    momento de cálculo, os ajustes por reembolso e o calendário de
    liquidação.
-   Estas regras não se aplicam a uma loja própria sem vendedores
    externos.

------------------------------------------------------------------------

## 15. Segurança, integridade e auditoria

### RB-059 --- Registo de operações críticas

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   O sistema deve manter registos das operações críticas, incluindo
    alterações de preço, stock, permissões, estados de encomenda e
    decisões de reembolso.
-   Os registos devem permitir identificar quem realizou a ação e
    quando.

### RB-060 --- Proteção de credenciais e pagamentos

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   As credenciais dos utilizadores devem ser armazenadas com mecanismos
    seguros de hashing.
-   Dados de cartão ou credenciais de pagamento não devem ser
    armazenados diretamente pela plataforma, salvo se existir uma
    arquitetura e certificação adequadas.
-   Sempre que possível, o processamento deve ser delegado a prestadores
    de pagamento apropriados.

### RB-061 --- Consistência dos dados

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   A criação de encomendas, atualização de stock e registo de
    pagamentos devem ser implementados de modo a evitar estados parciais
    ou contraditórios.
-   Falhas devem poder ser detetadas e reconciliadas.

### RB-062 --- Acesso e sessões

-   **Prioridade:** MVP
-   **Estado:** Proposta
-   A plataforma deve proteger sessões, limitar tentativas abusivas de
    autenticação e permitir terminar sessões.
-   As permissões devem ser verificadas no servidor, não apenas na
    interface.

------------------------------------------------------------------------

## 16. Casos limite que devem ser tratados

O sistema deverá prever, pelo menos, os seguintes cenários:

1.  O preço de um produto muda enquanto o produto está no carrinho.
2.  O último exemplar é comprado por dois clientes quase ao mesmo tempo.
3.  O cliente atualiza a página depois de carregar em "Confirmar
    encomenda".
4.  O prestador de pagamento demora a responder ou envia uma confirmação
    repetida.
5.  O pagamento é confirmado, mas a atualização da encomenda falha
    temporariamente.
6.  O cliente solicita um produto personalizado para uma data sem
    capacidade de produção.
7.  O operador rejeita uma encomenda que já foi paga.
8.  O endereço fornecido está fora da zona de entrega.
9.  O entregador não consegue contactar o cliente.
10. Um produto fica indisponível depois de ser adicionado ao carrinho.
11. O cliente tenta cancelar quando a produção já começou.
12. Um administrador altera o preço enquanto outro operador está a
    processar uma encomenda.
13. Uma notificação não é entregue.
14. O cliente submete várias vezes o mesmo pedido de orçamento.

Para cada caso, a implementação deve preservar a integridade dos dados,
informar o utilizador e permitir intervenção administrativa quando
necessária.

------------------------------------------------------------------------

## 17. Critérios de aceitação das regras do MVP

Antes de considerar esta fase aprovada, deve ser possível confirmar que:

-   [ ] Cada produto publicado tem informação mínima e preço ou
    indicação de orçamento.
-   [ ] O carrinho e o checkout revalidam preço e disponibilidade.
-   [ ] O total da encomenda é apresentado antes da confirmação.
-   [ ] Uma submissão repetida não cria encomendas duplicadas.
-   [ ] Cada encomenda possui identificador único e histórico de
    estados.
-   [ ] Os estados da encomenda e do pagamento são independentes.
-   [ ] O sistema não marca pagamentos como recebidos sem confirmação
    válida.
-   [ ] As regras de stock ou produção sob encomenda estão definidas.
-   [ ] As modalidades, zonas, taxas e responsabilidades de entrega
    estão definidas, se houver entrega.
-   [ ] As condições de cancelamento e tratamento de reclamações estão
    documentadas.
-   [ ] As permissões de cliente, operador e administrador estão
    definidas.
-   [ ] As operações críticas deixam registo de auditoria.
-   [ ] A informação sobre ingredientes, alergénios e conservação é
    fornecida e validada pelo responsável pelo produto, quando
    aplicável.

------------------------------------------------------------------------

## 18. Decisões pendentes a aprovar

As seguintes decisões têm impacto direto no modelo de dados, arquitetura
e experiência de compra.

  -----------------------------------------------------------------------
  ID                Decisão           Opções a          Impacto
                                      considerar        
  ----------------- ----------------- ----------------- -----------------
  D-001             Modelo de negócio Loja própria;     Muito alto
                                      marketplace; loja 
                                      própria com       
                                      evolução futura   

  D-002             Mercado inicial   Luanda; outras    Alto
                                      regiões; outro    
                                      mercado           

  D-003             Moeda             AOA ou outra      Alto
                                      moeda aplicável   

  D-004             Pagamentos        Métodos           Muito alto
                                      suportados pelos  
                                      prestadores       
                                      disponíveis       

  D-005             Entrega           Equipa própria;   Muito alto
                                      parceiro;         
                                      levantamento;     
                                      combinação        

  D-006             Preço de entrega  Por zona;         Alto
                                      distância; valor; 
                                      taxa fixa         

  D-007             Conta de cliente  Obrigatória;      Médio
                                      compra como       
                                      convidado         

  D-008             Personalização    Compra direta;    Alto
                                      pedido de         
                                      orçamento; ambos  

  D-009             Produção          Stock; sob        Muito alto
                                      encomenda; modelo 
                                      misto             

  D-010             Agendamento       Datas e janelas   Alto
                                      horárias; sem     
                                      agendamento       

  D-011             Cancelamentos     Prazos e          Alto
                                      condições por     
                                      estado/tipo de    
                                      produto           

  D-012             Notificações      E-mail; SMS;      Médio
                                      WhatsApp;         
                                      notificações      
                                      internas          

  D-013             Avaliações e      No MVP ou numa    Baixo
                    cupões            fase posterior    

  D-014             Vendedores        Sim; não; numa    Muito alto
                    externos          fase futura       
  -----------------------------------------------------------------------

### Recomendações provisórias para o MVP

Para reduzir complexidade, recomenda-se avaliar o seguinte ponto de
partida:

1.  Começar como loja própria, sem vendedores externos.
2.  Lançar numa área geográfica limitada.
3.  Trabalhar com um conjunto pequeno de métodos de pagamento
    efetivamente disponíveis.
4.  Definir claramente entrega e/ou levantamento antes de abrir as
    vendas.
5.  Permitir produtos de preço fixo e tratar produtos personalizados por
    pedido de orçamento.
6.  Implementar primeiro os estados essenciais de encomenda e pagamento.
7.  Deixar avaliações, cupões, comissões e rastreamento GPS para fases
    posteriores.

Estas recomendações não substituem a decisão do responsável pelo
negócio.

------------------------------------------------------------------------

## 19. Processo de validação e aprovação

A validação deverá ocorrer nesta ordem:

1.  O responsável pelo negócio revê as regras e assinala as que não
    correspondem à operação pretendida.
2.  São tomadas as decisões pendentes da secção 18.
3.  As regras aprovadas são convertidas em requisitos funcionais e
    critérios de aceitação.
4.  Os fluxos de encomenda, pagamento, preparação e entrega são revistos
    em conjunto.
5.  As regras são atualizadas e recebem um estado de aprovação.
6.  Só depois desta validação devem ser consolidados o modelo de dados e
    a arquitetura detalhada.

### Registo de aprovação

  Elemento                         Preenchimento
  -------------------------------- ---------------
  Responsável pela aprovação       A definir
  Data de aprovação                A definir
  Versão aprovada                  A definir
  Regras aprovadas                 A preencher
  Regras rejeitadas ou alteradas   A preencher
  Observações                      A preencher

------------------------------------------------------------------------

## 20. Próxima fase

Depois da aprovação das regras de negócio, a próxima etapa recomendada
é:

**FASE 5 --- Modelo Entidade-Relacionamento (MER) e estrutura da base de
dados**

Nesta fase serão definidos:

-   Entidades e respetivos atributos;
-   Chaves primárias e estrangeiras;
-   Relações e cardinalidades;
-   Restrições e regras de integridade;
-   Modelo lógico da base de dados;
-   Diagrama ER em Mermaid ou PlantUML;
-   Mapeamento entre requisitos, casos de uso e tabelas.

O modelo de dados deverá refletir as decisões aprovadas sobre loja
própria ou marketplace, stock, personalização, pagamentos e entregas.
