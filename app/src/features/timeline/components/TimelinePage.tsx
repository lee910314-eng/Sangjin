'use client';

import { useState } from 'react';
import type { Course, CourseCreateInput } from '../types';
import { useCourses } from '../hooks/useCourses';
import { useCreateCourse, useUpdateCourse, useDeleteCourse } from '../hooks/useCourseMutation';
import { useTimelineView } from '../hooks/useTimelineView';
import { TimelineToolbar } from './TimelineToolbar';
import { TimelineChart } from './TimelineChart';
import { CourseDetailPanel } from './CourseDetailPanel';
import { CourseFormModal } from './CourseFormModal';

export function TimelinePage() {
  const { filter, setView, setReferenceDate, toggleDomain } = useTimelineView();
  const { data: courses = [], isLoading } = useCourses();
  const createMutation = useCreateCourse();
  const updateMutation = useUpdateCourse();
  const deleteMutation = useDeleteCourse();

  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);

  const openCreate = () => {
    setSelectedCourse(null);
    setModalMode('create');
  };

  const openEdit = () => {
    setModalMode('edit');
  };

  const handleSubmit = (data: CourseCreateInput) => {
    if (modalMode === 'create') {
      createMutation.mutate(data, {
        onSuccess: () => setModalMode(null),
      });
    } else if (modalMode === 'edit' && selectedCourse) {
      updateMutation.mutate(
        { id: selectedCourse.id, input: data },
        {
          onSuccess: (updated) => {
            setSelectedCourse(updated);
            setModalMode(null);
          },
        }
      );
    }
  };

  const handleDelete = () => {
    if (!selectedCourse) return;
    deleteMutation.mutate(selectedCourse.id, {
      onSuccess: () => setSelectedCourse(null),
    });
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflow: 'hidden',
      }}
    >
      {/* App header */}
      <header
        style={{
          padding: '0 20px',
          height: 52,
          display: 'flex',
          alignItems: 'center',
          background: 'var(--surface)',
          borderBottom: '1px solid rgba(112,115,124,0.16)',
          boxShadow: 'var(--shadow-card)',
          flexShrink: 0,
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: '16px',
            fontWeight: 700,
            color: 'var(--color-primary)',
          }}
        >
          교육과정 관리
        </h1>
        <span
          style={{
            marginLeft: '8px',
            fontSize: '12px',
            color: 'var(--color-gray-500)',
            fontWeight: 500,
          }}
        >
          타임라인
        </span>
      </header>

      {/* Toolbar */}
      <TimelineToolbar
        filter={filter}
        onViewChange={setView}
        onDateChange={setReferenceDate}
        onToggleDomain={toggleDomain}
        onAddCourse={openCreate}
      />

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {isLoading ? (
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-gray-500)',
              fontSize: '14px',
            }}
          >
            불러오는 중...
          </div>
        ) : (
          <TimelineChart
            courses={courses}
            filter={filter}
            onCourseClick={setSelectedCourse}
          />
        )}

        {/* Detail panel */}
        {selectedCourse && (
          <CourseDetailPanel
            course={selectedCourse}
            onEdit={openEdit}
            onDelete={handleDelete}
            onClose={() => setSelectedCourse(null)}
          />
        )}
      </div>

      {/* Modal */}
      {modalMode && (
        <CourseFormModal
          initialData={modalMode === 'edit' && selectedCourse ? selectedCourse : undefined}
          onSubmit={handleSubmit}
          onClose={() => setModalMode(null)}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      )}
    </div>
  );
}
