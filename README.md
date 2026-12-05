# AGROTECH | BRASIL

Protótipo acadêmico de uma plataforma que aproxima produtores rurais de restaurantes, mercados e outros compradores da região. A proposta busca facilitar a venda de alimentos locais e de excedentes, contribuindo para o combate à fome e ao desperdício (ODS 2).

O projeto foi desenvolvido pelo squad **The Future is Now**, no PBL “Desafio contra a Fome”, da FIAP.

## Funcionalidades

- **Página inicial:** apresenta a proposta, exemplos de produtores, o fluxo da plataforma em três etapas e um vídeo de pitch.
- **Catálogo de produtos:** exibe produtos de demonstração e permite buscar por texto, filtrar por categoria e distância, mostrar apenas excedentes e ordenar por distância ou preço.
- **Manifestação de interesse:** abre um formulário associado ao produto escolhido, valida os dados e apresenta uma confirmação simulada.
- **Cadastro e login:** páginas com formulários de demonstração para produtores, restaurantes e mercados.
- **Fale conosco:** formulário de contato com validação do nome e informações sobre o projeto e a equipe.
- **Layout responsivo:** folhas de estilo adaptam as páginas a diferentes tamanhos de tela.

## Estrutura do projeto

```text
Agrotech-sprint3/
├── css/
│   ├── cadastro.css
│   ├── faleconosco.css
│   ├── login.css
│   ├── modal-interesse.css
│   ├── principal.css
│   ├── produtores.css
│   └── styles.css
├── imagens/
│   ├── Abobrinha.png
│   ├── Alface.png
│   ├── Cenouras.png
│   ├── Couve.png
│   ├── Ovos.png
│   └── Tomate.jpg
├── js/
│   ├── fale-conosco.js
│   ├── modal-interesse.js
│   └── produtos.js
├── templates/
│   ├── cadastro.html
│   ├── fale-conosco.html
│   ├── index.html
│   ├── login.html
│   └── produtos.html
└── README.md
```

## Como executar

Não há dependências ou etapa de build configuradas. Para servir os arquivos localmente, abra um terminal na pasta do projeto e execute:

```bash
python3 -m http.server 8000
```

Depois, acesse <http://localhost:8000/templates/index.html>. As páginas também podem ser abertas diretamente pelos arquivos HTML dentro de `templates/`, embora um servidor local seja recomendado para evitar limitações do navegador com arquivos locais.

## Tecnologias

- HTML5
- CSS3
- JavaScript sem frameworks

As fontes Inter e Poppins são carregadas do Google Fonts; o vídeo de pitch é incorporado do YouTube. Esses recursos externos dependem de conexão com a internet.

## Limitações do protótipo

- Produtos, produtores, quantidades, preços e distâncias são dados fictícios definidos diretamente nas páginas.
- A busca e os filtros atuam somente sobre os produtos de demonstração disponíveis no catálogo.
- Cadastro e login são apenas interfaces: não há autenticação, armazenamento de contas ou persistência de dados.
- O formulário de interesse valida e exibe uma confirmação no navegador, mas não envia os dados a um produtor ou servidor.
- O formulário de contato está configurado para enviar uma requisição `POST` para `/enviar`, mas essa rota depende de um backend que não faz parte deste repositório.