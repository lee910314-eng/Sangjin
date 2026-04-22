import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

export async function POST(req: NextRequest) {
  try {
    const { text, filename }: { text: string; filename: string } = await req.json();

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'ANTHROPIC_API_KEY가 설정되지 않았습니다.' }, { status: 500 });
    }

    const client = new Anthropic({ apiKey });
    const truncated = text.slice(0, 8000);

    const prompt = `다음은 "${filename}" 파일에서 추출한 교육과정 관련 텍스트입니다.
이 내용에서 교육과정 정보를 구조화하여 추출해주세요.

텍스트:
${truncated}

반드시 아래 JSON 형식으로만 응답하세요 (각 필드를 최대한 채워주세요):
{
  "timeline": {
    "course_name": "과정명",
    "domain": "전략|재무|HR|SCM|마케팅 중 하나",
    "start_date": "YYYY-MM-DD",
    "end_date": "YYYY-MM-DD",
    "start_time": "HH:MM",
    "end_time": "HH:MM",
    "venue": "장소",
    "expected_participants": 0,
    "description": "설명",
    "status": "planned",
    "confidence": 0.8
  },
  "overview": {
    "purpose": "교육 목적",
    "target_audience": "교육 대상",
    "other_info": "기타 정보",
    "confidence": 0.7
  },
  "result": {
    "participant_count": 0,
    "confidence": 0.3
  }
}`;

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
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
