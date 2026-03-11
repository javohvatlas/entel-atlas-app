import jsPDF from 'jspdf'
import type { ContenidoPlanificado } from '../types'
import { CATEGORIAS, ESTADOS, MESES } from '../types'

// ── helpers ──────────────────────────────────────────────────────────────────

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

// Render any image (including transparent WEBP) onto a white canvas → PNG data URL
function imageToPng(img: HTMLImageElement, scale = 3): string {
  const c = document.createElement('canvas')
  c.width  = img.naturalWidth  * scale
  c.height = img.naturalHeight * scale
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/png')
}

function wrapText(doc: jsPDF, text: string, maxWidth: number): string[] {
  return doc.splitTextToSize(text || '', maxWidth)
}

// ── colour maps ───────────────────────────────────────────────────────────────

const CAT_COLORS: Record<string, [number, number, number]> = {
  roja:     [204, 51,  0],
  naranja:  [14,  37, 176],
  amarilla: [91,  53, 197],
}

const ESTADO_COLORS: Record<string, { bg: [number,number,number]; text: [number,number,number] }> = {
  borrador:    { bg: [241,241,241], text: [100,100,100] },
  en_revision: { bg: [238,241,255], text: [27, 57, 232] },
  aprobado:    { bg: [255,241,236], text: [204, 51,  0] },
  publicado:   { bg: [27,  57, 232], text: [255,255,255] },
}

// ── page header ───────────────────────────────────────────────────────────────

function drawPageHeader(doc: jsPDF, title: string, mesLabel: string, anio: number) {
  const pageW = doc.internal.pageSize.getWidth()
  doc.setFillColor(11, 24, 112)
  doc.rect(0, 0, pageW, 11, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'bold')
  doc.text(title.toUpperCase(), 10, 7.5)
  doc.text(`${mesLabel.toUpperCase()} ${anio}`, pageW - 10, 7.5, { align: 'right' })
}

// ── pill badge ────────────────────────────────────────────────────────────────

function drawPill(
  doc: jsPDF, text: string, x: number, y: number,
  bg: [number,number,number], fg: [number,number,number],
) {
  doc.setFontSize(5.5)
  const tw = doc.getTextWidth(text)
  const pw = tw + 3
  doc.setFillColor(...bg)
  doc.roundedRect(x, y - 2.8, pw, 3.8, 0.8, 0.8, 'F')
  doc.setTextColor(...fg)
  doc.text(text, x + 1.5, y)
}

// ── multi-pill row ────────────────────────────────────────────────────────────

function drawPills(
  doc: jsPDF, items: string[], x: number, y: number, maxW: number,
  bg: [number,number,number], fg: [number,number,number],
) {
  if (!items || items.length === 0) return
  let cx = x; let cy = y
  doc.setFontSize(5.5)
  for (const item of items) {
    const tw = doc.getTextWidth(item) + 3
    if (cx + tw > x + maxW) { cx = x; cy += 4.5 }
    doc.setFillColor(...bg)
    doc.roundedRect(cx, cy - 2.8, tw, 3.8, 0.8, 0.8, 'F')
    doc.setTextColor(...fg)
    doc.text(item, cx + 1.5, cy)
    cx += tw + 1.5
  }
}

// ── COVER PAGE ────────────────────────────────────────────────────────────────

