import { useState, useMemo } from "react";

// ═══════════════════════════════════════════════════════════════════════════
// BASE DE DADOS OFICIAL — Advantage VIP Lounge · Joinville (JOI)
// Fonte: documento oficial da sala (fotos da recepção)
// ═══════════════════════════════════════════════════════════════════════════

// MOTIVOS DE REJEIÇÃO (para cartões NÃO aceitos)
// "Dragon Pass" — programa diferente, não aceito em JOI
// "VAC" — Visa Airport Companion, não aceito em JOI
// "GRU" — acesso somente à sala Mastercard GRU (outro aeroporto)
// "CIA" — lounge exclusivo de companhia aérea, não aceito
// "Sala própria" — sala exclusiva do banco (Safra, Bradesco, etc.)
// "LK pago" — LoungeKey só mediante pagamento, não gratuito

const ACEITOS = [
  // ── MASTERCARD BLACK · LoungeKey ────────────────────────────────────────
  { prog:"MC Black", banco:"Banrisul", cartao:"Banrisul Black", titular:"4/ano", acomp:"Inclusos nos 4", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"BBVA", cartao:"BBVA Argentina Black", titular:"2/ano", acomp:"Inclusos nos 2", cobranca:"Demais US$35", obs:"Cartão argentino" },
  { prog:"MC Black", banco:"Bradesco", cartao:"Bradesco Black (Classic/Prime)", titular:"2/ano", acomp:"Inclusos nos 2", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"BRB", cartao:"BRBCard Black", titular:"3/ano", acomp:"Inclusos nos 3", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"BRB", cartao:"BRBCard Black Nação Fla", titular:"3/ano", acomp:"Inclusos nos 3", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"BRB", cartao:"BRBCard Stock Car", titular:"3/ano", acomp:"Inclusos nos 3", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"BRB", cartao:"BRB Card", titular:"3/ano", acomp:"Inclusos nos 3", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"BRB", cartao:"BRB Dux", titular:"Ilimitado", acomp:"3 convidados por visita", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"BRB", cartao:"BRB Dux – Casacor", titular:"4/ano", acomp:"Inclusos nos 4", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"BRB", cartao:"BRB Dux – Eurobike", titular:"Ilimitado", acomp:"3 convidados por visita", cobranca:"Demais US$35", obs:"⚠️ Somente pelo app do próprio banco" },
  { prog:"MC Black", banco:"BTG Pactual", cartao:"BTG Pactual Ultrablue", titular:"Ilimitado", acomp:"12 convidados/ano", cobranca:"Demais US$35", obs:"⚠️ Pode cobrar e estornar em até 7 dias — avisar o titular" },
  { prog:"MC Black", banco:"BTG Pactual", cartao:"BTG Pactual", titular:"4/ano", acomp:"Inclusos nos 4", cobranca:"Demais US$35", obs:"⚠️ Pode cobrar e estornar em até 7 dias — avisar o titular" },
  { prog:"MC Black", banco:"BV", cartao:"BV Único Mastercard Black", titular:"2/ano", acomp:"Inclusos nos 2", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"C6 Bank", cartao:"C6 Graphene", titular:"Ilimitado", acomp:"Ilimitado", cobranca:"Gratuito", obs:"" },
  { prog:"MC Black", banco:"Caixa", cartao:"Caixa Black", titular:"2/ano", acomp:"Adicionais inclusos", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"Caixa", cartao:"Caixa (LoungeKey)", titular:"2/ano", acomp:"Inclusos nos 2", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"Credicoamo", cartao:"Credicoamo", titular:"Ilimitado", acomp:"3 convidados", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"Cresol", cartao:"Cresol Black", titular:"4/ano", acomp:"Sem info", cobranca:"Demais US$35", obs:"Sem informação sobre política de convidados" },
  { prog:"MC Black", banco:"Itaú", cartao:"Itaú The One Personnalité", titular:"Ilimitado", acomp:"12 convidados/ano", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"Itaú", cartao:"Itaú The One Private", titular:"Ilimitado", acomp:"20 convidados/ano", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"Itaú", cartao:"Itaú Personnalité Mastercard Black", titular:"2/ano", acomp:"Inclusos nos 2", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"Luxury Card", cartao:"Luxury Card", titular:"Ilimitado", acomp:"Ilimitado", cobranca:"Gratuito", obs:"Via Priority Pass" },
  { prog:"MC Black", banco:"Porto Seguro", cartao:"Porto Seguro", titular:"10/ano", acomp:"Inclusos nos 10", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"Santander", cartao:"Santander Unique MC Black", titular:"2/ano", acomp:"Inclusos nos 2", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"Santander", cartao:"Santander Unlimited MC Black", titular:"Ilimitado", acomp:"8 convidados/ano", cobranca:"Demais US$35", obs:"⚠️ SOMENTE CARTÃO FÍSICO — app não funciona" },
  { prog:"MC Black", banco:"Scotiabank", cartao:"Scotiabank Black", titular:"6/ano", acomp:"Convidado gera cobrança US$35", cobranca:"Demais US$35", obs:"Convidado é cobrado separado" },
  { prog:"MC Black", banco:"Sicoob", cartao:"Sicoobcard Merit", titular:"Ilimitado", acomp:"Ilimitado", cobranca:"Gratuito", obs:"" },
  { prog:"MC Black", banco:"Sicredi", cartao:"Sicredi Black", titular:"12/ano", acomp:"Inclusos nos 12", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"Sisprime", cartao:"Sisprime", titular:"12/ano", acomp:"Inclusos nos 12", cobranca:"Demais US$35", obs:"" },
  { prog:"MC Black", banco:"Uniprime", cartao:"Uniprime", titular:"6/mês", acomp:"Convidado gera cobrança US$35", cobranca:"Demais US$35", obs:"Titular tem 6 acessos POR MÊS" },

  // ── PRIORITY PASS ────────────────────────────────────────────────────────
  { prog:"Priority Pass", banco:"Éminent", cartao:"Éminent Argentina", titular:"4/ano", acomp:"Inclusos nos 4", cobranca:"Demais US$35", obs:"Cartão argentino" },
  { prog:"Priority Pass", banco:"Genial", cartao:"Genial", titular:"8/ano", acomp:"Inclusos nos 8", cobranca:"Demais US$35", obs:"" },
  { prog:"Priority Pass", banco:"Inter", cartao:"Inter Duo Gourmet", titular:"6/ano", acomp:"Inclusos (até onde sabemos)", cobranca:"Demais US$35", obs:"⚠️ Somente pelo app do próprio banco" },
  { prog:"Priority Pass", banco:"Inter", cartao:"Inter Black", titular:"Ilimitado", acomp:"Convidado gera cobrança US$35", cobranca:"Demais US$35", obs:"⚠️ Somente pelo app do próprio banco" },
  { prog:"Priority Pass", banco:"Itaú", cartao:"Itaú Paraguay", titular:"Ilimitado", acomp:"Convidado gera cobrança US$35", cobranca:"Demais US$35", obs:"Também pode emitir cartão PP físico" },
  { prog:"Priority Pass", banco:"Itaú", cartao:"Itaú Paraguay Personal Bank", titular:"Ilimitado", acomp:"1 convidado incluso", cobranca:"Demais US$35", obs:"Também pode emitir cartão PP físico" },
  { prog:"Priority Pass", banco:"Karta", cartao:"Karta", titular:"10/ano", acomp:"Convidado gera cobrança US$35", cobranca:"Demais US$35", obs:"⚠️ Somente pelo app do Priority Pass" },
  { prog:"Priority Pass", banco:"Porto Seguro", cartao:"Porto Seguro (PP)", titular:"10/ano", acomp:"2 acessos convidados inclusos", cobranca:"Demais US$35", obs:"⚠️ Somente pelo app do Priority Pass" },
  { prog:"Priority Pass", banco:"Santander", cartao:"Santander World Elite", titular:"50/ano", acomp:"Convidado gera cobrança US$35", cobranca:"Demais US$35", obs:"50 acessos/ano — bastante generoso" },
  { prog:"Priority Pass", banco:"Santander", cartao:"Santander AAdvantage", titular:"4/ano", acomp:"Inclusos nos 4", cobranca:"Demais US$35", obs:"" },
  { prog:"Priority Pass", banco:"Sicoob", cartao:"Sicoobcard (PP)", titular:"4/ano", acomp:"Inclusos nos 4", cobranca:"Demais US$35", obs:"" },
  { prog:"Priority Pass", banco:"Sicredi", cartao:"Sicredi (PP)", titular:"Ilimitado", acomp:"Ilimitado", cobranca:"Gratuito", obs:"" },
  { prog:"Priority Pass", banco:"Unicred", cartao:"Unicred", titular:"12/ano", acomp:"1 acesso convidado", cobranca:"Demais US$35", obs:"Convidado tem apenas 1 acesso gratuito — demais pagos" },
  { prog:"Priority Pass", banco:"Unicred", cartao:"Unicred Ímpar", titular:"Ilimitado", acomp:"1 convidado por visita do titular", cobranca:"Demais US$35", obs:"A cada visita do titular, ele tem direito a 1 convidado" },
  { prog:"Priority Pass", banco:"Caixa", cartao:"Caixa Investimento", titular:"Ilimitado", acomp:"10 convidados", cobranca:"Demais US$35", obs:"" },

  // ── ELO NANQUIM · Priority Pass ──────────────────────────────────────────
  { prog:"Elo Nanquim", banco:"Banco do Brasil", cartao:"BB Ourocard Elo Nanquim", titular:"2/ano", acomp:"Inclusos nos 2", cobranca:"Demais US$35", obs:"" },
  { prog:"Elo Nanquim", banco:"Banese", cartao:"Banese Elo Nanquim", titular:"2/ano", acomp:"Inclusos nos 2", cobranca:"Demais US$35", obs:"" },
  { prog:"Elo Nanquim", banco:"Bradesco", cartao:"Bradesco Elo Nanquim", titular:"2/ano", acomp:"Inclusos nos 2", cobranca:"Demais US$35", obs:"" },
  { prog:"Elo Nanquim", banco:"Caixa", cartao:"Caixa Elo Nanquim", titular:"2/ano", acomp:"Inclusos nos 2", cobranca:"Demais US$35", obs:"" },
  { prog:"Elo Nanquim", banco:"Leroy Merlin", cartao:"Leroy Merlin Celebre", titular:"2/ano", acomp:"Sem info", cobranca:"Demais US$35", obs:"Sem informação sobre convidados" },

  // ── DINERS CLUB · Priority Pass ──────────────────────────────────────────
  { prog:"Diners Club", banco:"Banco do Brasil", cartao:"BB Ourocard Diners Club", titular:"4/ano", acomp:"Inclusos nos 4", cobranca:"Demais US$35", obs:"" },
  { prog:"Diners Club", banco:"Bradesco", cartao:"Bradesco Diners Club", titular:"4/ano", acomp:"Inclusos nos 4", cobranca:"Demais US$35", obs:"" },
  { prog:"Diners Club", banco:"Caixa", cartao:"Caixa Diners Club", titular:"4/ano", acomp:"Inclusos nos 4", cobranca:"Demais US$35", obs:"" },
];

