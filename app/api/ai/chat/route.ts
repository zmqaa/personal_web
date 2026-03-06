import { NextRequest, NextResponse } from 'next/server';
import { generateAgentResponse, getChatHistory, clearChatHistory, getChatSessions, createChatSession, deleteChatSession } from '@/lib/ai';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const sessionId = searchParams.get('sessionId');
        const listSessions = searchParams.get('list');

        if (listSessions) {
            const sessions = await getChatSessions();
            return NextResponse.json({ sessions });
        }

        const history = await getChatHistory(100, sessionId || undefined);
        return NextResponse.json({ history });
    } catch (error) {
        console.error('Failed to fetch chat data:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const { message, sessionId, action } = await request.json();

        if (action === 'create') {
            const newId = crypto.randomUUID();
            await createChatSession(newId);
            return NextResponse.json({ sessionId: newId });
        }

        if (!message) {
            return NextResponse.json({ error: 'Message is required' }, { status: 400 });
        }

        const response = await generateAgentResponse(message, sessionId);
        return NextResponse.json({ response });
    } catch (error) {
        console.error('Agent chat error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const sessionId = searchParams.get('sessionId');

        if (sessionId) {
            await deleteChatSession(sessionId);
        } else {
            await clearChatHistory();
        }
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
