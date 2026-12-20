# 0004. Escritas do BFF

## Contexto

As Server Actions do web-nodu escrevem em dois lugares: o login central (auth), dono de quem entra e com que papel, e a api-nodu, dona dos dados da NODU. Uma tela de gestão de acesso pode ficar aberta enquanto a pessoa troca de empresa em outra aba, e o formulário chega ao servidor vindo do navegador, que não é confiável.

## Decisão

- Guarda de empresa: todo formulário de escrita leva a empresa da sessão no momento em que a página foi montada, em um campo oculto (`WORKSPACE_FIELD`). A action chama `staleCompany`, que exige o papel de proprietário e recusa o envio quando a empresa mudou, para uma aba antiga não gravar na empresa nova.
- Envio progressivo: o formulário usa a action diretamente (`useActionState` ou `action` do `<form>`), e cada botão de ação isolada é um formulário POST. Assim o envio funciona antes da hidratação e não põe dados na URL.
- `identityId` lido no servidor: o identificador da pessoa no login central nunca vem do navegador. A action o lê da api-nodu (a API não tem busca individual, então a pessoa sai da lista de ativas ou de arquivadas), para um formulário alterado não mudar o auth de uma pessoa e a NODU de outra.
- Ordem das escritas: o auth decide primeiro (último proprietário, o próprio acesso) e só então a api-nodu grava. A situação ativa é do login central; a NODU a recebe pelo webhook, não pela escrita.
- Meio caminho: se a api-nodu falhar depois de o auth aceitar, a mensagem diz que o login central já mudou, em vez de sugerir que nada aconteceu. Sem login no auth (`identityId` nulo), a falha segue como veio.
- Sem papel, a NODU ficaria sem painel e o auth com o papel antigo; por isso a action exige ao menos um papel marcado antes de qualquer escrita.
- Falha do auth: o timeout é de 5 s, para um auth travado não prender a tela. Recusa do auth vira erro com o código e a mensagem dele; rede, 5xx sem mensagem ou resposta fora do contrato viram `AUTH_UNAVAILABLE`. A empresa já conferida é recebida como parâmetro, sem ler a sessão dentro do cliente, para o redirect da sessão não ser engolido por quem captura erros.

## Consequências

- Toda action de escrita nova começa por `staleCompany` e lê o `identityId` no servidor.
- Duas escritas não são atômicas: o estado de meio caminho é tratado pela mensagem, e a mesma operação pode ser repetida.
- Formulários que dependem de JavaScript para postar não são aceitos na área de configuração.

## Status

Aceita (17/12/2026), registrando decisões tomadas no M01.4 ao M01.7.
