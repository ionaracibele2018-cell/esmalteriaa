/* ==========================================
   CONFIGURAÇÕES
========================================== */

const SENHA = "unhas2884";

const WHATSAPP = "5584981397063";

const HORARIOS = [
    "07:00",
    "10:30",
    "14:00",
    "16:00",
    "18:00"
];


/* ==========================================
   BANCO LOCAL
========================================== */

let agendamentos =
    JSON.parse(localStorage.getItem("agendamentosIonara")) || [];

let folgas =
    JSON.parse(localStorage.getItem("folgasIonara")) || [];

let bloqueios =
    JSON.parse(localStorage.getItem("bloqueiosIonara")) || [];

let carrinho =
    JSON.parse(localStorage.getItem("carrinhoIonara")) || [];


/* ==========================================
   FUNÇÕES DE SALVAMENTO
========================================== */

function salvarTudo() {

    localStorage.setItem(
        "agendamentosIonara",
        JSON.stringify(agendamentos)
    );

    localStorage.setItem(
        "folgasIonara",
        JSON.stringify(folgas)
    );

    localStorage.setItem(
        "bloqueiosIonara",
        JSON.stringify(bloqueios)
    );

    localStorage.setItem(
        "carrinhoIonara",
        JSON.stringify(carrinho)
    );
}


/* ==========================================
   DATA LOCAL
========================================== */

function formatarData(data) {

    const partes = data.split("-");

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}


function converterData(data) {

    const partes = data.split("-");

    return new Date(
        Number(partes[0]),
        Number(partes[1]) - 1,
        Number(partes[2])
    );
}


/* ==========================================
   FOLGAS
========================================== */

function adicionarFolga() {

    const inicio =
        document.getElementById("inicioFolga").value;

    const fim =
        document.getElementById("fimFolga").value;

    if (!inicio || !fim) {
        alert("Escolha o início e o fim da folga.");
        return;
    }

    const dataInicio = converterData(inicio);
    const dataFim = converterData(fim);

    if (dataFim < dataInicio) {
        alert("A data final não pode ser antes da inicial.");
        return;
    }

    const diferenca =
        Math.floor(
            (dataFim - dataInicio) /
            (1000 * 60 * 60 * 24)
        ) + 1;

    if (diferenca > 4) {

        alert(
            "Você pode bloquear no máximo 4 dias consecutivos."
        );

        return;
    }

    let atual = new Date(dataInicio);

    while (atual <= dataFim) {

        const ano =
            atual.getFullYear();

        const mes =
            String(atual.getMonth() + 1).padStart(2, "0");

        const dia =
            String(atual.getDate()).padStart(2, "0");

        const data =
            `${ano}-${mes}-${dia}`;

        if (!folgas.includes(data)) {
            folgas.push(data);
        }

        atual.setDate(atual.getDate() + 1);
    }

    salvarTudo();

    atualizarListaFolgas();

    atualizarCalendarioVisual();

    alert("Dias de folga bloqueados com sucesso!");
}


/* ==========================================
   REMOVER FOLGA
========================================== */

function removerFolga(data) {

    folgas =
        folgas.filter(item => item !== data);

    salvarTudo();

    atualizarListaFolgas();

    atualizarCalendarioVisual();
}


/* ==========================================
   LISTA DE FOLGAS
========================================== */

function atualizarListaFolgas() {

    const lista =
        document.getElementById("listaFolgas");

    lista.innerHTML = "";

    if (folgas.length === 0) {

        lista.innerHTML =
            "<p>Nenhum dia de folga bloqueado.</p>";

        return;
    }

    folgas.sort();

    folgas.forEach(data => {

        const div =
            document.createElement("div");

        div.className = "item-controle";

        div.innerHTML = `
            <span>🔴 ${formatarData(data)}</span>

            <button onclick="removerFolga('${data}')">
                Excluir
            </button>
        `;

        lista.appendChild(div);
    });
}


/* ==========================================
   BLOQUEAR HORÁRIO
========================================== */

