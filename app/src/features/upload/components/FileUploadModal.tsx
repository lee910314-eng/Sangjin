'use client';

import { useState, useCallback } from 'react';
import { useCreateCourse } from '@/features/timeline/hooks/useCourseMutation';
import { useUpsertOverview } from '@/features/overview/hooks/useOverview';
import type { CourseCreateInput } from '@/features/timeline/types';

interface ExtractResult {
  timeline: Partial<CourseCreateInput> & { confidence: number };
  overview: { purpose: string; target_audience: string; other_info: string; confidence: number };
  result: { participant_count: number; confidence: number };
}

interface Props {
  onClose: () => void;
}

type Step = 'drop' | 'parsing' | 'preview' | 'saving' | 'done';

async function parseFileToText(file: File): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase();

  if (ext === 'txt') return await file.text();

  if (ext === 'docx') {
    const mammoth = await import('mammoth');
    const ab = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: ab });
    return result.value;
  }

  if (ext === 'xlsx' || ext === 'xls') {
    const XLSX = await import('xlsx');
    const ab = await file.arrayBuffer();
    const wb = XLSX.read(ab, { type: 'array' });
    // sheet_to_csv can produce huge output — limit rows per sheet to prevent oversized payloads
    return wb.SheetNames.slice(0, 3).map((n) => {
      const ws = wb.Sheets[n];
      const csv = XLSX.utils.sheet_to_csv(ws);
      return `[${n}]\n${csv.slice(0, 3000)}`;
    }).join('\n\n');
  }

  if (ext === 'pptx') {
    const JSZip = (await import('jszip')).default;
    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const slideFiles = Object.keys(zip.files).filter((f) => f.match(/ppt\/slides\/slide\d+\.xml/));
    const texts = await Promise.all(
      slideFiles.map(async (sf) => {
        const xml = await zip.files[sf].async('string');
        return xml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      })
    );
    return texts.join('\n');
  }

  if (ext === 'pdf') {
    const pdfjsLib = await import('pdfjs-dist');
    // Use unpkg CDN for the worker (avoids missing local worker file)
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
    const ab = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: ab }).promise;
    const pageCount = Math.min(pdf.numPages, 10); // limit to first 10 pages
    const pages = await Promise.all(
      Array.from({ length: pageCount }, (_, i) => pdf.getPage(i + 1).then((p) => p.getTextContent()))
    );
    return pages.map((p) => p.items.map((it) => ('str' in it ? it.str : '')).join(' ')).join('\n');
  }

  throw new Error(`지원하지 않는 파일 형식: .${ext}`);
}

function ConfidenceBadge({ score }: { score: number }) {
  const color = score >= 0.7 ? '#22C55E' : score >= 0.4 ? '#F5A623' : '#EF4444';
  const label = score >= 0.7 ? '높음' : score >= 0.4 ? '보통' : '낮음';
  return (
    <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 7px', borderRadius: 'var(--radius-full)', background: color + '18', color, border: `1px solid ${color}40` }}>
      신뢰도: {label} ({(score * 100).toFixed(0)}%)
    </span>
  );
}