const NAO_ACEITOS = [
  { banco:"Banpará", cartao:"Banpará MC Black Exclusive", motivo:"GRU", detalhe:"Mastercard GRU apenas" },
  { banco:"Banpará", cartao:"Banpará MC Black", motivo:"GRU", detalhe:"Mastercard GRU apenas" },
  { banco:"Banco do Brasil", cartao:"BB GOL Smiles Visa Infinite", motivo:"Dragon Pass + CIA", detalhe:"Dragon Pass 4/ano + Lounge GOL (CIA)" },
  { banco:"Banco do Brasil", cartao:"BB GOL Smiles Visa Platinum", motivo:"CIA", detalhe:"Lounge GOL Smiles (CIA) apenas" },
  { banco:"Banco do Brasil", cartao:"BB Mastercard Black", motivo:"GRU", detalhe:"Mastercard GRU apenas" },
  { banco:"BRB", cartao:"BRB Visa Platinum", motivo:"Sala própria", detalhe:"BRB VIP Club GYN e coworking SDU apenas" },
  { banco:"BRB", cartao:"BRB MC Platinum", motivo:"Sala própria", detalhe:"BRB VIP Club GYN e coworking SDU apenas" },
  { banco:"Bradesco", cartao:"Bradesco GOL Smiles Visa Infinite", motivo:"Dragon Pass + CIA", detalhe:"Dragon Pass 2/ano + Lounge GOL (CIA)" },
  { banco:"Bradesco", cartao:"Bradesco Principal Visa Infinite", motivo:"Dragon Pass + Sala própria", detalhe:"Dragon Pass 4/ano + Salas Bradesco" },
  { banco:"Bradesco", cartao:"Bradesco Visa Infinite", motivo:"VAC", detalhe:"Visa Airport Companion 4/ano — VAC não aceito em JOI" },
  { banco:"Bradesco", cartao:"Bradesco AmEx The Platinum Card", motivo:"Sala própria", detalhe:"Salas Bradesco, AmEx e Delta (CIA)" },
  { banco:"Bradesco", cartao:"Bradesco GOL Smiles Visa Platinum", motivo:"CIA", detalhe:"Lounge GOL Smiles (CIA) apenas" },
  { banco:"BTG Pactual", cartao:"BTG TAP Mastercard Black", motivo:"CIA", detalhe:"LoungeKey tem, mas cartão de CIA — não aceito" },
  { banco:"C6 Bank", cartao:"C6 Carbon Mastercard Black", motivo:"Dragon Pass + GRU", detalhe:"Dragon Pass 4/Ilimitado + Mastercard GRU" },
  { banco:"Credicard", cartao:"Credicard Mastercard Black", motivo:"LK pago", detalhe:"LoungeKey mediante pagamento de taxa — não gratuito" },
  { banco:"Itaú", cartao:"Itaú Azul Visa Infinite", motivo:"Dragon Pass + CIA", detalhe:"Dragon Pass 2/ano + Azul VCP + Advantage CGH (CIA)" },
  { banco:"Itaú", cartao:"Itaú Azul Visa Platinum", motivo:"CIA", detalhe:"Azul VCP Internacional + Advantage CGH (CIA)" },
  { banco:"Itaú", cartao:"Itaú Azul Mastercard Platinum", motivo:"CIA", detalhe:"Azul VCP Internacional + Advantage CGH (CIA)" },
  { banco:"Itaú", cartao:"Itaú Latam Pass Visa Infinite", motivo:"Dragon Pass + CIA", detalhe:"Dragon Pass 2/ano + Salas Latam (CIA)" },
  { banco:"Itaú", cartao:"Itaú Latam Pass MC Black", motivo:"GRU + CIA", detalhe:"Mastercard GRU + Salas Latam (CIA)" },
  { banco:"Itaú", cartao:"Itaú Personnalité Visa Infinite", motivo:"Dragon Pass", detalhe:"Dragon Pass 2/ano apenas" },
  { banco:"Itaú", cartao:"Itaú Pão de Açúcar MC Black", motivo:"GRU", detalhe:"Mastercard GRU apenas" },
  { banco:"Itaú", cartao:"Itaú Private Visa Infinite", motivo:"VAC", detalhe:"Visa Airport Companion 10/ano — VAC não aceito em JOI" },
  { banco:"Itaú", cartao:"Itaú Uniclass MC Black", motivo:"GRU", detalhe:"Mastercard GRU apenas" },
  { banco:"Nomad", cartao:"Nomad Explorer Visa Infinite", motivo:"Dragon Pass", detalhe:"Dragon Pass 4/ano + Lounge Nomad" },
  { banco:"Nubank", cartao:"Nubank Ultravioleta MC Black", motivo:"LK pago + GRU", detalhe:"LoungeKey pago (US$35) + Mastercard GRU" },
  { banco:"Ourocard (BB)", cartao:"Ourocard Visa Infinite Pontos", motivo:"VAC", detalhe:"Visa Airport Companion 4/ano — VAC não aceito em JOI" },
  { banco:"Safra", cartao:"Safra Visa Infinite", motivo:"Sala própria", detalhe:"Espaço Safra GRU apenas" },
  { banco:"Safra", cartao:"Safra Mastercard Black", motivo:"Sala própria", detalhe:"Espaço Safra GRU apenas" },
  { banco:"Santander", cartao:"Santander Decolar Visa Infinite", motivo:"VAC", detalhe:"Visa Airport Companion 2/ano — VAC não aceito em JOI" },
  { banco:"Santander", cartao:"Santander GOL Smiles Visa Infinite", motivo:"Dragon Pass + CIA", detalhe:"Dragon Pass 1/ano + Lounge GOL (CIA)" },
  { banco:"Santander", cartao:"Santander GOL Smiles Visa Platinum", motivo:"CIA", detalhe:"Lounge GOL Smiles (CIA) apenas" },
  { banco:"Santander", cartao:"Santander Unique Visa Infinite", motivo:"VAC", detalhe:"Visa Airport Companion 2/ano — VAC não aceito em JOI" },
  { banco:"Santander", cartao:"Santander Unlimited Visa Infinite", motivo:"VAC", detalhe:"Visa Airport Companion ilimitado — VAC não aceito em JOI" },
  { banco:"Sicoob", cartao:"Sicoob Mastercard (regular)", motivo:"GRU", detalhe:"Mastercard GRU apenas — somente categoria Black é aceita" },
  { banco:"XP", cartao:"XP Visa Infinite Cashback", motivo:"Dragon Pass", detalhe:"Dragon Pass 4/ano apenas" },
  { banco:"XP", cartao:"XP One Visa Infinite Cashback", motivo:"Dragon Pass", detalhe:"Dragon Pass 2/ano apenas" },
  { banco:"XP", cartao:"XP Visa Infinite Pontos", motivo:"Dragon Pass", detalhe:"Dragon Pass apenas" },
];

