// --- FUNCIONALIDADES DA PÁGINA DO CARRINHO ---

// 1. Função que desenha os produtos e calcula o total
function renderizarCarrinho() {
    const listaContainer = document.getElementById('lista-carrinho');
    
    // Se não estivermos na página do carrinho, a função para por aqui
    if (!listaContainer) return; 

    const carrinhoSalvo = JSON.parse(localStorage.getItem('meuCarrinho')) || [];
    const subtotalContainer = document.getElementById('carrinho-subtotal');
    const totalContainer = document.getElementById('carrinho-total');

    // Se o carrinho estiver vazio
    if (carrinhoSalvo.length === 0) {
        listaContainer.innerHTML = `
            <div class="mensagem-vazio">
                <h3>O seu carrinho está vazio 😔</h3>
                <p>Volte à loja e adicione alguns produtos fantásticos!</p>
            </div>`;
        subtotalContainer.textContent = "0,00 €";
        totalContainer.textContent = "0,00 €";
        return;
    }

    listaContainer.innerHTML = ''; // Limpa o "A carregar..."
    let valorTotal = 0;

    // Desenha cada produto na tela
    carrinhoSalvo.forEach((produto, index) => {
        // Converte "15,00 €" para número matemático (15.00) para podermos somar
        const precoNumerico = parseFloat(produto.preco.replace(',', '.').replace(' €', ''));
        valorTotal += precoNumerico;

        // Cria a "caixa" do produto
        const itemHTML = `
            <div class="item-carrinho">
                <img src="${produto.imagens[0]}" alt="${produto.titulo}">
                <div class="item-info">
                    <h4>${produto.titulo}</h4>
                    <span class="item-preco">${produto.preco}</span>
                </div>
                <!-- O botão passa o 'index' (a posição na lista) para saber quem apagar -->
                <button class="btn-remover" onclick="removerDoCarrinho(${index})">Remover</button>
            </div>
        `;
        listaContainer.innerHTML += itemHTML;
    });

    // Atualiza os valores na tela (convertendo de volta para formato "15,00 €")
    const totalFormatado = valorTotal.toFixed(2).replace('.', ',') + ' €';
    subtotalContainer.textContent = totalFormatado;
    totalContainer.textContent = totalFormatado;
}

// 2. Função disparada ao clicar em "Adicionar ao Carrinho"
function adicionarProdutoAoCarrinho(idProduto) {
    // Procura o produto completo na nossa Base de Dados
    const produto = produtosIPCB.find(p => p.id === idProduto);
    
    if (produto) {
        // Puxa a lista atual do bloco de notas
        let carrinho = JSON.parse(localStorage.getItem('meuCarrinho')) || [];
        
        // Adiciona o novo produto à lista
        carrinho.push(produto);
        
        // Grava a lista atualizada de volta no bloco de notas (transformando em JSON)
        localStorage.setItem('meuCarrinho', JSON.stringify(carrinho));
        
        // Atualiza o número vermelho imediatamente
        atualizarContadorCarrinho();
        
        // Dá um feedback simpático ao utilizador
        alert(`Sucesso! "${produto.titulo}" foi adicionado ao seu carrinho.`);
    }
}

// 2. Função para remover um produto
function removerDoCarrinho(index) {
    let carrinho = JSON.parse(localStorage.getItem('meuCarrinho')) || [];
    
    // Remove 1 elemento na posição 'index'
    carrinho.splice(index, 1);
    
    // Grava a nova lista no bloco de notas
    localStorage.setItem('meuCarrinho', JSON.stringify(carrinho));
    
    // Atualiza a página e a bolinha vermelha na hora!
    renderizarCarrinho();
    atualizarContadorCarrinho();
}


// --- SISTEMA DE CARRINHO DE COMPRAS ---

// 1. Função para atualizar o número no cabeçalho
function atualizarContadorCarrinho() {
    const contador = document.getElementById('contador-carrinho');
    
    // Só tenta atualizar se o cabeçalho já estiver carregado na tela
    if (contador) {
        // Lê o que está no bloco de notas. Se não houver nada, cria uma lista vazia []
        const carrinhoSalvo = JSON.parse(localStorage.getItem('meuCarrinho')) || [];
        
        // Escreve o tamanho da lista na bolinha vermelha
        contador.textContent = carrinhoSalvo.length;
    }
}