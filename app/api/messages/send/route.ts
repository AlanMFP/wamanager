// app/api/send-message/route.ts
import { NextRequest, NextResponse } from 'next/server'

const EVOLUTION_URL      = process.env.EVOLUTION_API_URL  || 'http://host.docker.internal:5678'
const EVOLUTION_API_KEY  = process.env.EVOLUTION_API_KEY  || ''

export async function POST(req: NextRequest) {
    try {
        const { instance, remoteJid, text } = await req.json()

        if (!instance || !remoteJid || !text) {
            return NextResponse.json({ message: 'Parâmetros inválidos' }, { status: 400 })
        }

        const response = await fetch(`${EVOLUTION_URL}/message/sendText/${instance}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': EVOLUTION_API_KEY,
            },
            body: JSON.stringify({
                number:  remoteJid,
                text:    text,
                delay:   1200,
            }),
        })

        if (!response.ok) {
            const err = await response.text()
            console.error('[send-message] Evolution error:', err)
            return NextResponse.json({ message: 'Erro na Evolution API', detail: err }, { status: 502 })
        }

        const data = await response.json()
        return NextResponse.json(data)

    } catch (err: any) {
        console.error('[send-message] Unexpected error:', err)
        return NextResponse.json({ message: err.message ?? 'Erro interno' }, { status: 500 })
    }
}