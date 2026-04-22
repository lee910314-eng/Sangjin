import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

export async function POST(req: NextRequest) {
  try {
    const { comments }: { comments: string[] } = await req.json();

    if (!comments || comments.length === 0) {
      return NextResponse.json({ data: { positive: [], negative: [], suggestion: [] } });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'ANTHROPIC_API_KEY가 설정되지 않았습니다.' }, { status: 500 });
    }

    const client = new Anthropic({ apiKey });
    const truncated = comments.filter(Boolean).join('\n').slice(0, 8000);

    const prompt = `다음은 교육과정 만족도 조사의 수강생 의견입니다.
의견을 분석하여 긍정, 부정, 개선제안 키워드를 각각 최대 10개씩 추출하세요.

의견:
${truncated}

반드시 아래 JSON 형식으로만 응답하세요:
{"positive":["키워드1","키워드2"],"negative":["키워드1"],"suggestion":["키워드1"]}`;

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = (message.content[0] as { type: string; text: string }).text;
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) return NextResponse.json({ error: 'AI 응답 파싱 실패' }, { status: 500 });

    return NextResponse.json({ data: JSON.parse(match[0]) });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
