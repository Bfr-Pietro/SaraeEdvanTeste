// Configuração do Supabase
const SUPABASE_URL = "https://gydyjgumggbltjejdgvm.supabase.co"
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd5ZHlqZ3VtZ2dibHRqZWpkZ3ZtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzYyNjY4MTAsImV4cCI6MjA1MTg0MjgxMH0.XpBZ4IVhh3HMRnZ3M_xd9Hg-FHjpfgRnxrACPpBn2-8"

let supabase
let countdownInterval = null

// Credenciais de Admin
const ADMIN_USERNAME = "SaraeEdvan11"
const ADMIN_PASSWORD = "SaraeEdvan11"

// ========== INICIALIZAÇÃO ==========
document.addEventListener("DOMContentLoaded", () => {
  console.log("[v0] Página carregada - Iniciando aplicação...")

  // Inicializar Supabase
  if (typeof window.supabase !== "undefined" && window.supabase.createClient) {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    console.log("[v0] Supabase inicializado com sucesso")
  } else {
    console.error("[v0] ERRO: Biblioteca Supabase não carregada")
  }

  // Inicializar módulos
  setupMenuHamburger()
  setupCountdown()
  setupRSVPForm()
  setupAdminSystem()

  console.log("[v0] Aplicação 100% inicializada")
})

// ========== MENU HAMBÚRGUER ==========
function setupMenuHamburger() {
  console.log("[v0] Configurando menu hambúrguer...")

  const menuToggle = document.getElementById("menuToggle")
  const sideMenu = document.getElementById("sideMenu")
  const closeMenu = document.getElementById("closeMenu")
  const overlay = document.getElementById("overlay")
  const menuLinks = document.querySelectorAll(".menu-link")

  // Verificar se todos os elementos existem
  if (!menuToggle) {
    console.error("[v0] ERRO: Botão menuToggle não encontrado")
    return
  }
  if (!sideMenu) {
    console.error("[v0] ERRO: sideMenu não encontrado")
    return
  }
  if (!closeMenu) {
    console.error("[v0] ERRO: Botão closeMenu não encontrado")
    return
  }
  if (!overlay) {
    console.error("[v0] ERRO: overlay não encontrado")
    return
  }

  console.log("[v0] Elementos do menu encontrados - Configurando eventos...")

  // Abrir menu
  menuToggle.addEventListener("click", (e) => {
    e.preventDefault()
    e.stopPropagation()
    console.log("[v0] Menu hambúrguer clicado - ABRINDO MENU")
    openMenu()
  })

  // Fechar menu (botão X)
  closeMenu.addEventListener("click", (e) => {
    e.preventDefault()
    e.stopPropagation()
    console.log("[v0] Botão fechar clicado - FECHANDO MENU")
    closeMenuFunc()
  })

  // Fechar menu (clique no overlay)
  overlay.addEventListener("click", () => {
    console.log("[v0] Overlay clicado - FECHANDO MENU")
    closeMenuFunc()
  })

  // Links do menu
  menuLinks.forEach((link, index) => {
    link.addEventListener("click", function (e) {
      const href = this.getAttribute("href")
      console.log(`[v0] Link ${index + 1} clicado: ${href}`)

      // Se for o link de admin
      if (this.id === "adminLoginLink") {
        e.preventDefault()
        closeMenuFunc()
        setTimeout(() => {
          showLoginModal()
        }, 400)
        return
      }

      // Se for link de âncora
      if (href && href.startsWith("#")) {
        e.preventDefault()
        const targetId = href.substring(1)
        const target = document.getElementById(targetId)

        if (target) {
          closeMenuFunc()
          setTimeout(() => {
            target.scrollIntoView({
              behavior: "smooth",
              block: "start",
            })
          }, 400)
        } else {
          console.error(`[v0] Seção ${targetId} não encontrada`)
        }
      }
    })
  })

  function openMenu() {
    console.log("[v0] ABRINDO SIDEBAR...")
    sideMenu.classList.add("active")
    overlay.classList.add("active")
    document.body.style.overflow = "hidden"
    console.log("[v0] Sidebar ABERTA com sucesso")
  }

  function closeMenuFunc() {
    console.log("[v0] FECHANDO SIDEBAR...")
    sideMenu.classList.remove("active")
    overlay.classList.remove("active")
    document.body.style.overflow = "auto"
    console.log("[v0] Sidebar FECHADA com sucesso")
  }

  console.log("[v0] Menu hambúrguer configurado com sucesso!")
}