function bloquearHorario() {

    const data =
        document.getElementById("dataBloqueio").value;

    const horario =
        document.getElementById("horarioBloqueio").value;

    if (!data) {

        alert("Escolha uma data.");

        return;
    }

    const jaExiste =
        bloqueios.some(
            item =>
                item.data === data &&
                item.horario === horario
        );

    if (jaExiste) {

        alert("Esse horário já está bloqueado.");

        return;
    }

    bloqueios.push({
        data: data,
        horario: horario
    });

    salvarTudo();

    atualizarListaBloqueios();

    atualizarHorarios();

    alert(
        `Horário ${horario} bloqueado em ${formatarData(data)}.`
    );
}


/* ==========================================
   REMOVER BLOQUEIO
========================================== */

function removerBloqueio(data, horario) {

    bloqueios =
        bloqueios.filter(
            item =>
                !(
                    item.data === data &&
                    item.horario === horario
                )
        );

    salvarTudo();

    atualizarListaBloqueios();

    atualizarHorarios();
}


/* ==========================================
   LISTA DE BLOQUEIOS
========================================== */

function atualizarListaBloqueios() {

    const lista =
        document.getElementById("listaBloqueios");

    lista.innerHTML = "";

    if (bloqueios.length === 0) {

        lista.innerHTML =
            "<p>Nenhum horário bloqueado.</p>";

        return;
    }

    bloqueios.forEach(item => {

        const div =
            document.createElement("div");

        div.className = "item-controle";

        div.innerHTML = `
            <span>
                🔒 ${formatarData(item.data)}
                - ${item.horario}
            </span>

            <button onclick="
                removerBloqueio(
                    '${item.data}',
                    '${item.horario}'
                )
            ">
                Excluir
            </button>
        `;

        lista.appendChild(div);
    });
}


/* ==========================================
   ATUALIZAR HORÁRIOS
========================================== */

function atualizarHorarios() {

    const data =
        document.getElementById(
            "dataAgendamento"
        ).value;

    const select =
        document.getElementById(
            "horarioAgendamento"
        );

    select.innerHTML =
        '<option value="">Escolha um horário</option>';

    if (!data) return;

    if (folgas.includes(data)) {

        select.innerHTML =
            '<option value="">Dia indisponível</option>';

        return;
    }

    HORARIOS.forEach(horario => {

        const bloqueado =
            bloqueios.some(
                item =>
                    item.data === data &&
                    item.horario === horario
            );

        const agendado =
            agendamentos.some(
                item =>
                    item.data === data &&
                    item.horario === horario &&
                    item.status !== "cancelado"
            );

        if (!bloqueado && !agendado) {

            const option =
                document.createElement("option");

            option.value = horario;

            option.textContent = horario;

            select.appendChild(option);
        }
    });

    if (select.options.length === 1) {

        select.innerHTML =
            '<option value="">Nenhum horário disponível</option>';
    }
}


/* ==========================================
   AGENDAMENTO
========================================== */

function agendar() {

    const nome =
        document.getElementById(
            "nomeCliente"
        ).value.trim();

    const numero =
        document.getElementById(
            "numeroCliente"
        ).value.trim();

    const data =
        document.getElementById(
            "dataAgendamento"
        ).value;

    const horario =
        document.getElementById(
            "horarioAgendamento"
        ).value;

    const servico =
        document.getElementById(
            "servicoAgendamento"
        ).value;


    if (
        !nome ||
        !numero ||
        !data ||
        !horario ||
        !servico
    ) {

        alert(
            "Preencha todos os campos do agendamento."
        );

        return;
    }


    if (folgas.includes(data)) {

        alert(
            "Esse dia está indisponível."
        );

        atualizarHorarios();

        return;
    }


    const horarioOcupado =
        agendamentos.some(
            item =>
                item.data === data &&
                item.horario === horario &&
                item.status !== "cancelado"
        );


    const horarioBloqueado =
        bloqueios.some(
            item =>
                item.data === data &&
                item.horario === horario
        );


    if (horarioOcupado || horarioBloqueado) {

        alert(
            "Esse horário não está mais disponível."
        );

        atualizarHorarios();

        return;
    }


    const novoAgendamento = {

        id: Date.now(),

        nome: nome,

        numero: numero,

        data: data,

        horario: horario,

        servico: servico,

        status: "pendente"
    };


    agendamentos.push(novoAgendamento);

    salvarTudo();


    alert(
        "Agendamento enviado! Aguarde a confirmação da Ionara."
    );


    document.getElementById(
        "nomeCliente"
    ).value = "";

    document.getElementById(
        "numeroCliente"
    ).value = "";

    document.getElementById(
        "dataAgendamento"
    ).value = "";

    document.getElementById(
        "horarioAgendamento"
    ).innerHTML =
        '<option value="">Escolha um horário</option>';

    document.getElementById(
        "servicoAgendamento"
    ).value = "";

}


