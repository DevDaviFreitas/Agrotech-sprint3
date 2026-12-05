/* =========================================================
   Modal "Tenho interesse"
   1. Lê os dados do card clicado (nome, produtor, estoque, unidade...)
   2. Preenche o modal com esses dados
   3. Valida o formulário e mostra a confirmação
   ========================================================= */

// ----------------------- Elementos do modal -----------------------
const modal = document.getElementById('modalInteresse');
const form = document.getElementById('formInteresse');
const telaSucesso = document.getElementById('sucessoInteresse');

const campoItem = document.getElementById('itemInteresse');
const campoQuantidade = document.getElementById('quantidade');
const campoNome = document.getElementById('nomeCompleto');
const campoDocumento = document.getElementById('documento');
const campoEmail = document.getElementById('email');
const campoMensagem = document.getElementById('mensagem');

// Guarda o produto que está aberto no modal no momento
let produtoAtual = null;

// Guarda o botão que abriu o modal, para devolver o foco a ele ao fechar
let botaoQueAbriu = null;


// ----------------------- 1. Ler dados do card -----------------------

// Converte um preço do tipo "R$ 3,50" em número (3.5)
function lerPreco(texto) {
    const numero = texto.replace('R$', '').replace(/\s/g, '').replace(',', '.');
    return parseFloat(numero);
}

// Procura dentro do card o <dd> que vem depois do <dt> com o título informado.
// Ex.: lerDetalhe(card, 'Quantidade') -> "120 kg"
function lerDetalhe(card, titulo) {
    const itens = card.querySelectorAll('.detalhes div');
    for (const item of itens) {
        if (item.querySelector('dt').textContent.trim() === titulo) {
            return item.querySelector('dd').textContent.trim();
        }
    }
    return '';
}

// Monta um objeto com tudo que o modal precisa saber sobre o produto
function lerProduto(card) {
    // "120 kg" -> estoque = 120, unidade = "kg"
    // "80 maços" -> estoque = 80, unidade = "maços"
    const quantidadeTexto = lerDetalhe(card, 'Quantidade');
    const partes = quantidadeTexto.split(' ');
    const estoque = parseFloat(partes[0].replace(',', '.'));
    const unidade = partes.slice(1).join(' ');

    const precoElemento = card.querySelector('.preco');
    const unidadePreco = precoElemento.querySelector('small').textContent.trim(); // "/ kg"
    const precoTexto = precoElemento.textContent.replace(unidadePreco, '').trim(); // "R$ 3,50"

    const imagem = card.querySelector('.foto img');

    return {
        nome: card.querySelector('.nome').textContent.trim(),
        produtor: card.querySelector('.produtor').textContent.trim(),
        estoque: estoque,
        unidade: unidade,
        disponivel: lerDetalhe(card, 'Disponível'),
        precoTexto: precoTexto,
        unidadePreco: unidadePreco,
        preco: lerPreco(precoTexto),
        imagem: imagem.getAttribute('src'),
        imagemAlt: imagem.getAttribute('alt')
    };
}


// ----------------------- 2. Abrir e preencher o modal -----------------------

function abrirModal(card, botao) {
    produtoAtual = lerProduto(card);
    botaoQueAbriu = botao;

    // Resumo do produto no topo
    document.getElementById('modalImagem').src = produtoAtual.imagem;
    document.getElementById('modalImagem').alt = produtoAtual.imagemAlt;
    document.getElementById('modalNome').textContent = produtoAtual.nome;
    document.getElementById('modalProdutor').textContent = produtoAtual.produtor;
    document.getElementById('modalPreco').innerHTML =
        produtoAtual.precoTexto + ' <small>' + produtoAtual.unidadePreco + '</small>';
    document.getElementById('modalEstoque').textContent =
        'Disponível: ' + produtoAtual.estoque + ' ' + produtoAtual.unidade +
        ' · por ' + produtoAtual.disponivel;

    // Item de interesse (preenchido automaticamente)
    campoItem.value = produtoAtual.nome;

    // Quantidade: rótulo e limite usam a unidade do próprio produto
    document.getElementById('unidadeLabel').textContent = '(' + produtoAtual.unidade + ')';
    // (kg aceita 2,5; maços e dúzias só inteiros: ver validarQuantidade)
    atualizarAjudaQuantidade();

    // Campos ocultos: identificam produto e produtor no envio
    document.getElementById('produtoNome').value = produtoAtual.nome;
    document.getElementById('produtorNome').value = produtoAtual.produtor;
    document.getElementById('produtoUnidade').value = produtoAtual.unidade;

    // Sempre começa pelo formulário (e não pela tela de sucesso)
    form.hidden = false;
    telaSucesso.hidden = true;

    modal.showModal();
    document.body.classList.add('modal-aberto');
    campoQuantidade.focus();
}

