// Função que busca o arquivo HTML e joga dentro da nossa div vazia
function carregarView(idDaDiv, urlDoArquivo) {
    fetch(urlDoArquivo)
        .then(resposta => resposta.text())
        .then(codigoHtml => {
            // Coloca o HTML que foi buscado dentro da div escolhida
            document.getElementById(idDaDiv).innerHTML = codigoHtml;

            // Se o arquivo que acabou de carregar for o header, ativamos o botão Dark Mode
            if (idDaDiv === 'header-placeholder') {
                ativarBotaoTema();
            }
        })
        .catch(erro => console.error('Erro ao carregar a página:', erro));
}

/* =========================================
   CABEÇALHO INTELIGENTE (Seguro para HTML Dinâmico)
   ========================================= */
let ultimoScroll = 0; 
let headerMemoria = null; // Variável para guardar o cabeçalho quando o encontrar

window.addEventListener('scroll', () => {
    // 1. Tenta encontrar o cabeçalho apenas se ainda não estiver na memória
    if (!headerMemoria) {
        headerMemoria = document.querySelector('.header-principal');
        // Se ainda não carregou o HTML do cabeçalho, interrompe a função sem dar erro
        if (!headerMemoria) return; 
    }

    // 2. A lógica do scroll
    let atualScroll = window.pageYOffset || document.documentElement.scrollTop;

    // Se estivermos a descer e já passámos dos 80px
    if (atualScroll > ultimoScroll && atualScroll > 80) {
        headerMemoria.classList.add('header-oculto');
    } else {
        // Se estivermos a subir
        headerMemoria.classList.remove('header-oculto');
    }

    ultimoScroll = atualScroll <= 0 ? 0 : atualScroll; 
});


// Função que verifica o "bloco de notas" do navegador assim que a página abre
function verificarTemaSalvo() {
    const temaSalvo = localStorage.getItem('temaDaLoja');
    
    // Se estiver anotado que é escuro, já aplica a classe no body na mesma hora
    if (temaSalvo === 'escuro') {
        document.body.classList.add('dark-theme');
    }
}

// Executamos essa verificação imediatamente!
verificarTemaSalvo();

// A função do botão foi atualizada para gravar no bloco de notas
function ativarBotaoTema() {
    const botao = document.getElementById('theme-toggle');
    
    // Só tenta ativar o botão se ele já estiver carregado no ecrã
    if (botao) {
        botao.onclick = function() {
            document.body.classList.toggle('dark-theme');
            
            if (document.body.classList.contains('dark-theme')) {
                localStorage.setItem('temaDaLoja', 'escuro'); 
            } else {
                localStorage.setItem('temaDaLoja', 'claro');  
            }
        };
    }
}

// --- FUNÇÃO DO CARROSSEL DE IMAGENS ---
function moverCarrossel(idCarrossel, direcao) {
    const carrossel = document.getElementById(idCarrossel);
    
    // Calcula a largura exata de uma foto no seu cartão
    const larguraDaImagem = carrossel.clientWidth; 
    
    // Manda o carrossel rolar para a esquerda (direcao -1) ou direita (direcao 1)
    carrossel.scrollBy({
        left: larguraDaImagem * direcao,
        behavior: 'smooth'
    });
}

// --- FUNÇÃO DO MENU HAMBÚRGUER ---
function ativarMenuHamburguer() {
    const btnHamburguer = document.getElementById('btn-hamburguer');
    const menuNavegacao = document.getElementById('menu-navegacao');

    if (btnHamburguer && menuNavegacao) {
        btnHamburguer.addEventListener('click', function() {
            // A classe 'ativo' faz o menu descer e as barras virarem um X
            btnHamburguer.classList.toggle('ativo');
            menuNavegacao.classList.toggle('ativo');
        });
    }
}