/* ==========================================
   PAINEL DE LOGIN
========================================== */

function abrirLogin() {

    document.getElementById(
        "loginModal"
    ).style.display = "block";

    document.getElementById(
        "senhaPainel"
    ).value = "";

    document.getElementById(
        "erroSenha"
    ).textContent = "";
}


function fecharLogin() {

    document.getElementById(
        "loginModal"
    ).style.display = "none";
}


function entrarPainel() {

    const senha =
        document.getElementById(
            "senhaPainel"
        ).value;

    if (senha === SENHA) {

        fecharLogin();

        document.getElementById(
            "painelModal"
        ).style.display = "block";

        atualizarPainel();

    } else {

        document.getElementById(
            "erroSenha"
        ).textContent =
            "Senha incorreta.";
    }
}


function fecharPainel() {

    document.getElementById(
        "painelModal"
    ).style.display = "none";
}


/* ==========================================
   ATUALIZAR PAINEL
========================================== */

function atualizarPainel() {

    atualizarListaFolgas();

    atualizarListaBloqueios();

    atualizarAgendamentos();
}


/* ==========================================
   AGENDAMENTOS NO PAINEL
========================================== */

function atualizarAgendamentos() {

    const lista =
        document.getElementById(
            "listaAgendamentos"
        );

    lista.innerHTML = "";

    if (agendamentos.length === 0) {

        lista.innerHTML =
            "<p>Nenhum agendamento recebido.</p>";

        return;
    }


    const ordenados =
        [...agendamentos].sort(
            (a, b) =>
                (a.data + a.horario)
                    .localeCompare(
                        b.data + b.horario
                    )
        );


    ordenados.forEach(item => {

        const div =
            document.createElement("div");

        div.className =
            `agendamento-item ${item.status}`;


        div.innerHTML = `

            <strong>
                👤 ${item.nome}
            </strong>

            <p>
                📱 ${item.numero}
            </p>

            <p>
                📅 ${formatarData(item.data)}
            </p>

            <p>
                ⏰ ${item.horario}
            </p>

            <p>
                💅 ${item.servico}
            </p>

            <p>
                <strong>Status:</strong>
                ${traduzirStatus(item.status)}
            </p>

            ${
                item.status === "pendente"
                ?
                `
                <div class="acoes">

                    <button
                        class="confirmar"
                        onclick="
                            confirmarAgendamento(${item.id})
                        "
                    >
                        ✓ Confirmar
                    </button>

                    <button
                        class="cancelar"
                        onclick="
                            cancelarAgendamento(${item.id})
                        "
                    >
                        ✕ Cancelar
                    </button>

                </div>
                `
                :
                ""
            }

        `;

        lista.appendChild(div);
    });
}


/* ==========================================
   STATUS
========================================== */

function traduzirStatus(status) {

    if (status === "pendente")
        return "⏳ Aguardando confirmação";

    if (status === "confirmado")
        return "✅ Confirmado";

    if (status === "cancelado")
        return "❌ Cancelado";

    return status;
}


/* ==========================================
   CONFIRMAR
========================================== */

function confirmarAgendamento(id) {

    const agendamento =
        agendamentos.find(
            item => item.id === id
        );

    if (!agendamento) return;


    agendamento.status =
        "confirmado";


    salvarTudo();

    atualizarAgendamentos();

    atualizarHorarios();


    const mensagem =
        `Olá ${agendamento.nome}! 💖

Seu agendamento na Ionara Cibele Esmalteria foi confirmado!

📅 Data: ${formatarData(agendamento.data)}
⏰ Horário: ${agendamento.horario}
💅 Serviço: ${agendamento.servico}

Esperamos você! 🌸`;


    const url =
        `https://wa.me/${limparNumero(
            agendamento.numero
        )}?text=${encodeURIComponent(mensagem)}`;


    window.open(url, "_blank");
}


/* ==========================================
   CANCELAR
========================================== */

