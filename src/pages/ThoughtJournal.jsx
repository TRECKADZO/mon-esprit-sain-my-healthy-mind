import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import ThoughtRecordForm from '@/components/tcc/ThoughtRecordForm';
import ThoughtRecordCard from '@/components/tcc/ThoughtRecordCard';
import { Button } from '@/components/ui/button';
import { Brain, Plus, Loader2, X } from 'lucide-react';

export default function ThoughtJournal() {
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });

  const { data: records = [], isLoading } = useQuery({
    queryKey: ['thoughtRecords', user?.email],
    queryFn: () => base44.entities.ThoughtRecord.filter({ user_email: user.email }, '-created_date', 50),
    enabled: !!user?.email,
  });

  const handleDelete = async (record) => {
    await base44.entities.ThoughtRecord.delete(record.id);
    queryClient.invalidateQueries(['thoughtRecords']);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Journal de pensées</h1>
              <p className="text-sm text-gray-500">Mes pensées, mises à l'épreuve</p>
            </div>
          </div>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="bg-gradient-to-r from-purple-500 to-blue-500"
          >
            {showForm ? <X className="w-4 h-4 mr-1" /> : <Plus className="w-4 h-4 mr-1" />}
            {showForm ? 'Fermer' : 'Nouvelle entrée'}
          </Button>
        </div>

        {showForm && (
          <div className="bg-white rounded-2xl shadow-lg p-5">
            <ThoughtRecordForm
              user={user}
              onSaved={() => {
                setShowForm(false);
                queryClient.invalidateQueries(['thoughtRecords']);
              }}
            />
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-purple-500" />
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Brain className="w-10 h-10 mx-auto mb-2" />
            <p>Aucune entrée pour l'instant</p>
          </div>
        ) : (
          <div className="space-y-3">
            {records.map((r) => (
              <ThoughtRecordCard key={r.id} record={r} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}