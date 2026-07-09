// MELHORIA: Agora o jogo suporta várias minas, enquanto o código base possuía apenas uma.
let posicoesMinas = [];

// Mantido do código base: controla se a partida terminou.
let fimDeJogo = false;

// MELHORIA: Contador das células seguras abertas para verificar vitória.
let celulasSegurasAbertas = 0;

// MELHORIA: Armazena o total de células sem minas para saber quando o jogador venceu.
let totalCelulasSeguras = 0;

// MELHORIA: Utilizado para reproduzir efeitos sonoros sem arquivos de áudio.
let contextoAudio = null;

function abrirCampoMinado()
{
    document.getElementById("campoMinado").classList.remove("oculto");

    // MELHORIA: Configura tema e cor do tabuleiro antes do início do jogo.
    configurarPersonalizacao();

    reiniciarJogo();
}

function reiniciarJogo()
{
    fimDeJogo = false;

    // MELHORIA: Reinicia o contador de células abertas.
    celulasSegurasAbertas = 0;

    document.getElementById("mensagem")
        .innerHTML = "Clique em uma célula.";

    // MELHORIA: Esconde o botão de reinício durante a partida.
    ocultarBotaoReiniciar();

    const tabuleiro = document.getElementById("tabuleiro");
    tabuleiro.innerHTML = "";

    // MELHORIA: Sistema de níveis de dificuldade.
    // Base: sempre utilizava tabuleiro 3x3 com apenas 1 mina.
    const modo = document.getElementById("modoJogo").value;

    const configuracao = modo === "dificil"
        ? { colunas: 4, linhas: 4, minas: 7 }
        : modo === "normal"
            ? { colunas: 3, linhas: 3, minas: 4 }
            : { colunas: 3, linhas: 3, minas: 2 };

    const totalCelulas = configuracao.colunas * configuracao.linhas;

    // MELHORIA: Calcula automaticamente quantas casas seguras existem.
    totalCelulasSeguras = totalCelulas - configuracao.minas;

    posicoesMinas = [];

    // MELHORIA: Sorteia várias minas sem repetir posições utilizando Set.
    const minasEscolhidas = new Set();

    while(minasEscolhidas.size < configuracao.minas)
    {
        minasEscolhidas.add(Math.floor(Math.random() * totalCelulas));
    }

    posicoesMinas = Array.from(minasEscolhidas);

    // MELHORIA: Ajusta automaticamente o tamanho do tabuleiro.
    tabuleiro.style.gridTemplateColumns =
        `repeat(${configuracao.colunas}, 1fr)`;

    for(let i = 0; i < totalCelulas; i++)
    {
        const botao = document.createElement("button");

        botao.classList.add("celula");

        botao.innerHTML = "?";

        botao.addEventListener("click", function()
        {
            jogar(i, botao);
        });

        tabuleiro.appendChild(botao);
    }

    // MELHORIA: Exibe ao jogador qual dificuldade está sendo utilizada.
    document.getElementById("contadorInfo").innerHTML =
        `Modo atual: ${modo === "dificil" ? "Difícil" : modo === "normal" ? "Normal" : "Fácil"}`;
}

function jogar(posicao, botao)
{
    // MELHORIA: Também impede clicar novamente em células já abertas.
    if(fimDeJogo || botao.disabled)
    {
        return;
    }

    // MELHORIA: Agora verifica se a posição pertence ao vetor de minas.
    if(posicoesMinas.includes(posicao))
    {
        botao.innerHTML = "💣";

        // MELHORIA: Adiciona animação visual ao explodir.
        botao.classList.add("mina", "animando");

        document.getElementById("mensagem")
            .innerHTML = "Game Over!";

        fimDeJogo = true;

        // MELHORIA: Som de derrota.
        tocarSom("lose");

        // MELHORIA: Revela todas as minas.
        revelarMinas();
    }
    else
    {
        botao.innerHTML = "S";

        // MELHORIA: Animação ao abrir uma célula segura.
        botao.classList.add("segura", "animando");

        botao.disabled = true;

        // MELHORIA: Conta quantas células seguras já foram abertas.
        celulasSegurasAbertas++;

        // MELHORIA: Sistema de vitória.
        if(celulasSegurasAbertas == totalCelulasSeguras)
        {
            document.getElementById("mensagem")
                .innerHTML = "Você venceu! Deseja jogar novamente?";

            fimDeJogo = true;

            // MELHORIA: Som de vitória.
            tocarSom("win");

            // MELHORIA: Exibe botão para reiniciar.
            mostrarBotaoReiniciar();
        }
        else
        {
            // MELHORIA: Som ao abrir uma célula segura.
            tocarSom("open");
        }
    }
}