function cancelarAgendamento(id) {

    const agendamento =
        agendamentos.find(
            item => item.id === id
        );

    if (!agendamento) return;


    agendamento.status =
        "cancelado";


    salvarTudo();

    atualizarAgendamentos();

    atualizarHorarios();


    alert(
        "Agendamento cancelado."
    );
}


/* ==========================================
   LIMPAR NÚMERO
========================================== */

function limparNumero(numero) {

    let limpo =
        numero.replace(/\D/g, "");

    if (limpo.startsWith("0")) {
        limpo = limpo.substring(1);
    }

    if (!limpo.startsWith("55")) {
        limpo = "55" + limpo;
    }

    return limpo;
}


/* ==========================================
   CARRINHO
========================================== */

function adicionarCarrinho(
    nome,
    preco
) {

    carrinho.push({
        id: Date.now(),
        nome: nome,
        preco: preco
    });

    salvarTudo();

    atualizarCarrinho();

    alert(
        `${nome} foi adicionado ao carrinho.`
    );
}


function removerCarrinho(id) {

    carrinho =
        carrinho.filter(
            item => item.id !== id
        );

    salvarTudo();

    atualizarCarrinho();
}


function limparCarrinho() {

    carrinho = [];

    salvarTudo();

    atualizarCarrinho();
}


function atualizarCarrinho() {

    const lista =
        document.getElementById(
            "listaCarrinho"
        );

    const contador =
        document.getElementById(
            "contadorCarrinho"
        );

    const total =
        document.getElementById(
            "totalCarrinho"
        );


    lista.innerHTML = "";


    contador.textContent =
        carrinho.length;


    if (carrinho.length === 0) {

        lista.innerHTML =
            "<p>Seu carrinho está vazio.</p>";

        total.textContent =
            "R$ 0,00";

        return;
    }


    let valorTotal = 0;


    carrinho.forEach(item => {

        valorTotal += item.preco;


        const div =
            document.createElement("div");

        div.className =
            "item-carrinho";


        div.innerHTML = `

            <div>

                <strong>
                    ${item.nome}
                </strong>

                <br>

                R$
                ${item.preco.toFixed(2).replace(".", ",")}

            </div>

            <button
                class="remover-item"
                onclick="
                    removerCarrinho(${item.id})
                "
            >
                Excluir
            </button>

        `;


        lista.appendChild(div);
    });


    total.textContent =
        `R$ ${valorTotal
            .toFixed(2)
            .replace(".", ",")}`;
}


function abrirCarrinho() {

    document.getElementById(
        "carrinhoModal"
    ).style.display = "block";

    atualizarCarrinho();
}


function fecharCarrinho() {

    document.getElementById(
        "carrinhoModal"
    ).style.display = "none";
}


/* ==========================================
   CALENDÁRIO VISUAL
========================================== */

function atualizarCalendarioVisual() {

    const input =
        document.getElementById(
            "dataAgendamento"
        );

    /*
       O calendário nativo do navegador
       não permite pintar cada dia de vermelho
       de forma confiável.

       Por isso, dias bloqueados continuam
       sendo impedidos pelo sistema.
    */

    if (input.value) {
        atualizarHorarios();
    }
}


/* ==========================================
   FECHAR MODAIS CLICANDO FORA
========================================== */

window.addEventListener(
    "click",
    function(event) {

        const login =
            document.getElementById(
                "loginModal"
            );

        const carrinho =
            document.getElementById(
                "carrinhoModal"
            );


        if (event.target === login) {

            fecharLogin();
        }


        if (event.target === carrinho) {

            fecharCarrinho();
        }
    }
);


/* ==========================================
   INICIALIZAÇÃO
========================================== */

document.addEventListener(
    "DOMContentLoaded",
    function() {

        atualizarCarrinho();

        atualizarListaFolgas();

        atualizarListaBloqueios();

        /*
           Impede escolher datas passadas.
        */

        const hoje =
            new Date();

        const ano =
            hoje.getFullYear();

        const mes =
            String(
                hoje.getMonth() + 1
            ).padStart(2, "0");

        const dia =
            String(
                hoje.getDate()
            ).padStart(2, "0");

        const dataMinima =
            `${ano}-${mes}-${dia}`;


        document.getElementById(
            "dataAgendamento"
        ).min = dataMinima;


        document.getElementById(
            "inicioFolga"
        ).min = dataMinima;


        document.getElementById(
            "fimFolga"
        ).min = dataMinima;
    }

);