// ========== CONTADOR REGRESSIVO ==========
function setupCountdown() {
  console.log("[v0] Configurando contador regressivo...")

  const daysEl = document.getElementById("days")
  const hoursEl = document.getElementById("hours")
  const minutesEl = document.getElementById("minutes")
  const secondsEl = document.getElementById("seconds")

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) {
    console.error("[v0] ERRO: Elementos do contador não encontrados")
    return
  }

  // Data do casamento: 11 de Fevereiro de 2026
  const weddingDate = new Date("2026-02-11T00:00:00").getTime()
  console.log("[v0] Data do casamento:", new Date(weddingDate).toLocaleString("pt-BR"))

  function updateCountdown() {
    const now = new Date().getTime()
    const distance = weddingDate - now

    if (distance < 0) {
      console.log("[v0] Data do casamento já passou!")
      daysEl.textContent = "0"
      hoursEl.textContent = "0"
      minutesEl.textContent = "0"
      secondsEl.textContent = "0"
      if (countdownInterval) {
        clearInterval(countdownInterval)
      }
      return
    }

    // Calcular tempo restante
    const days = Math.floor(distance / (1000 * 60 * 60 * 24))
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((distance % (1000 * 60)) / 1000)

    // Atualizar DOM
    daysEl.textContent = days
    hoursEl.textContent = hours
    minutesEl.textContent = minutes
    secondsEl.textContent = seconds
  }

  // Primeira atualização imediata
  console.log("[v0] Iniciando primeira atualização do contador...")
  updateCountdown()

  // Atualizar a cada segundo
  countdownInterval = setInterval(updateCountdown, 1000)
  console.log("[v0] Contador regressivo configurado e RODANDO!")
}

// ========== FORMULÁRIO RSVP ==========
function setupRSVPForm() {
  console.log("[v0] Configurando formulário RSVP...")

  const rsvpForm = document.getElementById("rsvpForm")
  const successMessage = document.getElementById("successMessage")
  const whatsappInput = document.getElementById("whatsapp")

  if (!rsvpForm || !successMessage) {
    console.error("[v0] ERRO: Elementos do formulário não encontrados")
    return
  }

  // Máscara de WhatsApp
  whatsappInput.addEventListener("input", (e) => {
    let value = e.target.value.replace(/\D/g, "")

    if (value.length <= 11) {
      value = value.replace(/^(\d{2})(\d)/g, "($1) $2")
      value = value.replace(/(\d)(\d{4})$/, "$1-$2")
    }

    e.target.value = value
  })

  // Submit do formulário
  rsvpForm.addEventListener("submit", async (e) => {
    e.preventDefault()
    console.log("[v0] Formulário RSVP submetido")

    const formData = {
      nome_completo: document.getElementById("nome").value,
      whatsapp: document.getElementById("whatsapp").value,
      email: document.getElementById("email").value,
      quantidade_adultos: Number.parseInt(document.getElementById("adultos").value),
      quantidade_criancas: Number.parseInt(document.getElementById("criancas").value),
      vai_comparecer: document.querySelector('input[name="comparecer"]:checked').value === "sim",
    }

    console.log("[v0] Dados do formulário:", formData)

    try {
      if (!supabase) {
        throw new Error("Supabase não inicializado")
      }

      const { data, error } = await supabase.from("rsvp_confirmations").insert([formData]).select()

      if (error) throw error

      console.log("[v0] Confirmação salva com sucesso:", data)

      // Mostrar mensagem de sucesso
      rsvpForm.style.display = "none"
      successMessage.classList.add("show")
      successMessage.scrollIntoView({ behavior: "smooth", block: "center" })

      // Resetar após 5 segundos
      setTimeout(() => {
        successMessage.classList.remove("show")
        rsvpForm.style.display = "block"
        rsvpForm.reset()
      }, 5000)
    } catch (error) {
      console.error("[v0] ERRO ao salvar confirmação:", error)
      alert("Erro ao enviar confirmação. Por favor, tente novamente.")
    }
  })

  console.log("[v0] Formulário RSVP configurado com sucesso!")
}