function fecharModal() {
    modal.close(); // o evento "close" (lá embaixo) faz o resto
}

// Mostra "Máx. 120 kg · Total estimado: R$ 35,00" abaixo da quantidade
function atualizarAjudaQuantidade() {
    const ajuda = document.getElementById('quantidadeAjuda');
    const qtd = parseFloat(campoQuantidade.value.replace(',', '.'));
    let texto = 'Máximo: ' + produtoAtual.estoque + ' ' + produtoAtual.unidade;

    if (qtd > 0 && qtd <= produtoAtual.estoque) {
        const total = qtd * produtoAtual.preco;
        texto += ' · Total estimado: ' +
            total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    }
    ajuda.textContent = texto;
}


// ----------------------- 3. Validações -----------------------

// Deixa só os números de um texto: "123.456.789-09" -> "12345678909"
function somenteNumeros(texto) {
    return texto.replace(/\D/g, '');
}

// Verifica os 2 dígitos finais do CPF (algoritmo oficial)
function cpfValido(cpf) {
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false; // ex.: 111.111.111-11

    for (let posicao = 9; posicao <= 10; posicao++) {
        let soma = 0;
        for (let i = 0; i < posicao; i++) {
            soma += Number(cpf[i]) * (posicao + 1 - i);
        }
        let digito = (soma * 10) % 11;
        if (digito === 10) digito = 0;
        if (digito !== Number(cpf[posicao])) return false;
    }
    return true;
}

// Verifica os 2 dígitos finais do CNPJ (algoritmo oficial)
function cnpjValido(cnpj) {
    if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) return false;

    const pesos = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    for (let posicao = 12; posicao <= 13; posicao++) {
        let soma = 0;
        // Para o 1º dígito ignoramos o primeiro peso (6)
        const inicio = posicao === 12 ? 1 : 0;
        for (let i = 0; i < posicao; i++) {
            soma += Number(cnpj[i]) * pesos[i + inicio];
        }
        const resto = soma % 11;
        const digito = resto < 2 ? 0 : 11 - resto;
        if (digito !== Number(cnpj[posicao])) return false;
    }
    return true;
}