async function drawCover(doc: jsPDF, mes: number, anio: number) {
  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  const split = pageH * 0.52   // white top / blue bottom split

  // White top area (logo zone)
  doc.setFillColor(255, 255, 255)
  doc.rect(0, 0, pageW, split, 'F')

  // Blue bottom area (text zone)
  doc.setFillColor(11, 24, 112)
  doc.rect(0, split, pageW, pageH - split, 'F')

  // Thin accent stripe between both zones
  doc.setFillColor(27, 57, 232)
  doc.rect(0, split - 1.5, pageW, 3, 'F')

  // Logo centred in the white area
  try {
    const logo = await loadImage('/logo-entel-header.webp')
    const png  = imageToPng(logo)
    const lh = 22; const lw = lh * (logo.naturalWidth / logo.naturalHeight)
    doc.addImage(png, 'PNG', (pageW - lw) / 2, split * 0.38, lw, lh)
  } catch { /* skip if logo unavailable */ }

  // Separator line inside blue area
  doc.setDrawColor(255, 255, 255)
  doc.setLineWidth(0.3)
  doc.line(pageW * 0.2, split + 14, pageW * 0.8, split + 14)

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(24)
  doc.setFont('helvetica', 'bold')
  doc.text('Planificación de Contenidos', pageW / 2, split + 26, { align: 'center' })

  doc.setFontSize(15)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(180, 200, 255)
  doc.text(`${MESES[mes - 1]} ${anio}`, pageW / 2, split + 38, { align: 'center' })

  doc.setFontSize(8.5)
  doc.setTextColor(120, 140, 200)
  const fechaGen = new Date().toLocaleDateString('es-CL', { day: '2-digit', month: 'long', year: 'numeric' })
  doc.text(`Generado el ${fechaGen}`, pageW / 2, pageH - 7, { align: 'center' })
}

// ── TABLE PAGES ───────────────────────────────────────────────────────────────

