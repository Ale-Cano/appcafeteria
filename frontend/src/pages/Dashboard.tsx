import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import axios from 'axios';

const api = axios.create({ baseURL: (import.meta as any).env.VITE_API_URL || 'http://localhost:3000' });

function fmtTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function Dashboard() {
  const qc = useQueryClient();
  const tablesQ = useQuery({
    queryKey: ['tables'],
    queryFn: async () => (await api.get('/tables')).data as any[],
    refetchInterval: 10000,
  });
  const todayQ = useQuery({
    queryKey: ['reservations-today'],
    queryFn: async () => (await api.get('/reservations/today')).data as any[],
    refetchInterval: 5000,
  });

  const confirmM = useMutation({
    mutationFn: async (id:number) => (await api.post(`/reservations/${id}/confirm`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reservations-today'] })
  });
  const cancelM = useMutation({
    mutationFn: async (id:number) => (await api.post(`/reservations/${id}/cancel`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reservations-today'] })
  });
  const completeM = useMutation({
    mutationFn: async (id:number) => (await api.post(`/reservations/${id}/complete`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reservations-today'] })
  });
  const updateM = useMutation({
    mutationFn: async (payload: {id:number, startAt?:string, endAt?:string}) => (await api.patch(`/reservations/${payload.id}`, payload)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reservations-today'] })
  });

  const now = new Date();
  const current = (todayQ.data || []).filter((r:any)=> (r.status==='CREATED' || r.status==='CONFIRMED') && new Date(r.startAt) <= now && now <= new Date(r.endAt));
  const totalTables = tablesQ.data?.length || 0;
  const occupied = new Set(current.map((r:any)=> r.table?.id)).size;
  const occupancy = totalTables ? Math.round((occupied/totalTables)*100) : 0;

  const [editId, setEditId] = useState<number | null>(null);
  const [editStart, setEditStart] = useState<string>('');
  const [editEnd, setEditEnd] = useState<string>('');

  function pad(n:number){return n.toString().padStart(2,'0');}
  function toISO(date:string, time:string){
    const [h,m] = time.split(':').map(Number);
    const d = new Date(`${date}T00:00:00`);
    d.setHours(h,m,0,0);
    return d.toISOString();
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-fuchsia-700">Dashboard</h1>

      <div className="grid grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded shadow border border-fuchsia-100">
          <div className="text-sm text-gray-500">Reservas del día</div>
          <div className="text-3xl font-semibold text-fuchsia-700">{todayQ.data?.length ?? '—'}</div>
        </div>
        <div className="p-4 bg-white rounded shadow border border-fuchsia-100">
          <div className="text-sm text-gray-500">Ocupación actual</div>
          <div className="text-3xl font-semibold text-fuchsia-700">{occupied}/{totalTables} <span className="text-base">({occupancy}%)</span></div>
        </div>
        <div className="p-4 bg-white rounded shadow border border-fuchsia-100">
          <div className="text-sm text-gray-500">Próxima reserva</div>
          <div className="text-lg text-fuchsia-700">
            {(todayQ.data || [])
              .filter((r:any)=> new Date(r.startAt) > now)
              .sort((a:any,b:any)=> new Date(a.startAt).getTime() - new Date(b.startAt).getTime())[0]?.startAt
              ? fmtTime((todayQ.data || [])
                .filter((r:any)=> new Date(r.startAt) > now)
                .sort((a:any,b:any)=> new Date(a.startAt).getTime() - new Date(b.startAt).getTime())[0].startAt)
              : '—'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded shadow border border-fuchsia-100 h-[70vh] flex flex-col">
          <div className="p-3 border-b font-medium shrink-0">Reservas del día</div>
          <ul className="divide-y overflow-y-auto pr-2 scroll-area flex-1">
            {(todayQ.data || []).map((r:any)=>{
              const isEditing = editId === r.id;
              return (
                <li key={r.id} className="p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">Mesa {r.table?.number} · {r.customer?.fullName ?? 'Cliente'}</div>
                      <div className="text-sm text-gray-500">{fmtTime(r.startAt)} - {fmtTime(r.endAt)} · {r.partySize} pax</div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${r.status==='CANCELLED' ? 'bg-gray-100 text-gray-600' : r.status==='CONFIRMED' ? 'bg-fuchsia-100 text-fuchsia-700' : 'bg-violet-100 text-violet-700'}`}>{r.status}</span>
                  </div>

                  {/* Acciones */}
                  <div className="flex flex-wrap gap-2">
                    {r.status !== 'CANCELLED' && (
                      <button className="px-3 py-1 text-sm rounded border border-fuchsia-300 text-fuchsia-700 hover:bg-fuchsia-50" onClick={()=> setEditId(prev => {
                        if (prev === r.id) { setEditStart(''); setEditEnd(''); return null; }
                        const s = new Date(r.startAt); const e = new Date(r.endAt);
                        setEditStart(`${pad(s.getHours())}:${pad(s.getMinutes())}`);
                        setEditEnd(`${pad(e.getHours())}:${pad(e.getMinutes())}`);
                        return r.id;
                      })}>
                        {isEditing ? 'Cerrar edición' : 'Editar hora'}
                      </button>
                    )}
                    {r.status === 'CREATED' && (
                      <button className="px-3 py-1 text-sm rounded bg-fuchsia-600 text-white hover:bg-fuchsia-700" onClick={()=> confirmM.mutate(r.id)}>Confirmar</button>
                    )}
                    {r.status !== 'CANCELLED' && (
                      <button className="px-3 py-1 text-sm rounded bg-gray-100 hover:bg-gray-200" onClick={()=> cancelM.mutate(r.id)}>Cancelar</button>
                    )}
                    {r.status !== 'COMPLETED' && r.status !== 'CANCELLED' && (
                      <button className="px-3 py-1 text-sm rounded bg-violet-600 text-white hover:bg-violet-700" onClick={()=> completeM.mutate(r.id)}>Finalizar</button>
                    )}
                  </div>

                  {isEditing && (
                    <div className="grid grid-cols-3 gap-2 items-end">
                      <label className="flex flex-col">
                        Inicio
                        <input type="time" className="border p-2" value={editStart} onChange={e=>setEditStart(e.target.value)} />
                      </label>
                      <label className="flex flex-col">
                        Fin
                        <input type="time" className="border p-2" value={editEnd} onChange={e=>setEditEnd(e.target.value)} />
                      </label>
                      <div className="flex gap-2">
                        <button className="px-3 py-2 rounded bg-fuchsia-600 text-white hover:bg-fuchsia-700" onClick={()=>{
                          const startAt = toISO(r.day, editStart);
                          let endAt = toISO(r.day, editEnd);
                          if (new Date(endAt) <= new Date(startAt)) {
                            const d = new Date(endAt); d.setDate(d.getDate()+1); endAt = d.toISOString();
                          }
                          updateM.mutate({ id: r.id, startAt, endAt }); setEditId(null);
                        }}>Guardar</button>
                        <button className="px-3 py-2 rounded border" onClick={()=> setEditId(null)}>Cancelar</button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="bg-white rounded shadow border border-fuchsia-100 h-[70vh] flex flex-col">
          <div className="p-3 border-b font-medium shrink-0">Ocupación ahora</div>
          <ul className="divide-y overflow-y-auto pr-2 scroll-area flex-1">
            {current.map((r:any)=>(
              <li key={r.id} className="p-3">Mesa {r.table?.number} · {r.customer?.fullName ?? 'Cliente'} · hasta {fmtTime(r.endAt)}</li>
            ))}
            {!current.length && <li className="p-3 text-gray-500">Sin mesas ocupadas en este momento</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