// ── Cores por programa ──────────────────────────────────────────────────────
const PROG_STYLE = {
  "MC Black":      { bg:"#0d1a2a", brd:"#2a5c8a", txt:"#6aade0", label:"MC Black · LoungeKey" },
  "Priority Pass": { bg:"#0d2010", brd:"#2a6a30", txt:"#6acc7a", label:"Priority Pass" },
  "Elo Nanquim":   { bg:"#1a1500", brd:"#6a5000", txt:"#ddaa44", label:"Elo Nanquim · PP" },
  "Diners Club":   { bg:"#1a0a10", brd:"#6a2030", txt:"#dd6080", label:"Diners Club · PP" },
};

const MOTIVO_COLOR = {
  "Dragon Pass":              "#cc7700",
  "Dragon Pass + CIA":        "#cc7700",
  "Dragon Pass + GRU":        "#cc7700",
  "Dragon Pass + Sala própria":"#cc7700",
  "CIA":                      "#cc3333",
  "GRU":                      "#885500",
  "VAC":                      "#7733aa",
  "LK pago":                  "#888800",
  "LK pago + GRU":            "#888800",
  "Sala própria":             "#336688",
  "GRU + CIA":                "#cc3333",
};

const PROGS = ["Todos", "MC Black", "Priority Pass", "Elo Nanquim", "Diners Club"];
const BANCOS_ACEITOS = ["Todos", ...Array.from(new Set(ACEITOS.map(c => c.banco))).sort()];
const BANCOS_NAO = ["Todos", ...Array.from(new Set(NAO_ACEITOS.map(c => c.banco))).sort()];