// Coloca pontos, barra e traço enquanto a pessoa digita
function formatarDocumento(valor) {
    const n = somenteNumeros(valor).slice(0, 14);
    if (n.length <= 11) {
        // CPF: 000.000.000-00
        return n
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    }
    // CNPJ: 00.000.000/0000-00
    return n
        .replace(/(\d{2})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1/$2')
        .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}

// Cada função retorna a mensagem de erro, ou "" se estiver tudo certo
function validarQuantidade() {
    const texto = campoQuantidade.value.trim();
    const qtd = parseFloat(texto.replace(',', '.'));
    const unidade = produtoAtual.unidade;

    if (texto === '') return 'Informe a quantidade desejada.';
    if (!/^\d+([.,]\d+)?$/.test(texto) || qtd <= 0) return 'Informe uma quantidade maior que zero.';
    if (unidade !== 'kg' && !Number.isInteger(qtd)) {
        return 'Para ' + unidade + ', use apenas números inteiros.';
    }
    if (qtd > produtoAtual.estoque) {
        return 'Só há ' + produtoAtual.estoque + ' ' + unidade + ' disponíveis.';
    }
    return '';
}

function validarNome() {
    const nome = campoNome.value.trim();
    if (nome === '') return 'Informe seu nome completo.';
    if (nome.split(/\s+/).length < 2) return 'Informe nome e sobrenome.';
    return '';
}

function validarDocumento() {
    const numeros = somenteNumeros(campoDocumento.value);
    if (numeros === '') return 'Informe seu CPF ou CNPJ.';
    if (numeros.length === 11) return cpfValido(numeros) ? '' : 'CPF inválido. Confira os números.';
    if (numeros.length === 14) return cnpjValido(numeros) ? '' : 'CNPJ inválido. Confira os números.';
    return 'O CPF tem 11 números e o CNPJ tem 14.';
}

function validarEmail() {
    const email = campoEmail.value.trim();
    if (email === '') return 'Informe seu e-mail.';
    // Formato simples: algo@algo.algo
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'E-mail inválido. Ex.: voce@email.com';
    return '';
}

function validarMensagem() {
    const mensagem = campoMensagem.value.trim();
    if (mensagem === '') return 'Escreva uma mensagem para o produtor.';
    if (mensagem.length < 10) return 'Escreva pelo menos 10 caracteres.';
    return '';
}

// Lista ligando cada campo à sua função de validação
const validacoes = [
    { campo: campoQuantidade, validar: validarQuantidade },
    { campo: campoNome, validar: validarNome },
    { campo: campoDocumento, validar: validarDocumento },
    { campo: campoEmail, validar: validarEmail },
    { campo: campoMensagem, validar: validarMensagem }
];

// Mostra (ou limpa) o erro de um campo
function mostrarErro(campo, mensagem) {
    const erro = document.getElementById(campo.id + 'Erro');
    erro.textContent = mensagem;
    campo.setAttribute('aria-invalid', mensagem ? 'true' : 'false');
}

function validarCampo(item) {
    const mensagem = item.validar();
    mostrarErro(item.campo, mensagem);
    return mensagem === '';
}

function limparErros() {
    validacoes.forEach(function (item) {
        mostrarErro(item.campo, '');
    });
}


// ----------------------- Eventos -----------------------

// Cada botão "Tenho interesse" abre o modal com os dados do seu card
document.querySelectorAll('.btn-interesse').forEach(function (botao) {
    botao.addEventListener('click', function () {
        const card = botao.closest('.card-produto');
        abrirModal(card, botao);
    });
});

// Botões de fechar (X, Cancelar e Concluir)
document.querySelectorAll('[data-fechar-modal]').forEach(function (botao) {
    botao.addEventListener('click', fecharModal);
});

// Clicar no fundo escuro (fora da caixa) também fecha
modal.addEventListener('click', function (evento) {
    if (evento.target === modal) fecharModal();
});

// Quando o modal fecha (por botão, clique fora ou tecla Esc)
modal.addEventListener('close', function () {
    form.reset();
    limparErros();
    document.body.classList.remove('modal-aberto');
    if (botaoQueAbriu) botaoQueAbriu.focus(); // devolve o foco ao botão do card
});

// Formata CPF/CNPJ enquanto digita
campoDocumento.addEventListener('input', function () {
    campoDocumento.value = formatarDocumento(campoDocumento.value);
});

// Atualiza o total estimado enquanto digita a quantidade
campoQuantidade.addEventListener('input', atualizarAjudaQuantidade);

// Valida cada campo quando a pessoa sai dele;
// se o campo já está com erro, revalida enquanto ela corrige
validacoes.forEach(function (item) {
    item.campo.addEventListener('blur', function () {
        validarCampo(item);
    });
    item.campo.addEventListener('input', function () {
        if (item.campo.getAttribute('aria-invalid') === 'true') validarCampo(item);
    });
});

// Envio do formulário
form.addEventListener('submit', function (evento) {
    evento.preventDefault(); // ainda não há servidor: tratamos tudo aqui

    // Valida todos os campos e guarda o primeiro com erro
    let primeiroErro = null;
    validacoes.forEach(function (item) {
        const ok = validarCampo(item);
        if (!ok && !primeiroErro) primeiroErro = item.campo;
    });

    if (primeiroErro) {
        primeiroErro.focus(); // leva a pessoa direto ao campo com problema
        return;
    }

    // Dados que seriam enviados ao produtor (inclui os campos ocultos)
    const dados = Object.fromEntries(new FormData(form));
    console.log('Manifestação de interesse enviada:', dados);

    // Preenche e mostra a tela de confirmação
    document.getElementById('sucessoProduto').textContent = dados.produto;
    document.getElementById('sucessoProdutor').textContent = dados.produtor;
    document.getElementById('sucessoQuantidade').textContent =
        dados.quantidade.replace('.', ',') + ' ' + dados.unidade;
    document.getElementById('sucessoEmail').textContent = dados.email;

    form.hidden = true;
    telaSucesso.hidden = false;
    document.getElementById('btnConcluir').focus();
});
