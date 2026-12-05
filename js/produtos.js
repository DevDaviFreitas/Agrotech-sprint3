const formulario = document.getElementById('filtrosProdutos');
const campoBusca = document.getElementById('busca');
const campoCategoria = document.getElementById('categoria');
const campoOrdem = document.getElementById('ordem');
const campoDistancia = document.getElementById('distancia');
const saidaDistancia = document.getElementById('distOut');
const somenteExcedentes = document.getElementById('soExcedentes');
const gradeProdutos = document.querySelector('.grid-produtos');
const produtos = Array.from(gradeProdutos.querySelectorAll('.card-produto'));
const totalProdutos = document.getElementById('totalProdutos');
const estadoVazio = document.getElementById('estadoVazio');

function normalizar(texto) {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase('pt-BR');
}

function atualizarSlider() {
    const porcentagem = ((campoDistancia.value - campoDistancia.min) /
        (campoDistancia.max - campoDistancia.min)) * 100;
    campoDistancia.style.setProperty('--valor', porcentagem + '%');
    saidaDistancia.textContent = campoDistancia.value + ' km';
}

function atualizarProdutos() {
    const termo = normalizar(campoBusca.value.trim());
    const categoria = campoCategoria.value;
    const distanciaMaxima = Number(campoDistancia.value);

    const filtrados = produtos.filter(function (produto) {
        const correspondeBusca = normalizar(produto.textContent).includes(termo);
        const correspondeCategoria = !categoria || produto.dataset.categoria === categoria;
        const correspondeDistancia = Number(produto.dataset.distancia) <= distanciaMaxima;
        const correspondeExcedente = !somenteExcedentes.checked ||
            produto.dataset.excedente === 'true';

        return correspondeBusca && correspondeCategoria &&
            correspondeDistancia && correspondeExcedente;
    });

    const comparadores = {
        'distancia-asc': function (a, b) {
            return Number(a.dataset.distancia) - Number(b.dataset.distancia);
        },
        'distancia-desc': function (a, b) {
            return Number(b.dataset.distancia) - Number(a.dataset.distancia);
        },
        'preco-asc': function (a, b) {
            return Number(a.dataset.preco) - Number(b.dataset.preco);
        },
        'preco-desc': function (a, b) {
            return Number(b.dataset.preco) - Number(a.dataset.preco);
        }
    };
    const comparar = comparadores[campoOrdem.value];

    filtrados.sort(function (a, b) {
        return comparar(a, b) || produtos.indexOf(a) - produtos.indexOf(b);
    });

    produtos.forEach(function (produto) {
        produto.hidden = !filtrados.includes(produto);
    });
    filtrados.forEach(function (produto) {
        gradeProdutos.appendChild(produto);
    });

    const quantidade = filtrados.length;
    totalProdutos.textContent = quantidade + (quantidade === 1
        ? ' produto encontrado'
        : ' produtos encontrados');
    estadoVazio.hidden = quantidade !== 0;
}

formulario.addEventListener('submit', function (evento) {
    evento.preventDefault();
});

campoBusca.addEventListener('input', atualizarProdutos);
campoCategoria.addEventListener('change', atualizarProdutos);
campoOrdem.addEventListener('change', atualizarProdutos);
campoDistancia.addEventListener('input', function () {
    atualizarSlider();
    atualizarProdutos();
});
somenteExcedentes.addEventListener('change', atualizarProdutos);

document.getElementById('limparFiltros').addEventListener('click', function () {
    campoBusca.value = '';
    campoCategoria.value = '';
    campoOrdem.value = 'distancia-asc';
    campoDistancia.value = '60';
    somenteExcedentes.checked = false;
    atualizarSlider();
    atualizarProdutos();
});

atualizarSlider();
atualizarProdutos();