// Função que lê a URL e preenche a página
function carregarDadosDoProduto() {
    // 1. Descobrir qual o ID que está na URL (ex: detalhes.html?id=2)
    const urlParams = new URLSearchParams(window.location.search);
    const produtoId = parseInt(urlParams.get('id'));

    // 2. Procurar na nossa "Base de Dados" o produto com esse ID
    const produtoEncontrado = produtosIPCB.find(p => p.id === produtoId);

    // 3. Se encontrar o produto, injetar os dados no HTML
    if (produtoEncontrado) {
        // Pega no contentor do carrossel e limpa-o
        const carrosselContainer = document.getElementById('detalhe-carrossel-container');
        carrosselContainer.innerHTML = ''; 

        // Cria uma tag <img> para cada foto que estiver na base de dados
        produtoEncontrado.imagens.forEach(caminhoImagem => {
            let img = document.createElement('img');
            img.src = caminhoImagem;
            img.alt = produtoEncontrado.titulo;
            carrosselContainer.appendChild(img);
        });
        document.getElementById('detalhe-titulo').textContent = produtoEncontrado.titulo;
        document.getElementById('detalhe-preco').textContent = produtoEncontrado.preco;
        document.getElementById('detalhe-desc').textContent = produtoEncontrado.descricao;

        // Limpa a lista de características e recria com os dados do produto
        const listaCarac = document.getElementById('detalhe-caracteristicas');
        listaCarac.innerHTML = ''; 
        produtoEncontrado.caracteristicas.forEach(caracteristica => {
            let li = document.createElement('li');
            li.textContent = caracteristica;
            listaCarac.appendChild(li);
        });

        // Liga o botão "Adicionar ao Carrinho" a este produto específico
        const btnAdicionar = document.querySelector('.btn-adicionar');
        btnAdicionar.onclick = function() {
            adicionarProdutoAoCarrinho(produtoEncontrado.id);
        };
    } else {
        // Mensagem de erro caso a pessoa digite um ID que não existe (ex: id=99)
        document.getElementById('detalhe-titulo').textContent = "Produto não encontrado";
        document.getElementById('detalhe-desc').textContent = "Pedimos desculpa, mas o produto que procura não existe.";
        document.getElementById('detalhe-preco').textContent = "";
    }
}



// --- FUNÇÃO PARA GERAR A GRELHA DINAMICAMENTE ---
// Adicionámos o parâmetro (limite). Se não passarmos nenhum número, ele mostra tudo.
// --- FUNÇÃO PARA GERAR GRELHAS ESPECÍFICAS ---
// Agora recebe: ID do contentor, ponto de início e ponto de fim
// --- FUNÇÃO PARA GERAR GRELHAS ESPECÍFICAS (COM SUPORTE A FILTROS) ---
function renderizarGrelhaProdutos(idContentor, inicio, fim, lista = produtosIPCB) {
    const contentor = document.getElementById(idContentor);
    if (!contentor) return; 

    contentor.innerHTML = '';
    const produtosParaMostrar = lista.slice(inicio, fim);

    // NOVIDADE: Encontra a <section> que envolve esta grelha
    const seccaoPai = contentor.closest('.lista-produtos');

    // Se o filtro deixou esta grelha sem produtos, esconde a secção e o título!
    if (produtosParaMostrar.length === 0) {
        if (seccaoPai) seccaoPai.style.display = 'none';
        return; // Pára a execução aqui
    } else {
        if (seccaoPai) seccaoPai.style.display = 'block'; // Garante que volta a aparecer
    }

    produtosParaMostrar.forEach(produto => {
        let imagensHTML = '';
        produto.imagens.forEach(imgSrc => {
            imagensHTML += `<img src="${imgSrc}" alt="${produto.titulo}" />`;
        });

        const cartaoHTML = `
            <article class="cartao-produto">
              <div class="carrossel">
                <div class="carrossel-imagens" id="fotos-prod-${produto.id}-${idContentor}">
                  ${imagensHTML}
                </div>
                <button class="btn-carrossel prev" onclick="moverCarrossel('fotos-prod-${produto.id}-${idContentor}', -1)">&#10094;</button>
                <button class="btn-carrossel next" onclick="moverCarrossel('fotos-prod-${produto.id}-${idContentor}', 1)">&#10095;</button>
              </div>
              <h4>${produto.titulo}</h4>
              <p>${produto.descricao}</p>
              <span class="preco">${produto.preco}</span>
              <a href="detalhes.html?id=${produto.id}" class="btn-comprar">Ver Detalhes</a>
            </article>
        `;
        contentor.innerHTML += cartaoHTML;
    });
}

