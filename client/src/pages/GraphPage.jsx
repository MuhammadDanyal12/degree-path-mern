import { useEffect, useMemo, useState } from 'react';
import { Background, Controls, MarkerType, ReactFlow } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import api, { errorMessage } from '../api';

const colors = {
  completed: { background: '#dcfce7', border: '2px solid #16a34a' },
  'in-progress': { background: '#fef3c7', border: '2px solid #d97706' },
  planned: { background: '#e0e7ff', border: '2px solid #4f46e5' },
};

export default function GraphPage() {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/courses').then(({ data }) => setCourses(data.courses))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  const { nodes, edges } = useMemo(() => {
    const perSemester = {};
    const graphNodes = courses.map((course) => {
      const index = perSemester[course.semester] || 0;
      perSemester[course.semester] = index + 1;
      return {
        id: course._id,
        position: { x: (course.semester - 1) * 260, y: index * 130 },
        data: { label: `${course.code}\n${course.title}` },
        style: {
          ...colors[course.status], borderRadius: 12, padding: 10,
          width: 210, whiteSpace: 'pre-line', fontSize: 13, fontWeight: 600,
        },
      };
    });
    const graphEdges = courses.flatMap((course) =>
      course.prerequisites.map((pre) => ({
        id: `${pre._id}-${course._id}`,
        source: pre._id,
        target: course._id,
        animated: course.status !== 'completed',
        markerEnd: { type: MarkerType.ArrowClosed },
      }))
    );
    return { nodes: graphNodes, edges: graphEdges };
  }, [courses]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">Prerequisite graph</h1>
      <p className="mb-4 text-slate-600">
        Arrows point from a prerequisite to the course it unlocks.
        <span className="ml-2 text-emerald-700">■ Completed</span>
        <span className="ml-2 text-amber-700">■ In progress</span>
        <span className="ml-2 text-indigo-700">■ Planned</span>
      </p>
      {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      <div className="h-[620px] overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {courses.length ? (
          <ReactFlow nodes={nodes} edges={edges} fitView>
            <Background />
            <Controls />
          </ReactFlow>
        ) : (
          <p className="p-8 text-slate-500">Add courses first, then their graph will appear here.</p>
        )}
      </div>
    </main>
  );
}
