'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type Business = {
  id: string | number
  name: string
  city: string
  category: string
  whatsapp: string
  hasSite: boolean
}

type GeneratedSite = {
  id: string | number
  name: string
  city: string
  template: string
  whatsapp: string
  promoText: string
  accent: 'blue' | 'emerald' | 'amber' | 'rose'
}

const ACCENT_STYLES = {
  blue: {
    badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    btn: 'bg-blue-600 hover:bg-blue-500 text-white',
    ring: 'border-blue-500/40',
    glow: 'from-blue-600/20 via-slate-900 to-slate-950',
  },
  emerald: {
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    btn: 'bg-emerald-600 hover:bg-emerald-500 text-white',
    ring: 'border-emerald-500/40',
    glow: 'from-emerald-600/20 via-slate-900 to-slate-950',
  },
  amber: {
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    btn: 'bg-amber-500 hover:bg-amber-400 text-slate-950',
    ring: 'border-amber-500/40',
    glow: 'from-amber-500/20 via-slate-900 to-slate-950',
  },
  rose: {
    badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    btn: 'bg-rose-600 hover:bg-rose-500 text-white',
    ring: 'border-rose-500/40',
    glow: 'from-rose-600/20 via-slate-900 to-slate-950',
  },
}

export default function Home() {
  const [tab, setTab] = useState<'buscar' | 'criar' | 'conta'>('buscar')
  const [credits, setCredits] = useState(50)
  const [dbConnected, setDbConnected] = useState(false)

  const [businesses, setBusinesses] = useState<Business[]>([
    {
      id: 1,
      name: 'Barbearia Corte Fino',
      city: 'São José dos Campos',
      category: 'Barbearia / Salão',
      whatsapp: '12999990000',
      hasSite: false,
    },
    {
      id: 2,
      name: 'Clínica Vida & Saúde',
      city: 'São Paulo',
      category: 'Clínica',
      whatsapp: '11988880000',
      hasSite: false,
    },
  ])

  const [sites, setSites] = useState<GeneratedSite[]>([])

  // Form Buscar Empresas
  const [bizName, setBizName] = useState('')
  const [bizCity, setBizCity] = useState('')
  const [bizCat, setBizCat] = useState('Barbearia / Salão')
  const [bizWhatsapp, setBizWhatsapp] = useState('')

  // Form Criar Meu Site + Prévia ao vivo
  const [siteName, setSiteName] = useState('Barbearia Corte Fino')
  const [siteCity, setSiteCity] = useState('São José dos Campos')
  const [template, setTemplate] = useState('Barbearia / Salão')
  const [whatsapp, setWhatsapp] = useState('12999990000')
  const [command, setCommand] = useState(
    'Deixe em verde esmeralda, destaque atendimento rápido e promoção de primeira visita'
  )
  const [accent, setAccent] = useState<'blue' | 'emerald' | 'amber' | 'rose'>('emerald')
  const [viewMode, setViewMode] = useState<'mobile' | 'desktop'>('mobile')
  const [statusMsg, setStatusMsg] = useState<string | null>(null)

  useEffect(() => {
    async function loadFromSupabase() {
      if (!supabase) return
      setDbConnected(true)

      const { data: dbBusinesses } = await supabase
        .from('businesses')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20)

      if (dbBusinesses && dbBusinesses.length > 0) {
        setBusinesses(
          dbBusinesses.map((b: any) => ({
            id: b.id,
            name: b.name || 'Empresa',
            city: b.city || 'Cidade',
            category: b.category || 'Negócio Local',
            whatsapp: b.phone || b.whatsapp || '12999999999',
            hasSite: Boolean(b.website),
          }))
        )
      }
    }

    loadFromSupabase()
  }, [])

  function applySmartCommand(rawCommand: string) {
    setCommand(rawCommand)
    const lower = rawCommand.toLowerCase()
    if (lower.includes('azul')) setAccent('blue')
    else if (lower.includes('verde') || lower.includes('esmeralda')) setAccent('emerald')
    else if (lower.includes('amarelo') || lower.includes('dourado') || lower.includes('laranja')) setAccent('amber')
    else if (lower.includes('vermelho') || lower.includes('rosa')) setAccent('rose')
  }

  async function addBusiness(e: React.FormEvent) {
    e.preventDefault()
    if (!bizName.trim() || !bizCity.trim()) return

    const newItem: Business = {
      id: Date.now(),
      name: bizName.trim(),
      city: bizCity.trim(),
      category: bizCat.trim() || 'Negócio Local',
      whatsapp: bizWhatsapp.trim() || '12999999999',
      hasSite: false,
    }

    setBusinesses([newItem, ...businesses])

    if (supabase) {
      await supabase.from('businesses').insert({
        name: newItem.name,
        city: newItem.city,
        category: newItem.category,
        phone: newItem.whatsapp,
      })
    }

    setBizName('')
    setBizCity('')
    setBizWhatsapp('')
    setStatusMsg(`Empresa "${newItem.name}" salva com sucesso!`)
  }

  async function createSite(e: React.FormEvent) {
    e.preventDefault()
    if (!siteName.trim() || credits < 10) return

    const newSite: GeneratedSite = {
      id: Date.now(),
      name: siteName.trim(),
      city: siteCity.trim() || 'Sua Cidade',
      template,
      whatsapp: whatsapp.trim() || '12999999999',
      promoText: command.trim() || 'Condição especial para novos clientes.',
      accent,
    }

    setCredits((prev) => prev - 10)
    setSites([newSite, ...sites])
    setStatusMsg(`Site "${newSite.name}" publicado na sua conta (-10 créditos)!`)
    setTab('conta')
  }

  const currentTheme = ACCENT_STYLES[accent]

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans pb-24">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-800 px-4 py-3 bg-slate-900/95 backdrop-blur">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-extrabold tracking-wide text-blue-400">SITE FINDER</h1>
            <span
              className={`h-2 w-2 rounded-full ${dbConnected ? 'bg-emerald-400' : 'bg-amber-400'}`}
              title={dbConnected ? 'Supabase Conectado' : 'Modo Local'}
            />
          </div>
          <p className="text-[11px] text-slate-400">Prospecção + Sites de alta conversão</p>
        </div>
        <span className="rounded-full bg-emerald-500/15 border border-emerald-500/40 px-3 py-1 text-xs font-bold text-emerald-300">
          {credits} créditos
        </span>
      </header>

      <nav className="grid grid-cols-3 gap-1.5 bg-slate-900 p-2 border-b border-slate-800">
        <button
          onClick={() => setTab('buscar')}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            tab === 'buscar' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          1. Buscar Empresas
        </button>
        <button
          onClick={() => setTab('criar')}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            tab === 'criar' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          2. Criar Meu Site
        </button>
        <button
          onClick={() => setTab('conta')}
          className={`rounded-lg py-2 text-xs font-bold transition ${
            tab === 'conta' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          3. Minha Conta
        </button>
      </nav>

      <main className="p-4 max-w-2xl mx-auto space-y-6">
        {statusMsg && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200 flex items-center justify-between">
            <span>{statusMsg}</span>
            <button onClick={() => setStatusMsg(null)} className="text-emerald-300 underline ml-2">
              Fechar
            </button>
          </div>
        )}

        {tab === 'buscar' && (
          <section className="space-y-4">
            <div>
              <h2 className="text-base font-bold">Encontrar negócios sem site</h2>
              <p className="text-xs text-slate-400">
                Cadastre leads locais e gere uma proposta de site pronta para fechar venda.
              </p>
            </div>

            <form onSubmit={addBusiness} className="space-y-2.5 rounded-xl bg-slate-900 p-4 border border-slate-800">
              <input
                placeholder="Nome da empresa *"
                value={bizName}
                onChange={(e) => setBizName(e.target.value)}
                className="w-full rounded-lg bg-slate-800 px-3 py-2.5 text-sm outline-none border border-slate-700 focus:border-blue-500"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  placeholder="Cidade *"
                  value={bizCity}
                  onChange={(e) => setBizCity(e.target.value)}
                  className="w-full rounded-lg bg-slate-800 px-3 py-2.5 text-sm outline-none border border-slate-700 focus:border-blue-500"
                />
                <input
                  placeholder="WhatsApp (ex: 12999998888)"
                  value={bizWhatsapp}
                  onChange={(e) => setBizWhatsapp(e.target.value)}
                  className="w-full rounded-lg bg-slate-800 px-3 py-2.5 text-sm outline-none border border-slate-700 focus:border-blue-500"
                />
              </div>
              <select
                value={bizCat}
                onChange={(e) => setBizCat(e.target.value)}
                className="w-full rounded-lg bg-slate-800 px-3 py-2.5 text-sm outline-none border border-slate-700 focus:border-blue-500"
              >
                <option>Barbearia / Salão</option>
                <option>Restaurante</option>
                <option>Clínica</option>
                <option>Oficina</option>
                <option>Loja Virtual</option>
                <option>Imobiliária</option>
              </select>
              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 hover:bg-blue-500 py-2.5 text-sm font-bold transition"
              >
                Salvar Empresa na Lista
              </button>
            </form>

            <div className="space-y-2.5">
              {businesses.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl bg-slate-900 p-3.5 border border-slate-800 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-sm">{b.name}</p>
                      <span className="rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 text-[10px] font-semibold">
                        Sem site
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {b.city} • {b.category}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setSiteName(b.name)
                      setSiteCity(b.city)
                      setTemplate(b.category)
                      setWhatsapp(b.whatsapp)
                      setTab('criar')
                    }}
                    className="shrink-0 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-xs font-bold transition"
                  >
                    Gerar Proposta
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'criar' && (
          <section className="space-y-5">
            <div>
              <h2 className="text-base font-bold">Estúdio de Criação (10 créditos)</h2>
              <p className="text-xs text-slate-400">
                Veja o site ganhando forma em tempo real antes de gastar seus créditos.
              </p>
            </div>

            <form onSubmit={createSite} className="space-y-3 rounded-xl bg-slate-900 p-4 border border-slate-800">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  placeholder="Nome do negócio *"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  className="w-full rounded-lg bg-slate-800 px-3 py-2 text-sm outline-none border border-slate-700"
                />
                <input
                  placeholder="Cidade *"
                  value={siteCity}
                  onChange={(e) => setSiteCity(e.target.value)}
                  className="w-full rounded-lg bg-slate-800 px-3 py-2 text-sm outline-none border border-slate-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Nicho / Modelo</label>
                  <select
                    value={template}
                    onChange={(e) => setTemplate(e.target.value)}
                    className="w-full rounded-lg bg-slate-800 px-3 py-2 text-sm outline-none border border-slate-700"
                  >
                    <option>Barbearia / Salão</option>
                    <option>Restaurante</option>
                    <option>Clínica</option>
                    <option>Oficina</option>
                    <option>Loja Virtual</option>
                    <option>Imobiliária</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">WhatsApp de conversão</label>
                  <input
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="12999990000"
                    className="w-full rounded-lg bg-slate-800 px-3 py-2 text-sm outline-none border border-slate-700"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">
                  Comando inteligente (muda cor e destaque na hora)
                </label>
                <input
                  value={command}
                  onChange={(e) => applySmartCommand(e.target.value)}
                  placeholder="Ex: Deixe em azul e destaque atendimento 24h"
                  className="w-full rounded-lg bg-slate-800 px-3 py-2 text-sm outline-none border border-slate-700"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-400">Cor principal:</span>
                <div className="flex gap-2">
                  {(['emerald', 'blue', 'amber', 'rose'] as const).map((colorKey) => (
                    <button
                      type="button"
                      key={colorKey}
                      onClick={() => setAccent(colorKey)}
                      className={`h-6 w-6 rounded-full border-2 ${
                        colorKey === 'emerald'
                          ? 'bg-emerald-500'
                          : colorKey === 'blue'
                          ? 'bg-blue-500'
                          : colorKey === 'amber'
                          ? 'bg-amber-400'
                          : 'bg-rose-500'
                      } ${accent === colorKey ? 'border-white scale-110' : 'border-transparent opacity-70'}`}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={!siteName.trim() || credits < 10}
                className="w-full rounded-lg bg-blue-600 hover:bg-blue-500 py-2.5 text-sm font-bold disabled:opacity-50 transition"
              >
                Publicar Site Final (-10 créditos)
              </button>
            </form>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Prévia ao vivo do site
                </h3>
                <div className="flex gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setViewMode('mobile')}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                      viewMode === 'mobile' ? 'bg-slate-700 text-white' : 'text-slate-400'
                    }`}
                  >
                    Celular
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('desktop')}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                      viewMode === 'desktop' ? 'bg-slate-700 text-white' : 'text-slate-400'
                    }`}
                  >
                    PC
                  </button>
                </div>
              </div>

              <div
                className={`mx-auto rounded-2xl border ${currentTheme.ring} bg-gradient-to-b ${currentTheme.glow} p-4 shadow-xl transition-all ${
                  viewMode === 'mobile' ? 'max-w-xs' : 'w-full'
                }`}
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                  <span className="font-extrabold text-sm tracking-tight">
                    {siteName || 'Seu Negócio'}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${currentTheme.badge}`}>
                    {template}
                  </span>
                </div>

                <div className="space-y-3">
                  <h4 className="text-lg font-extrabold leading-snug">
                    {siteName || 'Seu Negócio'} em {siteCity || 'Sua Cidade'}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Especialistas em {template.toLowerCase()} com foco em conversão, confiança local e resposta rápida no WhatsApp.
                  </p>

                  <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                    <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1">
                      Destaque aplicado
                    </p>
                    <p className="text-xs text-white/90">{command}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                    <div className="rounded-lg bg-white/5 p-2.5 border border-white/10">
                      <p className="font-bold">★ 4.9 / 5.0</p>
                      <p className="text-slate-400">Avaliação de clientes</p>
                    </div>
                    <div className="rounded-lg bg-white/5 p-2.5 border border-white/10">
                      <p className="font-bold">SEO Local</p>
                      <p className="text-slate-400">Pronto para o Google</p>
                    </div>
                  </div>

                  <a
                    href={`https://wa.me/55${(whatsapp || '12999999999').replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className={`block w-full text-center rounded-xl py-2.5 text-xs font-extrabold transition ${currentTheme.btn}`}
                  >
                    Chamar no WhatsApp Agora
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {tab === 'conta' && (
          <section className="space-y-4">
            <div className="rounded-xl bg-slate-900 p-4 border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">Indique e ganhe +25 créditos</p>
                <p className="text-sm font-bold mt-0.5">
                  Seu código: <span className="text-blue-400">SITEFINDER25</span>
                </p>
              </div>
              <button
                onClick={() => setCredits((prev) => prev + 25)}
                className="rounded-lg bg-blue-600 hover:bg-blue-500 px-3 py-2 text-xs font-bold"
              >
                Simular +25
              </button>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm font-bold">Sites Publicados ({sites.length})</h3>
              {sites.length === 0 ? (
                <p className="text-xs text-slate-400 rounded-xl bg-slate-900 p-4 border border-slate-800">
                  Nenhum site publicado ainda. Vá em <strong>2. Criar Meu Site</strong> e publique o primeiro.
                </p>
              ) : (
                sites.map((s) => (
                  <div key={s.id} className="rounded-xl bg-slate-900 p-4 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-sm">{s.name}</p>
                      <span className="text-[11px] text-emerald-400 font-semibold">Ativo</span>
                    </div>
                    <p className="text-xs text-slate-400">
                      {s.city} • {s.template} • Tema {s.accent}
                    </p>
                    <p className="text-xs text-slate-300 pt-1">{s.promoText}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