function drawTable(doc: jsPDF, contenidos: ContenidoPlanificado[], mes: number, anio: number) {
  const pageH = doc.internal.pageSize.getHeight()
  const marginX = 7
  const topY = 15
  const bottomY = pageH - 6

  // A4 landscape = 297mm. Margins 7mm each side → 283mm usable.
  // Column widths must sum to ≤ 283.
  const cols = [
    { label: 'Fecha',         w: 14 },  //  14
    { label: 'Título',        w: 38 },  //  52
    { label: 'Mensaje Clave', w: 40 },  //  92
    { label: 'Categoría',     w: 16 },  // 108
    { label: 'Estado',        w: 19 },  // 127
    { label: 'Medios',        w: 30 },  // 157
    { label: 'Alianzas',      w: 26 },  // 183
    { label: 'Materiales',    w: 20 },  // 203
    { label: 'Prensa',        w: 20 },  // 223
    { label: 'Responsable',   w: 22 },  // 245
    { label: 'Personas',      w: 28 },  // 273 ✓
  ]
  const totalW = cols.reduce((s, c) => s + c.w, 0)

  const drawHeader = () => {
    drawPageHeader(doc, 'Planificación de Contenidos', MESES[mes - 1], anio)
    let hx = marginX
    doc.setFillColor(237, 240, 255)
    doc.rect(marginX, topY, totalW, 6, 'F')
    doc.setFontSize(6.5)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(60, 60, 120)
    for (const col of cols) {
      doc.text(col.label, hx + 1.5, topY + 4.2)
      hx += col.w
    }
    return topY + 6
  }

  doc.addPage()
  let curY = drawHeader()

  for (let idx = 0; idx < contenidos.length; idx++) {
    const item = contenidos[idx]

    doc.setFontSize(7.5)
    doc.setFont('helvetica', 'normal')
    const titulo = wrapText(doc, item.titulo, cols[1].w - 3)
    doc.setFontSize(6.5)
    const desc   = item.descripcion ? wrapText(doc, item.descripcion, cols[1].w - 3).slice(0, 3) : []
    doc.setFontSize(7)
    const msg    = wrapText(doc, item.mensaje_clave || '', cols[2].w - 3)
    const resp   = wrapText(doc, item.responsable || '', cols[9].w - 3)
    const lineH  = 4.5
    const lineHSmall = 4

    // Total text lines for title column (title + description)
    const tituloColH = titulo.length * lineH + desc.length * lineHSmall

    // Estimate pill rows for each pill column
    const pillCols = [
      { items: item.medios_propios || [], w: cols[5].w },
      { items: item.alianzas       || [], w: cols[6].w },
      { items: item.materiales     || [], w: cols[7].w },
      { items: item.prensa         || [], w: cols[8].w },
      { items: item.personas       || [], w: cols[10].w },
    ]
    doc.setFontSize(5.5)
    const maxPillRows = Math.max(...pillCols.map(({ items, w }) => {
      if (!items.length) return 1
      let cx = 0; let rows = 1
      for (const it of items) {
        const tw = doc.getTextWidth(it) + 4
        if (cx + tw > w - 2) { rows++; cx = 0 }
        cx += tw + 1.5
      }
      return rows
    }))

    const rowH = Math.max(
      tituloColH,
      msg.length  * lineH,
      resp.length * lineH,
      maxPillRows * 4.5,
      8,
    ) + 4

    if (curY + rowH > bottomY) {
      doc.addPage()
      curY = drawHeader()
    }

    // Row background
    if (idx % 2 === 0) {
      doc.setFillColor(250, 251, 255)
      doc.rect(marginX, curY, totalW, rowH, 'F')
    }
    doc.setDrawColor(220, 224, 240)
    doc.setLineWidth(0.2)
    doc.line(marginX, curY + rowH, marginX + totalW, curY + rowH)

    let cx = marginX
    const textY = curY + lineH + 1

    // Fecha
    const fechaStr = new Date(item.fecha + 'T12:00:00').toLocaleDateString('es-CL', { day: '2-digit', month: 'short' })
    doc.setFontSize(7); doc.setFont('helvetica', 'normal'); doc.setTextColor(80, 80, 80)
    doc.text(fechaStr, cx + 1.5, textY)
    cx += cols[0].w

    // Título + descripción
    doc.setFontSize(7.5); doc.setFont('helvetica', 'bold'); doc.setTextColor(20, 20, 20)
    titulo.forEach((line, i) => doc.text(line, cx + 1.5, textY + i * lineH))
    if (desc.length > 0) {
      doc.setFontSize(6.5); doc.setFont('helvetica', 'normal'); doc.setTextColor(130, 130, 130)
      desc.forEach((line, i) =>
        doc.text(line, cx + 1.5, textY + titulo.length * lineH + i * lineHSmall),
      )
    }
    cx += cols[1].w

    // Mensaje Clave
    doc.setFontSize(7); doc.setFont('helvetica', 'normal'); doc.setTextColor(60, 60, 60)
    msg.forEach((line, i) => doc.text(line, cx + 1.5, textY + i * lineH))
    cx += cols[2].w

    // Categoría
    const cat = CATEGORIAS.find(c => c.value === item.categoria)
    if (cat) drawPill(doc, cat.label, cx + 1, textY - 0.5, [240, 240, 255], CAT_COLORS[item.categoria] || [100,100,100])
    cx += cols[3].w

    // Estado
    const est = ESTADOS.find(e => e.value === item.estado)
    const ec  = ESTADO_COLORS[item.estado]
    if (est && ec) drawPill(doc, est.label, cx + 1, textY - 0.5, ec.bg, ec.text)
    cx += cols[4].w

    // Pills
    drawPills(doc, item.medios_propios || [], cx + 1, textY - 0.5, cols[5].w - 2, [238,241,255], [27,57,232]); cx += cols[5].w
    drawPills(doc, item.alianzas       || [], cx + 1, textY - 0.5, cols[6].w - 2, [255,241,236], [204,51,0]);  cx += cols[6].w
    drawPills(doc, item.materiales     || [], cx + 1, textY - 0.5, cols[7].w - 2, [238,241,255], [27,57,232]); cx += cols[7].w
    drawPills(doc, item.prensa         || [], cx + 1, textY - 0.5, cols[8].w - 2, [255,241,236], [204,51,0]);  cx += cols[8].w

    // Responsable
    doc.setFontSize(7); doc.setFont('helvetica', 'normal'); doc.setTextColor(80, 80, 80)
    resp.forEach((line, i) => doc.text(line, cx + 1.5, textY + i * lineH))
    cx += cols[9].w

    // Personas
    drawPills(doc, item.personas || [], cx + 1, textY - 0.5, cols[10].w - 2, [238,235,255], [91,53,197])

    curY += rowH
  }
}

// ── CALENDAR PAGE ─────────────────────────────────────────────────────────────