function revelarMinas()
{
    const celulas =
        document.querySelectorAll(".celula");

    // MELHORIA: Revela todas as minas existentes.
    celulas.forEach((celula, index) =>
    {
        if(posicoesMinas.includes(index))
        {
            celula.innerHTML = "💣";
            celula.classList.add("mina");
        }
    });
}

// MELHORIA: Função inexistente no código base.
// Responsável pelos efeitos sonoros do jogo.
function tocarSom(tipo)
{
    if(typeof window === "undefined")
    {
        return;
    }

    if(!contextoAudio)
    {
        contextoAudio =
            new (window.AudioContext || window.webkitAudioContext)();
    }

    if(contextoAudio.state === "suspended")
    {
        contextoAudio.resume();
    }

    const agora = contextoAudio.currentTime;
    const oscilador = contextoAudio.createOscillator();
    const ganho = contextoAudio.createGain();

    oscilador.connect(ganho);
    ganho.connect(contextoAudio.destination);

    // MELHORIA: Som específico para vitória.
    if(tipo === "win")
    {
        oscilador.type = "triangle";
        oscilador.frequency.setValueAtTime(523.25, agora);
        oscilador.frequency.exponentialRampToValueAtTime(783.99, agora + 0.2);
        ganho.gain.setValueAtTime(0.1, agora);
        ganho.gain.exponentialRampToValueAtTime(0.001, agora + 0.25);
    }

    // MELHORIA: Som específico para derrota.
    else if(tipo === "lose")
    {
        oscilador.type = "sawtooth";
        oscilador.frequency.setValueAtTime(220, agora);
        oscilador.frequency.exponentialRampToValueAtTime(110, agora + 0.25);
        ganho.gain.setValueAtTime(0.1, agora);
        ganho.gain.exponentialRampToValueAtTime(0.001, agora + 0.3);
    }

    // MELHORIA: Som ao abrir uma célula segura.
    else
    {
        oscilador.type = "square";
        oscilador.frequency.setValueAtTime(660, agora);
        ganho.gain.setValueAtTime(0.03, agora);
        ganho.gain.exponentialRampToValueAtTime(0.001, agora + 0.08);
    }

    oscilador.start(agora);
    oscilador.stop(agora + 0.3);
}

// MELHORIA: Mostra o botão de reiniciar após vitória.
function mostrarBotaoReiniciar()
{
    const botaoReiniciar =
        document.getElementById("botaoReiniciar");

    if(botaoReiniciar)
    {
        botaoReiniciar.style.display = "inline-block";
    }
}

// MELHORIA: Oculta o botão durante a partida.
function ocultarBotaoReiniciar()
{
    const botaoReiniciar =
        document.getElementById("botaoReiniciar");

    if(botaoReiniciar)
    {
        botaoReiniciar.style.display = "none";
    }
}

// MELHORIA: Configura os eventos de troca de tema e cor.
function configurarPersonalizacao()
{
    const temaJogo =
        document.getElementById("temaJogo");

    const corTabuleiro =
        document.getElementById("corTabuleiro");

    if(!temaJogo || !corTabuleiro)
    {
        return;
    }

    temaJogo.onchange = aplicarPersonalizacao;
    corTabuleiro.onchange = aplicarPersonalizacao;

    aplicarPersonalizacao();
}

// MELHORIA: Aplica o tema e a cor escolhidos pelo usuário.
function aplicarPersonalizacao()
{
    const temaJogo =
        document.getElementById("temaJogo");

    const corTabuleiro =
        document.getElementById("corTabuleiro");

    if(!temaJogo || !corTabuleiro)
    {
        return;
    }

    document.body.setAttribute("data-theme", temaJogo.value);
    document.body.setAttribute("data-board-color", corTabuleiro.value);
}

// MELHORIA: Já inicia o sistema de personalização quando a página é carregada.
configurarPersonalizacao();