// --- FUNÇÃO DO FORMULÁRIO DE CONTACTO (MAILTO) ---
function configurarFormularioContacto() {
    const formContacto = document.getElementById('form-contacto');
    
    if (formContacto) {
        formContacto.addEventListener('submit', function(evento) {
            // 1. Impede a página de fazer refresh ao clicar no botão
            evento.preventDefault();

            // 2. Vai buscar o que o utilizador escreveu
            const nome = document.getElementById('cont-nome').value;
            const assunto = document.getElementById('cont-assunto').value;
            const mensagem = document.getElementById('cont-mensagem').value;

            // 3. O e-mail para onde vai a mensagem (e-mail da loja)
            const emailDestino = "loja@ipcb.pt"; 

            // 4. Monta o assunto e o corpo do e-mail de forma legível
            // O encodeURIComponent garante que espaços e acentos não quebram o link
            const assuntoFormatado = encodeURIComponent(`[Loja IPCB] ${assunto}`);
            const corpoFormatado = encodeURIComponent(`Olá, chamo-me ${nome}.\n\n${mensagem}`);

            // 5. A MÁGICA: Abre a janela de e-mail do próprio utilizador!
            window.location.href = `mailto:${emailDestino}?subject=${assuntoFormatado}&body=${corpoFormatado}`;
        });
    }
}



/* =========================================
   SISTEMA DE FILTRAGEM (Escalável)
   ========================================= */
function filtrarProdutos(evento, categoriaEscolhida) {
    const botoes = document.querySelectorAll('.btn-filtro');
    botoes.forEach(botao => botao.classList.remove('ativo'));
    evento.currentTarget.classList.add('ativo');

    let listaFiltrada = [];

    if (categoriaEscolhida === 'todos') {
        listaFiltrada = produtosIPCB;
    } else {
        listaFiltrada = produtosIPCB.filter(produto => produto.categoria === categoriaEscolhida);
    }

    // A MÁGICA: Em vez de tentarmos adivinhar qual grelha preencher, 
    // enviamos a lista cortada para o distribuidor central!
    distribuirProdutosPelasGrelhas(listaFiltrada); 
}

// --- FUNÇÃO CENTRAL DISTRIBUIDORA ---
function distribuirProdutosPelasGrelhas(lista) {
    // Nota: Corrigi os números do slice para os produtos não se repetirem nas grelhas 3 e 4
    renderizarGrelhaProdutos('contentor-grelha', 0, 4, lista);
    renderizarGrelhaProdutos('contentor-grelha-2', 4, 8, lista);
    renderizarGrelhaProdutos('contentor-grelha-3', 8, 12, lista);
    renderizarGrelhaProdutos('contentor-grelha-4', 12, 16, lista);
}


/* =========================================
   RÁDIO IPCB FM (Com Memória de Navegação)
   ========================================= */

// 1. Quando a página (ou o cabeçalho dinâmico) carrega
document.addEventListener('DOMContentLoaded', () => {
    // Dá um pequeno atraso para garantir que o cabeçalho já foi injetado no HTML
    setTimeout(restaurarRadio, 500); 
});

function restaurarRadio() {
    const radio = document.getElementById('ipcb-radio');
    const botao = document.getElementById('btn-radio');
    const volumeSlider = document.getElementById('radio-volume');

    if (radio) {
        // Vai buscar as memórias do navegador
        const radioTocando = localStorage.getItem('radioTocando');
        const radioTempo = localStorage.getItem('radioTempo');
        const radioVolume = localStorage.getItem('radioVolume');

        // Restaura o volume
        if (radioVolume) {
            radio.volume = radioVolume;
            if (volumeSlider) volumeSlider.value = radioVolume;
        }

        // Restaura a música de onde parou
        if (radioTocando === 'true') {
            if (radioTempo) radio.currentTime = parseFloat(radioTempo);
            
            // Oculta a barra de volume e muda o botão
            if (botao) botao.innerHTML = '⏸';
            if (volumeSlider) volumeSlider.classList.remove('oculto');
            
            // Tenta arrancar a música
            radio.play().catch(erro => {
                console.log("O navegador bloqueou o Autoplay. O utilizador precisa de clicar na página primeiro.");
                if (botao) botao.innerHTML = '▶'; // Reverte o botão se falhar
            });
        }

        // Guarda o tempo atual da música a cada segundo que passa
        radio.addEventListener('timeupdate', () => {
            localStorage.setItem('radioTempo', radio.currentTime);
        });
    }
}