function drawCalendar(doc: jsPDF, contenidos: ContenidoPlanificado[], mes: number, anio: number) {
  doc.addPage()
  drawPageHeader(doc, 'Calendario', MESES[mes - 1], anio)

  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  const marginX = 7
  const startY = 18
  const gridW   = pageW - marginX * 2
  const cellW   = gridW / 7
  const dias    = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM']

  // Day headers
  for (let i = 0; i < 7; i++) {
    doc.setFillColor(237, 240, 255)
    doc.rect(marginX + i * cellW, startY, cellW, 6, 'F')
    doc.setFontSize(7); doc.setFont('helvetica', 'bold'); doc.setTextColor(60, 60, 120)
    doc.text(dias[i], marginX + i * cellW + cellW / 2, startY + 4.2, { align: 'center' })
  }

  const primerDiaSemana = (new Date(anio, mes - 1, 1).getDay() + 6) % 7
  const diasEnMes       = new Date(anio, mes, 0).getDate()
  const totalCells      = Math.ceil((diasEnMes + primerDiaSemana) / 7) * 7
  const rows            = totalCells / 7
  const cellH           = (pageH - startY - 6 - 4) / rows
  const today           = new Date()

  for (let cell = 0; cell < totalCells; cell++) {
    const col  = cell % 7
    const row  = Math.floor(cell / 7)
    const cellX = marginX + col * cellW
    const cellY = startY + 6 + row * cellH
    const dayNum = cell - primerDiaSemana + 1
    const isCurrentMonth = dayNum >= 1 && dayNum <= diasEnMes
    const isToday = isCurrentMonth &&
      dayNum === today.getDate() && mes - 1 === today.getMonth() && anio === today.getFullYear()

    doc.setDrawColor(210, 215, 235); doc.setLineWidth(0.15)
    doc.rect(cellX, cellY, cellW, cellH)

    if (!isCurrentMonth) { doc.setFillColor(247, 248, 252); doc.rect(cellX, cellY, cellW, cellH, 'F') }
    else if (isToday)    { doc.setFillColor(238, 241, 255); doc.rect(cellX, cellY, cellW, cellH, 'F') }

    if (isCurrentMonth) {
      if (isToday) {
        doc.setFillColor(27, 57, 232)
        doc.circle(cellX + 4.5, cellY + 4, 3, 'F')
        doc.setTextColor(255, 255, 255)
      } else {
        doc.setTextColor(40, 40, 40)
      }
      doc.setFontSize(7); doc.setFont('helvetica', isToday ? 'bold' : 'normal')
      doc.text(String(dayNum), cellX + 4.5, cellY + 5, { align: 'center' })

      const dayItems = contenidos.filter(c => {
        const d = new Date(c.fecha + 'T12:00:00')
        return d.getDate() === dayNum && d.getMonth() === mes - 1 && d.getFullYear() === anio
      })

      let evY = cellY + 9
      for (const ev of dayItems.slice(0, 3)) {
        if (evY + 4 > cellY + cellH - 1) break
        doc.setFillColor(...(CAT_COLORS[ev.categoria] || [100,100,100]))
        doc.roundedRect(cellX + 1, evY - 3, cellW - 2, 4, 0.8, 0.8, 'F')
        doc.setTextColor(255, 255, 255); doc.setFontSize(5.5); doc.setFont('helvetica', 'normal')
        doc.text(doc.splitTextToSize(ev.titulo, cellW - 4)[0], cellX + 2, evY)
        evY += 5
      }
      if (dayItems.length > 3) {
        doc.setFontSize(5); doc.setTextColor(100, 100, 150)
        doc.text(`+${dayItems.length - 3} más`, cellX + 2, cellY + cellH - 1.5)
      }
    }
  }
}

// ── MAIN EXPORT ───────────────────────────────────────────────────────────────

export async function exportPDF(contenidos: ContenidoPlanificado[], mes: number, anio: number) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })

  await drawCover(doc, mes, anio)
  drawTable(doc, contenidos, mes, anio)
  drawCalendar(doc, contenidos, mes, anio)

  doc.save(`Planificacion-Entel-${MESES[mes - 1]}-${anio}.pdf`)
}

// ── BRIEF EXPORT (single item) ────────────────────────────────────────────────