export function FileUploadModal({ onClose }: Props) {
  const [step, setStep] = useState<Step>('drop');
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ExtractResult | null>(null);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const createCourse = useCreateCourse();

  const handleFile = useCallback(async (f: File) => {
    setFile(f);
    setStep('parsing');
    setError('');
    try {
      const text = await parseFileToText(f);
      // Truncate client-side to prevent oversized request body (Vercel 4MB limit)
      const truncatedText = text.slice(0, 8000);
      const res = await fetch('/api/ai/extract-file', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: truncatedText, filename: f.name }),
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(errText || `서버 오류 (${res.status})`);
      }
      const json = await res.json();
      setResult(json.data);
      setStep('preview');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : '파싱 실패');
      setStep('drop');
    }
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSave = async () => {
    if (!result) return;
    setStep('saving');
    const tl = result.timeline;
    const today = new Date().toISOString().slice(0, 10);
    createCourse.mutate(
      {
        domain: (tl.domain as CourseCreateInput['domain']) ?? '전략',
        course_name: tl.course_name ?? file?.name ?? '추출된 과정',
        start_date: tl.start_date ?? today,
        end_date: tl.end_date ?? today,
        start_time: tl.start_time ?? '09:00',
        end_time: tl.end_time ?? '18:00',
        venue: tl.venue ?? '',
        expected_participants: tl.expected_participants ?? 0,
        description: tl.description ?? '',
        status: 'planned',
      },
      { onSuccess: () => { setStep('done'); } }
    );
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={{ background: 'var(--surface)', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: 560, maxHeight: '90vh', overflow: 'auto', boxShadow: 'var(--shadow-modal)' }}>
        {/* Header */}
        <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid rgba(112,115,124,0.12)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>파일로 과정 자동 등록</h2>
          <button onClick={onClose} style={{ width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(112,115,124,0.2)', borderRadius: 6, background: 'transparent', cursor: 'pointer' }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          </button>
        </div>

        <div style={{ padding: '20px 24px' }}>
          {/* Progress */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {(['drop', 'parsing', 'preview', 'saving', 'done'] as Step[]).map((s, i) => (
              <div key={s} style={{ flex: 1, height: 4, borderRadius: 2, background: ['drop', 'parsing', 'preview', 'saving', 'done'].indexOf(step) >= i ? 'var(--color-primary)' : 'var(--color-gray-200)' }} />
            ))}
          </div>

          {/* Drop zone */}
          {step === 'drop' && (
            <div>
              {error && <div style={{ padding: '10px 14px', background: '#FFF0F0', color: '#EF4444', borderRadius: 'var(--radius-sm)', marginBottom: 14, fontSize: 13 }}>{error}</div>}
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-input')?.click()}
                style={{ border: `2px dashed ${isDragging ? 'var(--color-primary)' : 'var(--color-gray-300)'}`, borderRadius: 'var(--radius-lg)', padding: '48px 20px', textAlign: 'center', cursor: 'pointer', background: isDragging ? 'var(--color-primary-light)' : 'transparent', transition: 'all 0.2s' }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>
                  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" style={{ margin: '0 auto', display: 'block' }}>
                    <path d="M20 8v16M12 16l8-8 8 8M8 30h24" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>파일을 드래그하거나 클릭해서 선택</div>
                <div style={{ fontSize: 12, color: 'var(--color-gray-500)' }}>.docx, .pptx, .xlsx, .pdf, .txt 지원</div>
                <input id="file-input" type="file" accept=".docx,.pptx,.xlsx,.xls,.pdf,.txt" style={{ display: 'none' }} onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
              </div>
            </div>
          )}

          {/* Parsing */}
          {step === 'parsing' && (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{ width: 40, height: 40, border: '3px solid var(--color-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
              <div style={{ fontSize: 14, fontWeight: 600 }}>"{file?.name}" 분석 중...</div>
              <div style={{ fontSize: 12, color: 'var(--color-gray-500)', marginTop: 4 }}>AI가 파일 내용을 추출하고 있습니다</div>
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          )}

          {/* Preview */}
          {step === 'preview' && result && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ padding: 14, background: 'var(--color-gray-100)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>타임라인 정보</span>
                  <ConfidenceBadge score={result.timeline.confidence} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 12 }}>
                  {[
                    ['과정명', result.timeline.course_name],
                    ['도메인', result.timeline.domain],
                    ['시작일', result.timeline.start_date],
                    ['종료일', result.timeline.end_date],
                    ['장소', result.timeline.venue],
                    ['예상 인원', String(result.timeline.expected_participants ?? 0) + '명'],
                  ].map(([label, value]) => (
                    <div key={label}><span style={{ color: 'var(--color-gray-500)' }}>{label}: </span><span style={{ fontWeight: 500 }}>{value || '-'}</span></div>
                  ))}
                </div>
                {result.timeline.description && <div style={{ marginTop: 8, fontSize: 12, color: 'var(--color-gray-700)' }}>{result.timeline.description}</div>}
              </div>

              <div style={{ padding: 14, background: 'var(--color-gray-100)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>과정 개요</span>
                  <ConfidenceBadge score={result.overview.confidence} />
                </div>
                {result.overview.purpose && <div style={{ fontSize: 12 }}><span style={{ color: 'var(--color-gray-500)' }}>목적: </span>{result.overview.purpose}</div>}
                {result.overview.target_audience && <div style={{ fontSize: 12, marginTop: 4 }}><span style={{ color: 'var(--color-gray-500)' }}>대상: </span>{result.overview.target_audience}</div>}
              </div>

              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button onClick={() => { setStep('drop'); setResult(null); }} style={{ padding: '9px 18px', border: '1px solid rgba(112,115,124,0.3)', borderRadius: 'var(--radius-sm)', background: 'transparent', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>다시 선택</button>
                <button onClick={handleSave} style={{ padding: '9px 24px', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>타임라인에 저장</button>
              </div>
            </div>
          )}

          {/* Saving */}
          {step === 'saving' && (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{ width: 40, height: 40, border: '3px solid var(--color-primary)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
              <div style={{ fontSize: 14, fontWeight: 600 }}>저장 중...</div>
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          )}

          {/* Done */}
          {step === 'done' && (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#22C55E18', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none"><path d="M5 14l7 7 11-14" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>타임라인에 저장 완료!</div>
              <div style={{ fontSize: 13, color: 'var(--color-gray-500)', marginBottom: 20 }}>과정이 타임라인에 추가되었습니다.</div>
              <button onClick={onClose} style={{ padding: '9px 24px', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>닫기</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