// 2. A Função do Botão (Atualizada para guardar memória)
function tocarRadio() {
    const radio = document.getElementById('ipcb-radio');
    const botao = document.getElementById('btn-radio');
    const volumeSlider = document.getElementById('radio-volume');

    if (radio.paused) {
        radio.play();
        botao.innerHTML = '⏸';
        volumeSlider.classList.remove('oculto');
        
        // Regista na memória que o utilizador LIGOU o rádio
        localStorage.setItem('radioTocando', 'true'); 
    } else {
        radio.pause();
        botao.innerHTML = '▶';
        volumeSlider.classList.add('oculto');
        
        // Regista na memória que o utilizador DESLIGOU o rádio
        localStorage.setItem('radioTocando', 'false'); 
    }
}

// 3. A Função do Volume (Atualizada para guardar memória)
function ajustarVolume(valor) {
    const radio = document.getElementById('ipcb-radio');
    if (radio) {
        radio.volume = valor;
        // Regista na memória o nível de volume escolhido
        localStorage.setItem('radioVolume', valor); 
    }
}


// Mandamos carregar o Header assim que o script rodar!
// O Header e Footer existem em TODAS as páginas, então carregamos sempre:
// O Header e Footer existem em TODAS as páginas:
if (document.getElementById('header-placeholder')) {
    carregarView('header-placeholder', 'views/header.html');
    
    // Assim que o cabeçalho carrega, ligamos os botões todos!
    setTimeout(() => {
        atualizarContadorCarrinho();
        ativarBotaoTema();       // Se já tinha esta função, garante que o botão do tema volta a funcionar!
        ativarMenuHamburguer();  // Liga o botão do telemóvel
    }, 100); 
}
if (document.getElementById('footer-placeholder')) {
    carregarView('footer-placeholder', 'views/footer.html');
}

// O Banner e a Grelha só existem no index.html:
if (document.getElementById('banner-placeholder')) {
    carregarView('banner-placeholder', 'views/banner.html');
}
// if (document.getElementById('grelha-placeholder')) {
//     carregarView('grelha-placeholder', 'views/grelha.html');
// }


// if (document.getElementById('grelha2-placeholder')) {
//     carregarView('grelha2-placeholder', 'views/grelha2.html');
// }

// if (document.getElementById('grelha3-placeholder')) {
//     carregarView('grelha3-placeholder', 'views/grelha3.html');
// }

// if (document.getElementById('grelha-placeholder')) {
//     carregarView('grelha-placeholder', 'views/grelha.html');
    
//     setTimeout(() => {
//         // Grelha 1 (ex: Destaques) -> Pega os produtos da posição 0 até à 4
//         renderizarGrelhaProdutos('contentor-grelha', 0, 4); 
        
//         // Se tivesse uma segunda grelha (ex: Novidades) -> Pegava da 4 até à 8
//         renderizarGrelhaProdutos('contentor-grelha-2', 4, 8); 

//         renderizarGrelhaProdutos('contentor-grelha-3', 4, 8); 

//         renderizarGrelhaProdutos('contentor-grelha-4', 4, 8); 
//     }, 100);
// }

if (document.getElementById('grelha-placeholder')) {
    carregarView('grelha-placeholder', 'views/grelha.html');
    
    setTimeout(() => {
        // Agora, no arranque da página, chamamos o Distribuidor com a base de dados inteira
        distribuirProdutosPelasGrelhas(produtosIPCB);
    }, 100);
}





// Os Autores só existem no autores.html:
if (document.getElementById('autores-placeholder')) {
    carregarView('autores-placeholder', 'views/autores-conteudo.html');
}

// Os Contactos só existem no contactos.html:
// Os Contactos só existem no contactos.html:
if (document.getElementById('contactos-placeholder')) {
    carregarView('contactos-placeholder', 'views/contactos-conteudo.html');
    
    // Assim que o HTML dos contactos carregar, ligamos a função do formulário!
    setTimeout(() => {
        configurarFormularioContacto();
    }, 100);
}

if (document.getElementById('detalhes-placeholder')) {
    carregarView('detalhes-placeholder', 'views/detalhes-conteudo.html');
    
    // Aguarda uma fração de segundo para o HTML carregar antes de injetar os dados
    setTimeout(carregarDadosDoProduto, 100); 
}

// 3. Carregar a view quando abrir a página
if (document.getElementById('carrinho-placeholder')) {
    carregarView('carrinho-placeholder', 'views/carrinho-conteudo.html');
    setTimeout(renderizarCarrinho, 100);
}








