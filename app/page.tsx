"use client"

import type React from "react"
import { useEffect, useState, useRef } from "react"
import { createClient } from "@supabase/supabase-js"

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })
  const [loginModalOpen, setLoginModalOpen] = useState(false)
  const [adminPanelOpen, setAdminPanelOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("confirmations")
  const [confirmations, setConfirmations] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [formSuccess, setFormSuccess] = useState(false)
  const [stats, setStats] = useState({ total: 0, attending: 0, adults: 0, children: 0 })

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({})
  const [submitting, setSubmitting] = useState(false)
  const [alreadyConfirmed, setAlreadyConfirmed] = useState(false)

  const [settings, setSettings] = useState({
    wedding_date: "2026-02-11T00:00:00",
    bride_name: "Sara",
    groom_name: "Edvan",
    story_text:
      "É com imenso amor e alegria que convidamos você para celebrar conosco o início de uma nova jornada. Após compartilharmos tantos momentos especiais, chegou o momento de unirmos nossas vidas para sempre. Sua presença é fundamental para tornar este dia ainda mais memorável!",
    location_name: "A definir",
    location_address: "",
    location_maps_url: "",
  })
  const [settingsLoading, setSettingsLoading] = useState(false)
  const [settingsSaved, setSettingsSaved] = useState(false)

  const supabaseRef = useRef<any>(null)

  // Inicializar Supabase
  useEffect(() => {
    supabaseRef.current = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    )
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      const { data, error } = await supabaseRef.current.from("site_settings").select("*").single()

      if (data) {
        setSettings(data)
      }
    } catch (error) {
      console.log("[v0] Usando configurações padrão")
    }
  }

  useEffect(() => {
    const weddingDate = new Date(settings.wedding_date).getTime()

    const updateCountdown = () => {
      const now = new Date().getTime()
      const distance = weddingDate - now

      if (distance < 0) {
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 })
        return
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24))
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((distance % (1000 * 60)) / 1000)

      setCountdown({ days, hours, minutes, seconds })
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 1000)

    return () => clearInterval(interval)
  }, [settings.wedding_date])

  // Abrir/fechar menu
  const openMenu = () => {
    setMenuOpen(true)
  }

  const closeMenu = () => {
    setMenuOpen(false)
  }

  // Navegação suave
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (element) {
      closeMenu()
      setTimeout(() => {
        element.scrollIntoView({ behavior: "smooth", block: "start" })
      }, 400)
    }
  }

  const validateForm = (formData: any): { [key: string]: string } => {
    const errors: { [key: string]: string } = {}

    // Validar nome (mínimo 3 caracteres, apenas letras e espaços)
    if (!formData.nome_completo || formData.nome_completo.trim().length < 3) {
      errors.nome = "Nome deve ter pelo menos 3 caracteres"
    } else if (!/^[a-zA-ZÀ-ÿ\s]+$/.test(formData.nome_completo)) {
      errors.nome = "Nome deve conter apenas letras"
    }

    // Validar WhatsApp (formato brasileiro)
    const whatsappClean = formData.whatsapp.replace(/\D/g, "")
    if (!whatsappClean || whatsappClean.length < 10 || whatsappClean.length > 11) {
      errors.whatsapp = "WhatsApp inválido. Use o formato (00) 00000-0000"
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!formData.email || !emailRegex.test(formData.email)) {
      errors.email = "E-mail inválido"
    }

    // Validar quantidade de adultos
    if (formData.quantidade_adultos < 1 || formData.quantidade_adultos > 10) {
      errors.adultos = "Quantidade de adultos deve ser entre 1 e 10"
    }

    // Validar quantidade de crianças
    if (formData.quantidade_criancas < 0 || formData.quantidade_criancas > 10) {
      errors.criancas = "Quantidade de crianças deve ser entre 0 e 10"
    }

    return errors
  }

  const checkAlreadyConfirmed = async (email: string, whatsapp: string): Promise<boolean> => {
    try {
      const { data, error } = await supabaseRef.current
        .from("rsvp_confirmations")
        .select("id")
        .or(`email.eq.${email},whatsapp.eq.${whatsapp}`)
        .limit(1)

      return data && data.length > 0
    } catch (error) {
      return false
    }
  }

  // RSVP Form com validação
  const handleRSVPSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormErrors({})
    setSubmitting(true)
    setAlreadyConfirmed(false)

    const form = e.currentTarget
    const formData = {
      nome_completo: (form.elements.namedItem("nome") as HTMLInputElement).value.trim(),
      whatsapp: (form.elements.namedItem("whatsapp") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value.trim().toLowerCase(),
      quantidade_adultos: Number.parseInt((form.elements.namedItem("adultos") as HTMLInputElement).value),
      quantidade_criancas: Number.parseInt((form.elements.namedItem("criancas") as HTMLInputElement).value) || 0,
      vai_comparecer: (form.elements.namedItem("comparecer") as HTMLInputElement).value === "sim",
    }

    // Validar dados
    const errors = validateForm(formData)
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      setSubmitting(false)
      return
    }

    // Verificar se já confirmou
    const alreadyExists = await checkAlreadyConfirmed(formData.email, formData.whatsapp)
    if (alreadyExists) {
      setAlreadyConfirmed(true)
      setSubmitting(false)
      return
    }

    try {
      const { error } = await supabaseRef.current.from("rsvp_confirmations").insert([formData])

      if (error) throw error

      setFormSuccess(true)
      form.reset()

      setTimeout(() => {
        setFormSuccess(false)
      }, 5000)
    } catch (error) {
      console.error("[v0] Erro ao salvar:", error)
      alert("Erro ao enviar confirmação. Tente novamente.")
    } finally {
      setSubmitting(false)
    }
  }

  // Login admin
  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const form = e.currentTarget
    const username = (form.elements.namedItem("adminUsername") as HTMLInputElement).value
    const password = (form.elements.namedItem("adminPassword") as HTMLInputElement).value

    if (username === "SaraeEdvan11" && password === "SaraeEdvan11") {
      setLoginModalOpen(false)
      setAdminPanelOpen(true)
      setActiveTab("confirmations")
    } else {
      alert("Usuário ou senha incorretos!")
    }
  }

  // Carregar confirmações
  const loadConfirmations = async () => {
    setLoading(true)

    try {
      const { data, error } = await supabaseRef.current
        .from("rsvp_confirmations")
        .select("*")
        .order("created_at", { ascending: false })

      if (error) throw error

      setConfirmations(data || [])

      let totalAttending = 0
      let totalAdults = 0
      let totalChildren = 0

      data?.forEach((c: any) => {
        if (c.vai_comparecer) {
          totalAttending++
          totalAdults += c.quantidade_adultos || 0
          totalChildren += c.quantidade_criancas || 0
        }
      })

      setStats({
        total: data?.length || 0,
        attending: totalAttending,
        adults: totalAdults,
        children: totalChildren,
      })
    } catch (error) {
      console.error("[v0] Erro:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteConfirmation = async (id: string, name: string) => {
    if (!confirm(`Tem certeza que deseja excluir a confirmação de ${name}?`)) {
      return
    }

    try {
      const { error } = await supabaseRef.current.from("rsvp_confirmations").delete().eq("id", id)

      if (error) throw error

      // Recarregar lista
      loadConfirmations()
    } catch (error) {
      console.error("[v0] Erro ao excluir:", error)
      alert("Erro ao excluir confirmação. Tente novamente.")
    }
  }

  const openWhatsApp = (whatsapp: string, name: string) => {
    const cleanNumber = whatsapp.replace(/\D/g, "")
    // Adicionar código do Brasil se não tiver
    const fullNumber = cleanNumber.startsWith("55") ? cleanNumber : `55${cleanNumber}`
    const message = encodeURIComponent(`Olá ${name}! Aqui é do casamento de Sara e Edvan.`)
    window.open(`https://wa.me/${fullNumber}?text=${message}`, "_blank")
  }

  const handleSettingsSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSettingsLoading(true)

    try {
      const { error } = await supabaseRef.current.from("site_settings").upsert({
        id: 1,
        ...settings,
        updated_at: new Date().toISOString(),
      })

      if (error) throw error

      setSettingsSaved(true)
      await loadSettings()

      setTimeout(() => {
        setSettingsSaved(false)
      }, 3000)
    } catch (error) {
      console.error("[v0] Erro ao salvar:", error)
      alert("Erro ao salvar configurações. Tente novamente.")
    } finally {
      setSettingsLoading(false)
    }
  }

  // Carregar confirmações quando abrir aba
  useEffect(() => {
    if (adminPanelOpen && activeTab === "confirmations") {
      loadConfirmations()
    }
  }, [adminPanelOpen, activeTab])

  // Máscara WhatsApp
  const formatWhatsApp = (value: string) => {
    const cleaned = value.replace(/\D/g, "")
    let formatted = cleaned
    if (cleaned.length <= 11) {
      formatted = cleaned.replace(/^(\d{2})(\d)/g, "($1) $2")
      formatted = formatted.replace(/(\d)(\d{4})$/, "$1-$2")
    }
    return formatted
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })
  }

  return (
    <>
      {/* Menu Hambúrguer */}
      <button className="menu-toggle" onClick={openMenu} aria-label="Abrir menu">
        <span></span>
        <span></span>
        <span></span>
      </button>

      {/* Menu Lateral */}
      <nav className={`side-menu ${menuOpen ? "active" : ""}`}>
        <button className="close-menu" onClick={closeMenu} aria-label="Fechar menu">
          &times;
        </button>
        <ul>
          <li>
            <a onClick={() => scrollToSection("home")} className="menu-link">
              Início
            </a>
          </li>
          <li>
            <a onClick={() => scrollToSection("mensagem")} className="menu-link">
              Nossa Mensagem
            </a>
          </li>
          <li>
            <a onClick={() => scrollToSection("contador")} className="menu-link">
              Contagem Regressiva
            </a>
          </li>
          <li>
            <a onClick={() => scrollToSection("localizacao")} className="menu-link">
              Localização
            </a>
          </li>
          <li>
            <a onClick={() => scrollToSection("rsvp")} className="menu-link">
              Confirmação
            </a>
          </li>
          <li>
            <a
              onClick={() => {
                closeMenu()
                setTimeout(() => setLoginModalOpen(true), 400)
              }}
              className="menu-link"
            >
              Admin
            </a>
          </li>
        </ul>
      </nav>

      {/* Overlay */}
      <div className={`overlay ${menuOpen ? "active" : ""}`} onClick={closeMenu}></div>

      {/* Modal de Login */}
      {loginModalOpen && (
        <div className="modal active">
          <div className="modal-content">
            <button className="close-modal" onClick={() => setLoginModalOpen(false)}>
              &times;
            </button>
            <h2>Acesso Administrativo</h2>
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="adminUsername">Usuário</label>
                <input type="text" id="adminUsername" name="adminUsername" required autoComplete="username" />
              </div>
              <div className="form-group">
                <label htmlFor="adminPassword">Senha</label>
                <input
                  type="password"
                  id="adminPassword"
                  name="adminPassword"
                  required
                  autoComplete="current-password"
                />
              </div>
              <button type="submit" className="submit-btn">
                Entrar
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Painel Administrativo */}
      {adminPanelOpen && (
        <div className="admin-panel active">
          <div className="admin-header">
            <h1>Painel Administrativo</h1>
            <button className="logout-btn" onClick={() => setAdminPanelOpen(false)}>
              Sair
            </button>
          </div>

          <div className="admin-tabs">
            <button
              className={`admin-tab-btn ${activeTab === "confirmations" ? "active" : ""}`}
              onClick={() => setActiveTab("confirmations")}
            >
              Confirmações
            </button>
            <button
              className={`admin-tab-btn ${activeTab === "settings" ? "active" : ""}`}
              onClick={() => setActiveTab("settings")}
            >
              Configurações
            </button>
          </div>

          {activeTab === "confirmations" && (
            <div className="admin-tab-content active">
              <div className="admin-content">
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-number">{stats.total}</div>
                    <div className="stat-label">Total de Confirmações</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-number">{stats.attending}</div>
                    <div className="stat-label">Vão Comparecer</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-number">{stats.adults}</div>
                    <div className="stat-label">Adultos</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-number">{stats.children}</div>
                    <div className="stat-label">Crianças</div>
                  </div>
                </div>

                <div className="confirmations-table">
                  <h2>Confirmações de Presença</h2>
                  {loading ? (
                    <div className="loading-message">Carregando confirmações...</div>
                  ) : confirmations.length === 0 ? (
                    <div className="no-data-message">Nenhuma confirmação ainda.</div>
                  ) : (
                    <div className="table-container">
                      <table>
                        <thead>
                          <tr>
                            <th>Nome Completo</th>
                            <th>WhatsApp</th>
                            <th>E-mail</th>
                            <th>Adultos</th>
                            <th>Crianças</th>
                            <th>Vai Comparecer</th>
                            <th>Data</th>
                            <th>Ações</th>
                          </tr>
                        </thead>
                        <tbody>
                          {confirmations.map((c) => (
                            <tr key={c.id}>
                              <td>{c.nome_completo}</td>
                              <td>{c.whatsapp}</td>
                              <td>{c.email}</td>
                              <td>{c.quantidade_adultos}</td>
                              <td>{c.quantidade_criancas}</td>
                              <td>
                                <span className={`status-badge ${c.vai_comparecer ? "status-sim" : "status-nao"}`}>
                                  {c.vai_comparecer ? "Sim" : "Não"}
                                </span>
                              </td>
                              <td>{new Date(c.created_at).toLocaleDateString("pt-BR")}</td>
                              <td>
                                <div className="action-buttons">
                                  <button
                                    className="whatsapp-btn"
                                    onClick={() => openWhatsApp(c.whatsapp, c.nome_completo)}
                                    title="Abrir WhatsApp"
                                  >
                                    <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                    </svg>
                                  </button>
                                  <button
                                    className="delete-btn"
                                    onClick={() => handleDeleteConfirmation(c.id, c.nome_completo)}
                                    title="Excluir"
                                  >
                                    <svg
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      width="18"
                                      height="18"
                                    >
                                      <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6" />
                                    </svg>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="admin-tab-content active">
              <div className="admin-content">
                <div className="settings-container">
                  <h2>Configurações do Site</h2>
                  {settingsSaved && <div className="success-banner">✓ Configurações salvas com sucesso!</div>}
                  <form className="settings-form" onSubmit={handleSettingsSubmit}>
                    <div className="form-group">
                      <label htmlFor="bride_name">Nome da Noiva</label>
                      <input
                        type="text"
                        id="bride_name"
                        value={settings.bride_name}
                        onChange={(e) => setSettings({ ...settings, bride_name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="groom_name">Nome do Noivo</label>
                      <input
                        type="text"
                        id="groom_name"
                        value={settings.groom_name}
                        onChange={(e) => setSettings({ ...settings, groom_name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="wedding_date">Data do Casamento</label>
                      <input
                        type="datetime-local"
                        id="wedding_date"
                        value={settings.wedding_date}
                        onChange={(e) => setSettings({ ...settings, wedding_date: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="story_text">Texto da História (Nossa Mensagem)</label>
                      <textarea
                        id="story_text"
                        rows={6}
                        value={settings.story_text}
                        onChange={(e) => setSettings({ ...settings, story_text: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="location_name">Nome do Local</label>
                      <input
                        type="text"
                        id="location_name"
                        value={settings.location_name}
                        onChange={(e) => setSettings({ ...settings, location_name: e.target.value })}
                        placeholder="Ex: Espaço Jardim das Flores"
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="location_address">Endereço Completo</label>
                      <input
                        type="text"
                        id="location_address"
                        value={settings.location_address}
                        onChange={(e) => setSettings({ ...settings, location_address: e.target.value })}
                        placeholder="Ex: Rua das Flores, 123 - Centro, São Paulo - SP"
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="location_maps_url">URL do Google Maps (iframe)</label>
                      <textarea
                        id="location_maps_url"
                        rows={3}
                        value={settings.location_maps_url}
                        onChange={(e) => setSettings({ ...settings, location_maps_url: e.target.value })}
                        placeholder='Cole aqui o código iframe do Google Maps (ex: <iframe src="https://www.google.com/maps/embed?pb=..." ...></iframe>)'
                      />
                      <small className="field-help">
                        Para obter o iframe: acesse Google Maps → busque o local → clique em "Compartilhar" →
                        "Incorporar um mapa" → copie o código HTML
                      </small>
                    </div>

                    <button type="submit" className="submit-btn" disabled={settingsLoading}>
                      {settingsLoading ? "Salvando..." : "Salvar Configurações"}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Hero Section */}
      <section id="home" className="hero-section">
        <div className="hero-overlay"></div>
        <img
          src="/images/img-20260106-wa0012.jpg"
          alt={`${settings.bride_name} e ${settings.groom_name}`}
          className="hero-image"
        />
        <div className="hero-content">
          <div className="hearts-container">
            <span className="heart">♥</span>
            <span className="heart">♥</span>
            <span className="heart">♥</span>
          </div>
          <h1 className="names">
            <span className="name fade-in">{settings.bride_name}</span>
            <span className="ampersand">&</span>
            <span className="name fade-in">{settings.groom_name}</span>
          </h1>
          <div className="scroll-indicator">
            <span>↓</span>
          </div>
        </div>
      </section>

      {/* Mensagem dos Noivos */}
      <section id="mensagem" className="message-section">
        <div className="container">
          <div className="section-header">
            <span className="decorative-line"></span>
            <h2>Nossa História</h2>
            <span className="decorative-line"></span>
          </div>
          <div className="message-content">
            <p className="special-message">{settings.story_text}</p>
            <div className="signature">
              <span>Com amor,</span>
              <span className="signature-names">
                {settings.bride_name} & {settings.groom_name}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Contador Regressivo */}
      <section id="contador" className="countdown-section">
        <div className="container">
          <div className="section-header">
            <span className="decorative-line"></span>
            <h2>Contagem Regressiva</h2>
            <span className="decorative-line"></span>
          </div>
          <div className="wedding-date">
            <p className="date-text">{formatDate(settings.wedding_date)}</p>
          </div>
          <div className="countdown-grid">
            <div className="countdown-item">
              <div className="countdown-number">{countdown.days}</div>
              <div className="countdown-label">Dias</div>
            </div>
            <div className="countdown-item">
              <div className="countdown-number">{countdown.hours}</div>
              <div className="countdown-label">Horas</div>
            </div>
            <div className="countdown-item">
              <div className="countdown-number">{countdown.minutes}</div>
              <div className="countdown-label">Minutos</div>
            </div>
            <div className="countdown-item">
              <div className="countdown-number">{countdown.seconds}</div>
              <div className="countdown-label">Segundos</div>
            </div>
          </div>
        </div>
      </section>

      <section id="localizacao" className="location-section">
        <div className="container">
          <div className="section-header">
            <span className="decorative-line"></span>
            <h2>Localização</h2>
            <span className="decorative-line"></span>
          </div>
          <div className="location-content">
            <div className="location-info">
              <h3 className="location-name">{settings.location_name}</h3>
              {settings.location_address && <p className="location-address">{settings.location_address}</p>}
            </div>
            {settings.location_maps_url ? (
              <div className="map-container" dangerouslySetInnerHTML={{ __html: settings.location_maps_url }} />
            ) : (
              <div className="map-placeholder">
                <p>O mapa será exibido assim que o local for definido</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Formulário RSVP */}
      <section id="rsvp" className="rsvp-section">
        <div className="container">
          <div className="section-header">
            <span className="decorative-line"></span>
            <h2>Confirmação de Presença</h2>
            <span className="decorative-line"></span>
          </div>

          {!formSuccess ? (
            <form className="rsvp-form" onSubmit={handleRSVPSubmit}>
              {alreadyConfirmed && (
                <div className="error-banner">
                  Você já confirmou sua presença anteriormente. Cada pessoa pode confirmar apenas uma vez.
                </div>
              )}

              <div className="form-group">
                <label htmlFor="nome">Nome Completo *</label>
                <input type="text" id="nome" name="nome" required />
                {formErrors.nome && <span className="field-error">{formErrors.nome}</span>}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="whatsapp">WhatsApp *</label>
                  <input
                    type="tel"
                    id="whatsapp"
                    name="whatsapp"
                    placeholder="(00) 00000-0000"
                    required
                    onChange={(e) => (e.target.value = formatWhatsApp(e.target.value))}
                  />
                  {formErrors.whatsapp && <span className="field-error">{formErrors.whatsapp}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="email">E-mail *</label>
                  <input type="email" id="email" name="email" required />
                  {formErrors.email && <span className="field-error">{formErrors.email}</span>}
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="adultos">Quantidade de Adultos (Incluindo você) *</label>
                  <input type="number" id="adultos" name="adultos" min="1" max="10" defaultValue="1" required />
                  {formErrors.adultos && <span className="field-error">{formErrors.adultos}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="criancas">Quantidade de Crianças (Até 7 anos)</label>
                  <input type="number" id="criancas" name="criancas" min="0" max="10" defaultValue="0" />
                  {formErrors.criancas && <span className="field-error">{formErrors.criancas}</span>}
                </div>
              </div>
              <div className="form-group">
                <label>Vai comparecer? *</label>
                <div className="radio-group">
                  <label className="radio-label">
                    <input type="radio" name="comparecer" value="sim" required />
                    <span>Sim, estarei presente!</span>
                  </label>
                  <label className="radio-label">
                    <input type="radio" name="comparecer" value="nao" />
                    <span>Infelizmente não poderei ir</span>
                  </label>
                </div>
              </div>
              <button type="submit" className="submit-btn" disabled={submitting}>
                {submitting ? "Enviando..." : "Confirmar Presença"}
              </button>
            </form>
          ) : (
            <div className="success-message show">
              <div className="success-icon">✓</div>
              <h3>Confirmação Enviada!</h3>
              <p>Obrigado por confirmar sua presença.</p>
            </div>
          )}
        </div>
      </section>

      {/* Mensagem Final */}
      <section className="final-message">
        <div className="container">
          <div className="final-content">
            <h2 className="final-title">Esperamos por você!</h2>
            <p className="final-text">
              Sua presença é o maior presente que poderíamos receber. Mal podemos esperar para celebrar este momento
              especial ao seu lado!
            </p>
            <div className="hearts-decoration">
              <span className="heart-icon">♥</span>
              <span className="heart-icon">♥</span>
              <span className="heart-icon">♥</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>
          &copy; 2026 {settings.bride_name} & {settings.groom_name} - Todos os direitos reservados
        </p>
      </footer>
    </>
  )
}
