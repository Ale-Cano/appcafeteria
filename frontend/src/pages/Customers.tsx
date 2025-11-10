import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useState } from 'react';

const api = axios.create({ baseURL: (import.meta as any).env.VITE_API_URL || 'http://localhost:3000' });

export default function Customers() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['customers'], queryFn: async () => (await api.get('/customers')).data });
  const [form, setForm] = useState({ fullName: '', phone: '', email: '' });
  const create = useMutation({
    mutationFn: async () => (await api.post('/customers', form)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['customers'] })
  });

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Clientes</h1>
      <div className="flex gap-2">
        <input className="border p-2" placeholder="Nombre" onChange={e=>setForm(f=>({...f, fullName: e.target.value}))} />
        <input className="border p-2" placeholder="Teléfono" onChange={e=>setForm(f=>({...f, phone: e.target.value}))} />
        <input className="border p-2" placeholder="Email" onChange={e=>setForm(f=>({...f, email: e.target.value}))} />
        <button className="px-4 py-2 bg-fuchsia-600 hover:bg-fuchsia-700 text-white rounded" onClick={()=>create.mutate()}>Agregar</button>
      </div>
      <ul className="bg-white rounded shadow divide-y">
        {data?.map((c:any)=> (
          <li key={c.id} className="p-3">{c.fullName} · {c.phone} · {c.email || '—'} ({c.reservations?.length || 0} reservas)</li>
        ))}
      </ul>
    </div>
  );
}