export async function exportBriefPDF(item: ContenidoPlanificado) {
  const doc  = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pw   = doc.internal.pageSize.getWidth()   // 210
  const ph   = doc.internal.pageSize.getHeight()  // 297
  const mx   = 14   // margin x
  const cw   = pw - mx * 2  // content width = 182
  const bottomMargin = 20   // reserve space at bottom

  // ── helper: check if we need a new page ─────────────────────────────────
  function ensureSpace(needed: number) {
    if (y + needed > ph - bottomMargin) {
      doc.addPage()
      y = 16
    }
  }

  // ── header bar (white bg so logo shows correctly) ─────────────────────────
  doc.setFillColor(255, 255, 255)
  doc.rect(0, 0, pw, 22, 'F')
  // thin blue accent line under header
  doc.setFillColor(11, 24, 112)
  doc.rect(0, 20, pw, 1.5, 'F')

  // logo in header
  try {
    const logo = await loadImage('/logo-entel-header.webp')
    const png  = imageToPng(logo, 3)
    const lh   = 10; const lw = lh * (logo.naturalWidth / logo.naturalHeight)
    doc.addImage(png, 'PNG', mx, 5, lw, lh)
  } catch { /* skip */ }

  doc.setFontSize(7.5)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(11, 24, 112)
  doc.text('BRIEF DE CONTENIDO', pw - mx, 13, { align: 'right' })

  // ── title block ───────────────────────────────────────────────────────────
  let y = 30

  // categoria + estado pills
  const cat   = CATEGORIAS.find(c => c.value === item.categoria)
  const est   = ESTADO_COLORS[item.estado]
  const estDef = ESTADOS.find(e => e.value === item.estado)
  doc.setFontSize(7)
  let px = mx
  if (cat) {
    drawPill(doc, cat.label, px, y, [240, 240, 255], CAT_COLORS[item.categoria] || [100,100,100])
    px += doc.getTextWidth(cat.label) + 3 + 6
  }
  if (estDef && est) {
    drawPill(doc, estDef.label, px, y, est.bg, est.text)
  }
  y += 7

  doc.setFontSize(17)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(15, 25, 100)
  const tituloLines = doc.splitTextToSize(item.titulo, cw)
  doc.text(tituloLines, mx, y)
  y += tituloLines.length * 8 + 2

  // fecha + responsable
  const fechaStr = new Date(item.fecha + 'T12:00:00').toLocaleDateString('es-CL', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(100, 100, 120)
  const meta = item.responsable ? `${fechaStr}  ·  ${item.responsable}` : fechaStr
  doc.text(meta.charAt(0).toUpperCase() + meta.slice(1), mx, y)
  y += 6

  // divider
  doc.setDrawColor(220, 224, 245)
  doc.setLineWidth(0.3)
  doc.line(mx, y, pw - mx, y)
  y += 6

  // ── helper: draw section title ─────────────────────────────────────────────
  const SECTION_H = 10

  function drawSectionTitle(title: string) {
    ensureSpace(SECTION_H + 10) // at least title + some content
    doc.setFontSize(7.5)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(27, 57, 232)
    doc.text(title.toUpperCase(), mx, y + 4)
    y += SECTION_H
  }

  function drawSeparator() {
    doc.setDrawColor(235, 238, 255)
    doc.setLineWidth(0.2)
    doc.line(mx, y, pw - mx, y)
    y += 5
  }

  // ── text block with pagination ─────────────────────────────────────────────
  function textBlock(text: string, color: [number,number,number] = [40,40,40], fontSize = 9): void {
    doc.setFontSize(fontSize)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...color)
    const lineH = fontSize * 0.42
    const lines = doc.splitTextToSize(text, cw) as string[]
    for (const line of lines) {
      ensureSpace(lineH + 1)
      doc.text(line, mx, y)
      y += lineH
    }
  }

  // ── pills block with pagination ────────────────────────────────────────────
  function pillsBlock(
    items: string[],
    bg: [number,number,number], fg: [number,number,number],
  ): void {
    if (!items.length) return
    let cx = mx
    doc.setFontSize(7.5)
    for (const it of items) {
      const tw = doc.getTextWidth(it) + 5
      if (cx + tw > pw - mx) { cx = mx; y += 6 }
      ensureSpace(6)
      doc.setFillColor(...bg)
      doc.roundedRect(cx, y - 3.5, tw, 5, 1, 1, 'F')
      doc.setTextColor(...fg)
      doc.text(it, cx + 2.5, y)
      cx += tw + 2
    }
    y += 6
  }

  // ── detail block (pill + description) with pagination ──────────────────────
  function detailBlock(
    pairs: { key: string; value: string }[],
    pillBg: [number,number,number], pillFg: [number,number,number],
  ): void {
    for (const { key, value } of pairs) {
      ensureSpace(8)
      doc.setFontSize(7.5)
      const kw = doc.getTextWidth(key) + 5
      doc.setFillColor(...pillBg)
      doc.roundedRect(mx, y - 3.5, kw, 5, 1, 1, 'F')
      doc.setTextColor(...pillFg)
      doc.text(key, mx + 2.5, y)

      if (value) {
        doc.setFontSize(8)
        doc.setFont('helvetica', 'normal')
        doc.setTextColor(60, 60, 80)
        const valLines = doc.splitTextToSize(value, cw - kw - 6) as string[]
        for (let i = 0; i < valLines.length; i++) {
          if (i > 0) ensureSpace(4)
          doc.text(valLines[i], mx + kw + 4, y + i * 4)
        }
        y += Math.max(6, valLines.length * 4 + 1)
      } else {
        y += 6
      }
    }
  }

  // ── sections ──────────────────────────────────────────────────────────────

  if (item.descripcion) {
    drawSectionTitle('Descripción')
    textBlock(item.descripcion)
    y += 4; drawSeparator()
  }

  if (item.mensaje_clave) {
    drawSectionTitle('Mensaje Clave')
    const msgLines = doc.splitTextToSize(item.mensaje_clave, cw - 8) as string[]
    const boxH = msgLines.length * 5 + 6
    ensureSpace(boxH + 2)
    doc.setFillColor(238, 241, 255)
    doc.roundedRect(mx, y, cw, boxH, 2, 2, 'F')
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(27, 57, 232)
    msgLines.forEach((l: string, i: number) => doc.text(l, mx + 4, y + 4.5 + i * 5))
    y += boxH + 4; drawSeparator()
  }

  if (item.medios_propios?.length) {
    drawSectionTitle('Medios Propios')
    pillsBlock(item.medios_propios, [238,241,255], [27,57,232])
    y += 4; drawSeparator()
  }

  if (item.alianzas?.length) {
    drawSectionTitle('Alianzas')
    const pairs = item.alianzas.map(a => ({
      key: a, value: item.alianzas_detalle?.[a] || '',
    }))
    detailBlock(pairs, [209,250,229], [6,95,70])
    y += 4; drawSeparator()
  }

  if (item.materiales?.length) {
    drawSectionTitle('Materiales')
    pillsBlock(item.materiales, [245,243,255], [91,53,197])
    y += 4; drawSeparator()
  }

  if (item.prensa?.length) {
    drawSectionTitle('Prensa')
    const pairs = item.prensa.map(p => ({
      key: p, value: item.prensa_detalle?.[p] || '',
    }))
    detailBlock(pairs, [255,241,236], [180,35,0])
    y += 4; drawSeparator()
  }

  if (item.personas?.length) {
    drawSectionTitle('Personas')
    pillsBlock(item.personas, [238,235,255], [91,53,197])
  }

  // ── footer on every page ──────────────────────────────────────────────────
  const totalPages = doc.getNumberOfPages()
  const fechaGen = new Date().toLocaleDateString('es-CL', { day: '2-digit', month: 'long', year: 'numeric' })
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p)
    doc.setFillColor(245, 247, 255)
    doc.rect(0, ph - 10, pw, 10, 'F')
    doc.setFontSize(7)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(150, 160, 200)
    doc.text(`Generado el ${fechaGen}  ·  Entel Content Planner`, pw / 2, ph - 4, { align: 'center' })
  }

  const safeName = item.titulo.replace(/[^a-z0-9]/gi, '_').slice(0, 40)
  doc.save(`Brief-${safeName}.pdf`)
}

