
const pacotesIniciais = [
  {
    id: 1,
    destino: "Rio de Janeiro",
    preco: 1890,
    duracao: 5,
    descricao: "Praias, Cristo Redentor e vida noturna em um roteiro completo.",
    imagem: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?q=80&w=1200&auto=format&fit=crop",
    vagas: 20
  },
  {
    id: 2,
    destino: "Gramado",
    preco: 2390,
    duracao: 4,
    descricao: "Clima europeu, gastronomia de alto nível e passeios românticos.",
    imagem: "https://www.segueviagem.com.br/wp-content/uploads/2021/05/Igreja-Matriz-Sao-Pedro-Gramado-Rio-Grande-do-Sul-shutterstock_1633168567.jpg",
    vagas: 14
  },
  {
    id: 3,
    destino: "Salvador",
    preco: 1590,
    duracao: 6,
    descricao: "Cultura, música, culinária baiana e praias incríveis.",
    imagem: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop",
    vagas: 18
  }
];


let pacotes = JSON.parse(localStorage.getItem("pacotes")) || pacotesIniciais;
let reservas = JSON.parse(localStorage.getItem("reservas")) || [];
let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
let usuarioLogado = JSON.parse(localStorage.getItem("usuarioLogado")) || null;


if (!usuarios.some(u => u.email === "admin@viajemais.com")) {
  usuarios.push({
    id: 999,
    nome: "Administrador",
    email: "admin@viajemais.com",
    senha: "1234",
    role: "admin"
  });
  salvarDados();
}


function salvarDados() {
  localStorage.setItem("pacotes", JSON.stringify(pacotes));
  localStorage.setItem("reservas", JSON.stringify(reservas));
  localStorage.setItem("usuarios", JSON.stringify(usuarios));
  localStorage.setItem("usuarioLogado", JSON.stringify(usuarioLogado));
}

function goToView(viewId) {
  if (viewId === "admin" && !isAdmin()) {
    alert("Acesso restrito ao administrador.");
    viewId = "home";
  }

  document.querySelectorAll(".view").forEach(view => view.classList.remove("active"));
  document.getElementById(viewId).classList.add("active");

  document.querySelectorAll(".nav-btn").forEach(btn => btn.classList.remove("active"));
  const btnAtivo = document.querySelector(`.nav-btn[data-view="${viewId}"]`);
  if (btnAtivo) btnAtivo.classList.add("active");
}

function isAdmin() {
  return !!usuarioLogado && usuarioLogado.role === "admin";
}

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => goToView(btn.dataset.view));
});


function atualizarTopoSessao() {
  const usuarioLogadoTexto = document.getElementById("usuarioLogadoTexto");
  const btnLogout = document.getElementById("btnLogout");
  const adminBtn = document.querySelector(".admin-only");

  if (usuarioLogado) {
    usuarioLogadoTexto.textContent = `Olá, ${usuarioLogado.nome}`;
    btnLogout.classList.remove("hidden");
  } else {
    usuarioLogadoTexto.textContent = "Não logado";
    btnLogout.classList.add("hidden");
  }

  if (isAdmin()) {
    adminBtn.classList.remove("hidden");
  } else {
    adminBtn.classList.add("hidden");
  }
}

document.getElementById("btnLogout").addEventListener("click", () => {
  usuarioLogado = null;
  salvarDados();
  atualizarTopoSessao();
  renderReservas();
  goToView("home");
  alert("Logout realizado com sucesso.");
});

function renderPacotes(lista = pacotes) {
  const container = document.getElementById("listaPacotes");
  container.innerHTML = "";

  if (!lista.length) {
    container.innerHTML = `<div class="card empty">Nenhum pacote encontrado.</div>`;
    return;
  }

  lista.forEach(p => {
    container.innerHTML += `
      <article class="card">
        <img class="pacote-img" src="${p.imagem}" alt="${p.destino}" />
        <span class="badge">${p.destino}</span>
        <h3>${formatarMoeda(p.preco)}</h3>
        <p class="meta">${p.duracao} dias • ${p.vagas} vagas</p>
        <p>${p.descricao}</p>
        <div class="actions">
          <button class="primary" onclick="reservarPacote(${p.id})">Reservar</button>
        </div>
      </article>
    `;
  });
}


