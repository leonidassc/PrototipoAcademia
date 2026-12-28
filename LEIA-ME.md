# Protótipo de sistema para academia

Demonstração com dados fictícios. Não há pagamento real nem banco de dados: tudo fica no navegador do aparelho.

## Abrir
- **Computador:** dois cliques em `index.html`. Funciona sem internet (só o WhatsApp precisa dela).
- **Celular:** pelo link publicado no GitHub Pages.

## Personalizar para cada cliente
Edite `config.js`: nome, cor, logotipo e número de WhatsApp para teste.
Se o projeto for publicado, deixe o número vazio no arquivo e preencha na tela Personalizar, porque o `config.js` fica público.

## Antes de cada apresentação
Dono > Personalizar > Restaurar demonstração. As datas voltam a partir de hoje.

## Como o código está dividido
| Pasta | Papel | Na versão definitiva |
|---|---|---|
| `js/regras` | Cálculos puros: cobrança, treino, frequência, mensagens | Serviços no Spring Boot |
| `js/dados` | Dados fictícios, gravação e operações (`servicos.js` indica o endpoint de cada uma) | API REST e banco |
| `js/telas` | Telas do aluno, do dono e componentes | Componentes React |
| `js/app.js` | Rotas, menu, eventos e modo lado a lado | React Router |
| `css` | Base, componentes e telas | Reaproveitável |

Login, permissões e proteção de dados pessoais não existem aqui e precisam ser feitos na versão definitiva.
