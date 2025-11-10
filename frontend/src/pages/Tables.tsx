import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useState } from 'react';

const api = axios.create({ baseURL: (import.meta as any).env.VITE_API_URL || 'http://localhost:3000' });

export default function Tables() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['tables'], queryFn: async () => (await api.get('/tables')).data });
  const [form, setForm] = useState({ number: 0, capacity: 2, location: '' });
  const create = useMutation({
    mutationFn: async () => (await api.post('/tables', form)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tables'] })
  });

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Mesas</h1>
      <div className="flex gap-2">
        <input className="border p-2" placeholder="Número" type="number" onChange={e=>setForm(f=>({...f, number: Number(e.target.value)}))} />
        <input className="border p-2" placeholder="Capacidad" type="number" onChange={e=>setForm(f=>({...f, capacity: Number(e.target.value)}))} />
        <input className="border p-2" placeholder="Ubicación" onChange={e=>setForm(f=>({...f, location: e.target.value}))} />
        <button className="px-4 py-2 bg-fuchsia-600 hover:bg-fuchsia-700 text-white rounded" onClick={()=>create.mutate()}>Agregar</button>
      </div>
      <ul className="bg-white rounded shadow divide-y">
        {data?.map((t:any)=> (
          <li key={t.id} className="p-3">Mesa {t.number} · {t.capacity} pax · {t.location || 'N/A'}</li>
        ))}
      </ul>
    </div>
  );
}