function renderReservas() {
  const container = document.getElementById("listaReservas");
  container.innerHTML = "";

  if (!usuarioLogado) {
    container.innerHTML = `<div class="card empty">Faça login para visualizar suas reservas.</div>`;
    return;
  }

  const minhasReservas = reservas.filter(r => r.usuarioId === usuarioLogado.id);

  if (!minhasReservas.length) {
    container.innerHTML = `<div class="card empty">Você ainda não possui reservas.</div>`;
    return;
  }

  minhasReservas.forEach(r => {
    container.innerHTML += `
      <div class="card">
        <h3>${r.destino}</h3>
        <p class="meta">Data: ${r.dataReserva} • Status: ${r.status}</p>
        <button class="danger" onclick="cancelarReserva(${r.id})">Cancelar</button>
      </div>
    `;
  });
}

function reservarPacote(pacoteId) {
  if (!usuarioLogado) {
    alert("Você precisa estar logado para reservar.");
    goToView("auth");
    return;
  }

  const pacote = pacotes.find(p => p.id === pacoteId);

  if (!pacote) {
    alert("Pacote não encontrado.");
    return;
  }

  if (pacote.vagas <= 0) {
    alert("Este pacote está sem vagas.");
    return;
  }

  pacote.vagas -= 1;

  reservas.push({
    id: Date.now(),
    usuarioId: usuarioLogado.id,
    viagemId: pacote.id,
    destino: pacote.destino,
    dataReserva: new Date().toLocaleDateString("pt-BR"),
    status: "Confirmada"
  });

  salvarDados();
  renderPacotes();
  renderReservas();
  renderAdmin();
  alert("Reserva confirmada com sucesso!");
}

function cancelarReserva(reservaId) {
  const reserva = reservas.find(r => r.id === reservaId);

  if (!reserva || !usuarioLogado || reserva.usuarioId !== usuarioLogado.id) {
    return;
  }

  const pacote = pacotes.find(p => p.id === reserva.viagemId);
  if (pacote) pacote.vagas += 1;

  reservas = reservas.filter(r => r.id !== reservaId);

  salvarDados();
  renderPacotes();
  renderReservas();
  renderAdmin();
  alert("Reserva cancelada.");
}


document.getElementById("btnFiltrar").addEventListener("click", () => {
  const destino = document.getElementById("filtroDestino").value.trim().toLowerCase();
  const precoMaxInput = document.getElementById("filtroPreco").value;
  const duracaoMaxInput = document.getElementById("filtroDuracao").value;

  const precoMax = precoMaxInput ? Number(precoMaxInput) : Infinity;
  const duracaoMax = duracaoMaxInput ? Number(duracaoMaxInput) : Infinity;

  const filtrados = pacotes.filter(p =>
    p.destino.toLowerCase().includes(destino) &&
    p.preco <= precoMax &&
    p.duracao <= duracaoMax
  );

  renderPacotes(filtrados);
});

document.getElementById("btnLimpar").addEventListener("click", () => {
  document.getElementById("filtroDestino").value = "";
  document.getElementById("filtroPreco").value = "";
  document.getElementById("filtroDuracao").value = "";
  renderPacotes();
});


document.getElementById("formCadastro").addEventListener("submit", e => {
  e.preventDefault();

  const nome = document.getElementById("cadNome").value.trim();
  const email = document.getElementById("cadEmail").value.trim().toLowerCase();
  const senha = document.getElementById("cadSenha").value.trim();

  if (nome.length < 3) {
    alert("Nome deve ter pelo menos 3 caracteres.");
    return;
  }

  if (senha.length < 4) {
    alert("Senha deve ter pelo menos 4 caracteres.");
    return;
  }

  const emailJaExiste = usuarios.some(u => u.email === email);
  if (emailJaExiste) {
    alert("Este email já está cadastrado.");
    return;
  }

  const novoUsuario = {
    id: Date.now(),
    nome,
    email,
    senha,
    role: "user"
  };

  usuarios.push(novoUsuario);
  usuarioLogado = novoUsuario;

  salvarDados();
  atualizarTopoSessao();
  renderReservas();

  e.target.reset();
  goToView("home");
  alert("Conta criada com sucesso!");
});