// ========== SISTEMA ADMINISTRATIVO ==========
function setupAdminSystem() {
  console.log("[v0] Configurando sistema administrativo...")

  const loginModal = document.getElementById("loginModal")
  const closeLoginModal = document.getElementById("closeLoginModal")
  const loginForm = document.getElementById("loginForm")
  const loginError = document.getElementById("loginError")
  const adminPanel = document.getElementById("adminPanel")
  const logoutBtn = document.getElementById("logoutBtn")

  if (!loginModal || !loginForm || !adminPanel) {
    console.error("[v0] ERRO: Elementos de admin não encontrados")
    return
  }

  // Fechar modal de login
  closeLoginModal.addEventListener("click", () => {
    hideLoginModal()
  })

  loginModal.addEventListener("click", (e) => {
    if (e.target === loginModal) {
      hideLoginModal()
    }
  })

  // Login
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault()

    const username = document.getElementById("adminUsername").value
    const password = document.getElementById("adminPassword").value

    console.log("[v0] Tentativa de login:", username)

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      console.log("[v0] Login bem-sucedido!")
      hideLoginModal()
      showAdminPanel()
    } else {
      console.log("[v0] Login falhou - credenciais incorretas")
      loginError.textContent = "Usuário ou senha incorretos!"
      loginError.classList.add("show")
    }
  })

  // Logout
  logoutBtn.addEventListener("click", () => {
    console.log("[v0] Fazendo logout...")
    adminPanel.classList.remove("active")
    document.body.style.overflow = "auto"
  })

  // Sistema de abas
  const tabBtns = document.querySelectorAll(".admin-tab-btn")
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      switchTab(this.dataset.tab)
    })
  })

  // Formulário de configurações
  const settingsForm = document.getElementById("settingsForm")
  if (settingsForm) {
    settingsForm.addEventListener("submit", async (e) => {
      e.preventDefault()
      await saveSettings()
    })
  }

  console.log("[v0] Sistema administrativo configurado!")
}

function showLoginModal() {
  const loginModal = document.getElementById("loginModal")
  loginModal.classList.add("active")
  console.log("[v0] Modal de login exibido")
}

function hideLoginModal() {
  const loginModal = document.getElementById("loginModal")
  const loginForm = document.getElementById("loginForm")
  const loginError = document.getElementById("loginError")

  loginModal.classList.remove("active")
  loginForm.reset()
  loginError.classList.remove("show")
  console.log("[v0] Modal de login fechado")
}

function showAdminPanel() {
  const adminPanel = document.getElementById("adminPanel")
  adminPanel.classList.add("active")
  document.body.style.overflow = "hidden"
  switchTab("confirmations")
  console.log("[v0] Painel administrativo exibido")
}

function switchTab(tabName) {
  console.log("[v0] Mudando para aba:", tabName)

  // Atualizar botões
  document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
    btn.classList.remove("active")
    if (btn.dataset.tab === tabName) {
      btn.classList.add("active")
    }
  })

  // Atualizar conteúdo
  document.querySelectorAll(".admin-tab-content").forEach((content) => {
    content.classList.remove("active")
  })

  const targetTab = document.getElementById(tabName + "Tab")
  if (targetTab) {
    targetTab.classList.add("active")
  }

  // Carregar dados
  if (tabName === "confirmations") {
    loadConfirmations()
  } else if (tabName === "settings") {
    loadSettings()
  }
}

