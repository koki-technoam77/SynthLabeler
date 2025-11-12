// Dedalus MCP Proxy - Secure serverless endpoint
// Never expose DEDALUS_API_KEY to client code

import type { VercelRequest, VercelResponse } from '@vercel/node';

type Task = 'normalize' | 'qa' | 'recipe';

interface MCPRequest {
    task: Task;
    payload: any;
}

interface MCPResponse {
    ok: boolean;
    ms?: number;
    tool?: string;
    data?: any;
    error?: string;
}

export default async function handler(
    req: VercelRequest,
    res: VercelResponse<MCPResponse>
) {
    // CORS headers for development
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ 
            ok: false, 
            error: 'Method Not Allowed' 
        });
    }

    try {
        const { task, payload } = req.body as MCPRequest;

        if (!task || !payload) {
            return res.status(400).json({ 
                ok: false, 
                error: 'Missing task or payload' 
            });
        }

        const apiKey = process.env.DEDALUS_API_KEY;
        if (!apiKey) {
            return res.status(500).json({ 
                ok: false, 
                error: 'Server configuration error: Missing DEDALUS_API_KEY' 
            });
        }

        // Map task to MCP server slug
        const mcpServers = {
            'normalize': ['vendor/label-normalizer-mcp'],
            'qa': ['vendor/annotation-auditor-mcp'],
            'recipe': ['vendor/augment-recipe-mcp']
        };

        const serverSlug = mcpServers[task];
        if (!serverSlug) {
            return res.status(400).json({ 
                ok: false, 
                error: `Unknown task: ${task}` 
            });
        }

        const started = Date.now();

        // Call Dedalus MCP API
        const response = await fetch('https://api.dedaluslabs.ai/v1/mcp/run', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                input: JSON.stringify(payload),
                model: 'openai/gpt-4o-mini',
                mcp_servers: serverSlug,
                stream: false
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            return res.status(response.status).json({
                ok: false,
                error: `Dedalus API error: ${errorText}`
            });
        }

        const result = await response.json();
        const ms = Date.now() - started;

        // Parse final output if it's a JSON string
        let data: any = result?.final_output || result?.output;
        if (typeof data === 'string') {
            try {
                data = JSON.parse(data);
            } catch {
                // Keep as string if not valid JSON
            }
        }

        return res.status(200).json({
            ok: true,
            ms,
            tool: serverSlug[0],
            data
        });

    } catch (err: any) {
        console.error('MCP Error:', err);
        return res.status(500).json({
            ok: false,
            error: err?.message || 'Unknown server error'
        });
    }
}