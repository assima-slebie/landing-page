# Landing page — Direção Autêntica

MVP estático, responsivo e sem dependências de build, preparado para GitHub Pages. O projeto contém a landing page institucional, o exercício guiado em `comece-aqui/` e as páginas legais.

## Conteúdo, contatos e privacidade

- `index.html` concentra o conteúdo editorial para preservar SEO e acessibilidade.
- `content.js` centraliza os links das redes sociais e outros dados públicos usados pela landing page.
- O Mapa de Capacidade funciona inteiramente no navegador. As respostas não são enviadas, armazenadas ou persistidas após atualizar ou fechar a página.
- Esta versão não possui formulário, captura de leads, analytics ou publicidade.

## Domínio

O domínio principal é `direcaoautentica.com.br`. O arquivo `CNAME` mantém esse endereço associado ao GitHub Pages quando a publicação é feita diretamente por uma branch.

## Executar localmente

Na pasta do projeto, execute `python -m http.server 4173` e abra `http://localhost:4173`.

## Antes de publicar

- Confirmar e-mail e URLs sociais em `content.js`.
- Revisar Política de Privacidade e Termos de Uso conforme o uso real.
- Confirmar o domínio personalizado em **Settings → Pages** no repositório.
- Configurar os registros DNS do domínio e ativar **Enforce HTTPS** quando o GitHub liberar a opção.
- Confirmar domínio canônico, sitemap e imagem social.