export default function App() {
  const [aba, setAba] = useState("aceitos");
  const [busca, setBusca] = useState("");
  const [filtProg, setFiltProg] = useState("Todos");
  const [filtBanco, setFiltBanco] = useState("Todos");
  const [aberto, setAberto] = useState(null);

  const dadosAceitos = useMemo(() => {
    let r = [...ACEITOS];
    const q = busca.toLowerCase();
    if (q) r = r.filter(c => c.banco.toLowerCase().includes(q) || c.cartao.toLowerCase().includes(q));
    if (filtProg !== "Todos") r = r.filter(c => c.prog === filtProg);
    if (filtBanco !== "Todos") r = r.filter(c => c.banco === filtBanco);
    return r;
  }, [busca, filtProg, filtBanco]);

  const dadosNao = useMemo(() => {
    let r = [...NAO_ACEITOS];
    const q = busca.toLowerCase();
    if (q) r = r.filter(c => c.banco.toLowerCase().includes(q) || c.cartao.toLowerCase().includes(q) || c.motivo.toLowerCase().includes(q));
    if (filtBanco !== "Todos") r = r.filter(c => c.banco === filtBanco);
    return r.sort((a,b) => a.banco.localeCompare(b.banco));
  }, [busca, filtBanco]);

  const totalAceitos = ACEITOS.length;
  const totalNao = NAO_ACEITOS.length;

  return (
    <div style={{ minHeight:"100vh", background:"#080808", fontFamily:"system-ui,sans-serif", color:"#ddd", fontSize:13 }}>

      {/* HEADER */}
      <div style={{ background:"linear-gradient(135deg,#141008,#0a0a0a)", borderBottom:"1px solid #c9a84c33", padding:"14px 18px", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
        <div>
          <div style={{ fontSize:9, letterSpacing:3, color:"#c9a84c", textTransform:"uppercase" }}>Advantage VIP Lounge · Aeroporto Joinville JOI</div>
          <div style={{ fontSize:17, fontWeight:700, color:"#f5e9c8", marginTop:3 }}>🃏 Consulta Oficial de Cartões</div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <Chip label="✅ Aceitos" val={totalAceitos} cor="#4ccc4c" />
          <Chip label="❌ Não aceitos" val={totalNao} cor="#cc4444" />
        </div>
      </div>

      {/* LEGENDA */}
      <div style={{ background:"#0d0d0d", borderBottom:"1px solid #1a1a1a", padding:"8px 18px", display:"flex", gap:16, flexWrap:"wrap", fontSize:11 }}>
        <span style={{ color:"#555", letterSpacing:1, textTransform:"uppercase" }}>Programas aceitos:</span>
        {Object.entries(PROG_STYLE).map(([k,v]) => (
          <span key={k} style={{ background:v.bg, border:`1px solid ${v.brd}`, color:v.txt, padding:"2px 8px", borderRadius:3, fontWeight:600 }}>{v.label}</span>
        ))}
        <span style={{ color:"#555" }}>|</span>
        <span style={{ color:"#777" }}>❌ Dragon Pass · VAC · GRU · CIA · Sala própria = <strong style={{color:"#cc4444"}}>NÃO aceitos</strong></span>
      </div>

      {/* ABAS */}
      <div style={{ display:"flex", background:"#0d0d0d", borderBottom:"1px solid #222", padding:"0 18px" }}>
        {[
          { id:"aceitos", label:`✅ Aceitos (${totalAceitos})` },
          { id:"nao",     label:`❌ Não Aceitos (${totalNao})` },
        ].map(t => (
          <button key={t.id} onClick={() => { setAba(t.id); setAberto(null); setBusca(""); setFiltProg("Todos"); setFiltBanco("Todos"); }} style={{
            background:"none", border:"none",
            borderBottom: aba===t.id ? `2px solid ${t.id==="aceitos"?"#4ccc4c":"#cc4444"}` : "2px solid transparent",
            color: aba===t.id ? (t.id==="aceitos"?"#7ddd7d":"#ee7777") : "#666",
            padding:"12px 18px", cursor:"pointer", fontSize:13, fontWeight:600, fontFamily:"system-ui"
          }}>{t.label}</button>
        ))}
      </div>

      {/* FILTROS */}
      <div style={{ background:"#0d0d0d", borderBottom:"1px solid #1a1a1a", padding:"10px 18px", display:"flex", gap:8, flexWrap:"wrap", alignItems:"center" }}>
        <input value={busca} onChange={e=>setBusca(e.target.value)} placeholder="🔍 Buscar banco ou cartão..."
          style={{ background:"#1a1a1a", border:"1px solid #2a2a2a", color:"#eee", padding:"7px 11px", borderRadius:5, fontSize:13, width:220, outline:"none" }} />
        {aba==="aceitos" && (
          <select value={filtProg} onChange={e=>setFiltProg(e.target.value)}
            style={{ background:"#1a1a1a", border:"1px solid #2a2a2a", color:"#eee", padding:"7px 10px", borderRadius:5, fontSize:13, cursor:"pointer" }}>
            {PROGS.map(p => <option key={p}>{p==="Todos"?"Programa: Todos":p}</option>)}
          </select>
        )}
        <select value={filtBanco} onChange={e=>setFiltBanco(e.target.value)}
          style={{ background:"#1a1a1a", border:"1px solid #2a2a2a", color:"#eee", padding:"7px 10px", borderRadius:5, fontSize:13, cursor:"pointer" }}>
          {(aba==="aceitos"?BANCOS_ACEITOS:BANCOS_NAO).map(b => <option key={b}>{b==="Todos"?"Banco: Todos":b}</option>)}
        </select>
        <span style={{ marginLeft:"auto", color:"#555", fontSize:12 }}>
          {aba==="aceitos" ? dadosAceitos.length : dadosNao.length} cartão{(aba==="aceitos"?dadosAceitos.length:dadosNao.length)!==1?"s":""}
        </span>
      </div>

      {/* TABELA ACEITOS */}
      {aba==="aceitos" && (
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", minWidth:780 }}>
            <thead>
              <tr style={{ background:"#111", borderBottom:"2px solid #c9a84c22" }}>
                {["Programa","Banco","Cartão","Titular","Acompanhante","Cobrança",""].map((h,i) => (
                  <th key={i} style={{ padding:"9px 12px", textAlign:"left", fontSize:9, letterSpacing:2, color:"#c9a84c", textTransform:"uppercase", fontWeight:700, whiteSpace:"nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dadosAceitos.map((c, i) => {
                const ps = PROG_STYLE[c.prog] || {};
                const open = aberto===`a${i}`;
                const isIlim = c.titular==="Ilimitado";
                const isGrat = c.cobranca==="Gratuito";
                const hasObs = c.obs !== "";
                return (
                  <>
                    <tr key={i} onClick={()=>hasObs?setAberto(open?null:`a${i}`):null}
                      style={{ background: open?"#141208":i%2===0?"#0b0b0b":"#0f0f0f", borderBottom:"1px solid #161616", cursor:hasObs?"pointer":"default", transition:"background 0.1s" }}
                      onMouseEnter={e=>{if(!open)e.currentTarget.style.background="#141414"}}
                      onMouseLeave={e=>{if(!open)e.currentTarget.style.background=i%2===0?"#0b0b0b":"#0f0f0f"}}>
                      <td style={{ padding:"9px 12px" }}>
                        <span style={{ background:ps.bg, border:`1px solid ${ps.brd}`, color:ps.txt, padding:"2px 7px", borderRadius:3, fontSize:10, fontWeight:700 }}>{c.prog}</span>
                      </td>
                      <td style={{ padding:"9px 12px", fontWeight:600, color:"#e0d0b0" }}>{c.banco}</td>
                      <td style={{ padding:"9px 12px", color:"#bbb" }}>{c.cartao}</td>
                      <td style={{ padding:"9px 12px" }}>
                        <span style={{ color:isIlim?"#5ddd5d":"#ddd", fontWeight:isIlim?700:400 }}>{c.titular}</span>
                      </td>
                      <td style={{ padding:"9px 12px", color:"#aaa", fontSize:12 }}>{c.acomp}</td>
                      <td style={{ padding:"9px 12px" }}>
                        <span style={{ color:isGrat?"#5ddd5d":"#e07070", fontSize:11, fontWeight:600 }}>{c.cobranca}</span>
                      </td>
                      <td style={{ padding:"9px 12px", color: hasObs?"#e0a030":"#333", fontSize:12 }}>
                        {hasObs ? (open?"▲ obs":"⚠️ obs") : ""}
                      </td>
                    </tr>
                    {open && (
                      <tr key={`obs-${i}`}>
                        <td colSpan={7} style={{ background:"#181208", borderBottom:"1px solid #c9a84c22", padding:"10px 20px 12px 44px", borderLeft:"3px solid #e0a030" }}>
                          <span style={{ color:"#e0c080", fontSize:12, lineHeight:1.6 }}>⚠️ {c.obs}</span>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
              {dadosAceitos.length===0 && <tr><td colSpan={7} style={{padding:32,textAlign:"center",color:"#444"}}>Nenhum resultado.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {/* TABELA NÃO ACEITOS */}
      {aba==="nao" && (
        <div>
          <div style={{ background:"#180808", border:"1px solid #cc333333", borderRadius:6, margin:"12px 18px", padding:"10px 16px", fontSize:12, color:"#ee8888" }}>
            ❌ Os cartões abaixo <strong>NÃO são aceitos</strong> na Advantage JOI. A maioria só dá acesso a outros lounges (GRU, CIA, Dragon Pass, Salas próprias) que não são conveniados com a Advantage.
          </div>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", minWidth:640 }}>
              <thead>
                <tr style={{ background:"#111", borderBottom:"2px solid #cc333322" }}>
                  {["Banco","Cartão","Motivo","Por quê não aceita"].map((h,i) => (
                    <th key={i} style={{ padding:"9px 12px", textAlign:"left", fontSize:9, letterSpacing:2, color:"#cc6666", textTransform:"uppercase", fontWeight:700 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dadosNao.map((c,i) => {
                  const cor = MOTIVO_COLOR[c.motivo] || "#888";
                  return (
                    <tr key={i} style={{ background:i%2===0?"#0b0b0b":"#0f0f0f", borderBottom:"1px solid #161616" }}>
                      <td style={{ padding:"9px 12px", fontWeight:600, color:"#c0a080" }}>{c.banco}</td>
                      <td style={{ padding:"9px 12px", color:"#bbb" }}>{c.cartao}</td>
                      <td style={{ padding:"9px 12px" }}>
                        <span style={{ background:cor+"22", border:`1px solid ${cor}55`, color:cor, padding:"2px 8px", borderRadius:3, fontSize:10, fontWeight:700, whiteSpace:"nowrap" }}>{c.motivo}</span>
                      </td>
                      <td style={{ padding:"9px 12px", color:"#888", fontSize:12 }}>{c.detalhe}</td>
                    </tr>
                  );
                })}
                {dadosNao.length===0 && <tr><td colSpan={4} style={{padding:32,textAlign:"center",color:"#444"}}>Nenhum resultado.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div style={{ textAlign:"center", padding:"14px", color:"#2a2a2a", fontSize:10, letterSpacing:2, borderTop:"1px solid #111", marginTop:10 }}>
        ADVANTAGE VIP LOUNGE · JOI · FONTE: DOCUMENTO OFICIAL DA SALA · USO INTERNO
      </div>
    </div>
  );
}

function Chip({ label, val, cor }) {
  return (
    <div style={{ background:"#1a1a1a", border:`1px solid ${cor}33`, borderRadius:6, padding:"5px 12px", textAlign:"center" }}>
      <div style={{ fontSize:16, fontWeight:700, color:cor }}>{val}</div>
      <div style={{ fontSize:9, color:"#666", letterSpacing:1 }}>{label}</div>
    </div>
  );
}