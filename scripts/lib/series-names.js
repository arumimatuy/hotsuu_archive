// 連載名の表（2026-10-30）＝PDFのファイル名の連載名 → 誌面の正式名＋カテゴリー
//
// ■ 正本は data/series-names.json。取り込み（generate-csv.js）が「貼るだけの行」を作るとき、
//   題とカテゴリーをこの表から引く。
//   ・題＝「正式名・回」。回はファイル名の数字をそのまま（シートの前例どおり＝1桁は全角・2桁以上は半角）
//   ・カテゴリー＝同じ連載の直近の行のカテゴリー（シートが正本）を先に写し、無いときだけこの表の値
//   ・表に無い連載＝題はファイル名のまま（⚠️を出す）。誌面の見出しで正式名を確かめて表に足す
// ■ ファイル名の連載名が揺れる連載は "aliases" に並べる（例：シンプルストレッチ講座2nd／シンプルストレッチ講座）。
//   別名も同じ連載として、直近の行のカテゴリーを引き継ぐ。

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const SERIES_NAMES_FILE = path.join(__dirname, '..', '..', 'data', 'series-names.json')

// 連載名（別名を含む）→ { key, title, category }
export function loadSeriesNames(file = SERIES_NAMES_FILE) {
    const names = new Map()
    if (!fs.existsSync(file)) return names
    const json = JSON.parse(fs.readFileSync(file, 'utf8'))
    for (const [key, v] of Object.entries(json.series || {})) {
        const entry = { key: key.normalize('NFC'), title: v.title, category: v.category || '' }
        for (const k of [key, ...(v.aliases || [])]) names.set(k.normalize('NFC'), entry)
    }
    return names
}

// 同じ連載なら同じ文字列にする（別名を表の連載名にそろえる）。表に無ければそのまま。
export function canonSeries(series, names) {
    return names.get(series)?.key ?? series
}

// parsePdfFilename() の結果から、シートに入れる題を作る
export function formalTitle(info, names) {
    const entry = names.get(info.series) ?? null
    if (!entry || !info.seriesNoText) return { title: info.title, entry }
    return { title: `${entry.title}・${info.seriesNoText}`, entry }
}