document.getElementById("formLogin").addEventListener("submit", e => {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const senha = document.getElementById("loginSenha").value.trim();

  const usuario = usuarios.find(u => u.email === email && u.senha === senha);

  if (!usuario) {
    alert("Email ou senha inválidos.");
    return;
  }

  usuarioLogado = usuario;
  salvarDados();
  atualizarTopoSessao();
  renderReservas();

  e.target.reset();
  goToView("home");
  alert("Login realizado com sucesso!");
});


function renderAdmin() {
  const adminLista = document.getElementById("adminLista");
  adminLista.innerHTML = "";

  if (!isAdmin()) {
    adminLista.innerHTML = `<div class="card empty">Área restrita. Faça login como administrador.</div>`;
    return;
  }

  if (!pacotes.length) {
    adminLista.innerHTML = `<div class="card empty">Nenhum pacote cadastrado.</div>`;
    return;
  }

  pacotes.forEach(p => {
    adminLista.innerHTML += `
      <div class="card">
        <h3>${p.destino}</h3>
        <p class="meta">${formatarMoeda(p.preco)} • ${p.duracao} dias • ${p.vagas} vagas</p>
        <p>${p.descricao}</p>
        <div class="actions">
          <button class="secondary" onclick="editarPacote(${p.id})">Editar</button>
          <button class="danger" onclick="excluirPacote(${p.id})">Excluir</button>
        </div>
      </div>
    `;
  });
}

function editarPacote(id) {
  if (!isAdmin()) return;

  const pacote = pacotes.find(p => p.id === id);
  if (!pacote) return;

  document.getElementById("pacoteId").value = pacote.id;
  document.getElementById("destino").value = pacote.destino;
  document.getElementById("preco").value = pacote.preco;
  document.getElementById("duracao").value = pacote.duracao;
  document.getElementById("vagas").value = pacote.vagas;
  document.getElementById("imagem").value = pacote.imagem;
  document.getElementById("descricao").value = pacote.descricao;

  goToView("admin");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function excluirPacote(id) {
  if (!isAdmin()) return;

  const possuiReserva = reservas.some(r => r.viagemId === id);
  if (possuiReserva) {
    alert("Não é possível excluir: existem reservas vinculadas a este pacote.");
    return;
  }

  const confirmar = confirm("Tem certeza que deseja excluir este pacote?");
  if (!confirmar) return;

  pacotes = pacotes.filter(p => p.id !== id);
  salvarDados();
  renderPacotes();
  renderAdmin();
}

document.getElementById("formPacote").addEventListener("submit", e => {
  e.preventDefault();

  if (!isAdmin()) {
    alert("Acesso negado.");
    return;
  }

  const id = Number(document.getElementById("pacoteId").value);
  const destino = document.getElementById("destino").value.trim();
  const preco = Number(document.getElementById("preco").value);
  const duracao = Number(document.getElementById("duracao").value);
  const vagas = Number(document.getElementById("vagas").value);
  const imagem = document.getElementById("imagem").value.trim();
  const descricao = document.getElementById("descricao").value.trim();

  if (destino.length < 2) {
    alert("Destino inválido.");
    return;
  }
  if (preco <= 0 || duracao <= 0 || vagas < 0) {
    alert("Preencha preço, duração e vagas com valores válidos.");
    return;
  }
  if (descricao.length < 10) {
    alert("A descrição deve ter pelo menos 10 caracteres.");
    return;
  }

  const pacoteData = {
    id: id || Date.now(),
    destino,
    preco,
    duracao,
    vagas,
    imagem,
    descricao
  };

  if (id) {
    pacotes = pacotes.map(p => (p.id === id ? pacoteData : p));
  } else {
    pacotes.push(pacoteData);
  }

  salvarDados();
  e.target.reset();
  document.getElementById("pacoteId").value = "";

  renderPacotes();
  renderAdmin();
  alert(id ? "Pacote atualizado." : "Pacote criado.");
});

document.getElementById("cancelarEdicao").addEventListener("click", () => {
  document.getElementById("formPacote").reset();
  document.getElementById("pacoteId").value = "";
});


atualizarTopoSessao();
renderPacotes();
renderReservas();
renderAdmin();