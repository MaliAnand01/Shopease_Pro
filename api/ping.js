/* global process */
import { createClient } from '@supabase/supabase-js'

// Supabase pauses free projects after about a week without activity.
// Vercel calls this once a day (see "crons" in vercel.json) so the database stays awake.
export default async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store')

    const url = process.env.VITE_SUPABASE_URL
    const key = process.env.VITE_SUPABASE_ANON_KEY
    if (!url || !key) {
        return res.status(500).json({ ok: false, error: 'Supabase settings are missing' })
    }

    try {
        const { error } = await createClient(url, key).from('products').select('id').limit(1)
        if (error) throw error
        return res.status(200).json({ ok: true, checkedAt: new Date().toISOString() })
    } catch (err) {
        console.error('Supabase ping failed:', err.message)
        return res.status(503).json({ ok: false, error: 'Database did not answer' })
    }
}