async function loadConfirmations() {
  console.log("[v0] Carregando confirmações...")

  const loadingMessage = document.getElementById("loadingMessage")
  const noDataMessage = document.getElementById("noDataMessage")
  const confirmationsBody = document.getElementById("confirmationsBody")

  loadingMessage.style.display = "block"
  noDataMessage.style.display = "none"
  confirmationsBody.innerHTML = ""

  try {
    if (!supabase) {
      throw new Error("Supabase não inicializado")
    }

    const { data, error } = await supabase
      .from("rsvp_confirmations")
      .select("*")
      .order("created_at", { ascending: false })

    if (error) throw error

    loadingMessage.style.display = "none"

    if (!data || data.length === 0) {
      noDataMessage.style.display = "block"
      updateStats(0, 0, 0, 0)
      console.log("[v0] Nenhuma confirmação encontrada")
      return
    }

    console.log(`[v0] ${data.length} confirmações carregadas`)

    let totalAttending = 0
    let totalAdults = 0
    let totalChildren = 0

    data.forEach((confirmation) => {
      const row = document.createElement("tr")

      const statusClass = confirmation.vai_comparecer ? "status-sim" : "status-nao"
      const statusText = confirmation.vai_comparecer ? "Sim" : "Não"

      if (confirmation.vai_comparecer) {
        totalAttending++
        totalAdults += confirmation.quantidade_adultos || 0
        totalChildren += confirmation.quantidade_criancas || 0
      }

      const formattedDate = new Date(confirmation.created_at).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })

      row.innerHTML = `
                <td>${confirmation.nome_completo}</td>
                <td>${confirmation.whatsapp}</td>
                <td>${confirmation.email}</td>
                <td>${confirmation.quantidade_adultos}</td>
                <td>${confirmation.quantidade_criancas}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>${formattedDate}</td>
            `

      confirmationsBody.appendChild(row)
    })

    updateStats(data.length, totalAttending, totalAdults, totalChildren)
  } catch (error) {
    console.error("[v0] ERRO ao carregar confirmações:", error)
    loadingMessage.textContent = "Erro ao carregar confirmações."
    loadingMessage.style.color = "#ef4444"
  }
}

function updateStats(total, attending, adults, children) {
  document.getElementById("totalConfirmations").textContent = total
  document.getElementById("totalAttending").textContent = attending
  document.getElementById("totalAdults").textContent = adults
  document.getElementById("totalChildren").textContent = children
  console.log(`[v0] Stats atualizadas: ${total} total, ${attending} comparecem`)
}

async function loadSettings() {
  console.log("[v0] Carregando configurações...")

  try {
    if (!supabase) {
      throw new Error("Supabase não inicializado")
    }

    const { data, error } = await supabase.from("site_settings").select("*").single()

    if (error && error.code !== "PGRST116") throw error

    if (data) {
      document.getElementById("settingsWeddingDate").value = data.wedding_date || "2026-02-11"
      document.getElementById("settingsMessage").value = data.special_message || ""
      document.getElementById("settingsLocation").value = data.location || ""
      document.getElementById("settingsTime").value = data.event_time || ""
      console.log("[v0] Configurações carregadas")
    }
  } catch (error) {
    console.error("[v0] ERRO ao carregar configurações:", error)
  }
}

async function saveSettings() {
  console.log("[v0] Salvando configurações...")

  const settings = {
    wedding_date: document.getElementById("settingsWeddingDate").value,
    special_message: document.getElementById("settingsMessage").value,
    location: document.getElementById("settingsLocation").value,
    event_time: document.getElementById("settingsTime").value,
    updated_at: new Date().toISOString(),
  }

  try {
    if (!supabase) {
      throw new Error("Supabase não inicializado")
    }

    const { data: existing } = await supabase.from("site_settings").select("id").single()

    let result
    if (existing) {
      result = await supabase.from("site_settings").update(settings).eq("id", existing.id)
    } else {
      result = await supabase.from("site_settings").insert([settings])
    }

    if (result.error) throw result.error

    alert("Configurações salvas com sucesso!")
    console.log("[v0] Configurações salvas")
  } catch (error) {
    console.error("[v0] ERRO ao salvar configurações:", error)
    alert("Erro ao salvar configurações. Tente novamente.")
  }
}
