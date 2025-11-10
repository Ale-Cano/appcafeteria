import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const api = axios.create({ baseURL: (import.meta as any).env.VITE_API_URL || 'http://localhost:3000' });

function pad(n: number) { return n.toString().padStart(2,'0'); }
function todayLocalStr() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
}
function defaultTimes() {
  const d = new Date();
  const startH = (d.getHours() + 1) % 24;
  const endH = (startH + 2) % 24;
  return { start: `${pad(startH)}:00`, end: `${pad(endH)}:00` };
}
function toISO(dateStr: string, timeStr: string) {
  const [h,m] = timeStr.split(':').map(Number);
  const d = new Date(`${dateStr}T00:00:00`);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}
function toEndISO(dateStr: string, startTime: string, endTime: string) {
  const start = new Date(toISO(dateStr, startTime));
  const endSame = new Date(toISO(dateStr, endTime));
  if (endSame <= start) {
    const next = new Date(endSame);
    next.setDate(next.getDate() + 1);
    return next.toISOString();
  }
  return endSame.toISOString();
}

export default function App() {
  const qc = useQueryClient();
  const [date, setDate] = useState<string>(todayLocalStr());
  const base = defaultTimes();
  const [startTime, setStartTime] = useState<string>(base.start);
  const [endTime, setEndTime] = useState<string>(base.end);
  const [partySizeText, setPartySizeText] = useState<string>('2');
  const partySize = useMemo(() => {
    const n = parseInt(partySizeText, 10);
    return Number.isFinite(n) && n > 0 ? n : 1;
  }, [partySizeText]);

  const startISO = useMemo(() => toISO(date, startTime), [date, startTime]);
  const endISO = useMemo(() => toEndISO(date, startTime, endTime), [date, startTime, endTime]);

  const { data: availability } = useQuery({
    queryKey: ['availability', date, startISO, endISO, partySize],
    queryFn: async () => {
      const { data } = await api.get('/reservations/availability', {
        params: { date, start: startISO, end: endISO, partySize }
      });
      return data as { table: any, available: boolean }[];
    }
  });

  const createReservation = useMutation({
    mutationFn: async (payload: any) => (await api.post('/reservations', payload)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['availability'] });
      qc.invalidateQueries({ queryKey: ['reservations-today'] });
      setSelectedTableId(null);
      setSelectedCustomerId(null);
      setPartySizeText('2');
      alert('Reserva creada exitosamente');
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || err?.message || 'Error al crear la reserva';
      alert(Array.isArray(msg) ? msg.join(', ') : msg);
    }
  });

  const [selectedTableId, setSelectedTableId] = useState<number | null>(null);

  // Clientes: cargar y permitir alta rápida
  const customersQuery = useQuery({
    queryKey: ['customers'],
    queryFn: async () => (await api.get('/customers')).data as any[],
  });

  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);
  const [newCustomer, setNewCustomer] = useState({ fullName: '', phone: '', email: '' });
  const [useNewCustomer, setUseNewCustomer] = useState(false);
  const createCustomer = useMutation({
    mutationFn: async () => (await api.post('/customers', newCustomer)).data,
    onSuccess: (c:any) => {
      qc.invalidateQueries({ queryKey: ['customers'] });
      setSelectedCustomerId(c.id);
      setUseNewCustomer(false);
    }
  });

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold text-fuchsia-700">Reservas</h1>
      <div className="grid gap-3 grid-cols-2">
        <label className="flex flex-col">
          Fecha
          <input className="border p-2" type="date" value={date} onChange={e=>setDate(e.target.value)} />
        </label>
        <label className="flex flex-col">
          Personas
          <input
            className="border p-2"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={partySizeText}
            onChange={(e)=> setPartySizeText(e.target.value.replace(/[^0-9]/g,''))}
            onBlur={() => {
              if (partySizeText === '' || parseInt(partySizeText,10) < 1) setPartySizeText('1');
            }}
          />
        </label>
        <label className="flex flex-col">
          Hora de inicio
          <input className="border p-2" type="time" step={900} value={startTime} onChange={e=>setStartTime(e.target.value)} />
        </label>
        <label className="flex flex-col">
          Hora de fin
          <input className="border p-2" type="time" step={900} value={endTime} onChange={e=>setEndTime(e.target.value)} />
        </label>
      </div>

      {/* Cliente */}
      <div className="grid grid-cols-2 gap-3 items-end">
        <div className="flex flex-col">
          <label className="mb-1">Cliente</label>
          <select
            className="border p-2 bg-white"
            disabled={customersQuery.isLoading || useNewCustomer}
            value={selectedCustomerId ?? ''}
            onChange={(e)=> setSelectedCustomerId(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">Seleccionar cliente…</option>
            {customersQuery.data?.map((c:any)=>(
              <option key={c.id} value={c.id}>{c.fullName} · {c.phone}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-fuchsia-800">
            <input type="checkbox" checked={useNewCustomer} onChange={e=> setUseNewCustomer(e.target.checked)} />
            Nuevo cliente
          </label>
        </div>
      </div>

      {useNewCustomer && (
        <div className="grid grid-cols-3 gap-3">
          <input className="border p-2" placeholder="Nombre completo" value={newCustomer.fullName} onChange={e=>setNewCustomer(v=>({...v, fullName: e.target.value}))} />
          <input className="border p-2" placeholder="Teléfono" value={newCustomer.phone} onChange={e=>setNewCustomer(v=>({...v, phone: e.target.value}))} />
          <div className="flex gap-2">
            <input className="border p-2 flex-1" placeholder="Email (opcional)" value={newCustomer.email} onChange={e=>setNewCustomer(v=>({...v, email: e.target.value}))} />
            <button
              className="px-4 py-2 bg-fuchsia-600 hover:bg-fuchsia-700 text-white rounded"
              onClick={()=> createCustomer.mutate()}
              disabled={!newCustomer.fullName || !newCustomer.phone || createCustomer.isPending}
            >
              {createCustomer.isPending ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </div>
      )}

      <h2 className="font-semibold text-violet-700 mt-4">Mesas disponibles</h2>
      <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Seleccionar mesa">
        {availability?.map(({ table, available }) => {
          const isSelected = selectedTableId === table.id;
          const isDisabled = !available;
          const base = 'border p-3 rounded transition-colors focus:outline-none focus:ring-2';
          const cls = isDisabled
            ? `${base} bg-gray-100 cursor-not-allowed text-gray-400`
            : isSelected
              ? `${base} bg-fuchsia-600 text-white border-fuchsia-700 focus:ring-fuchsia-300`
              : `${base} bg-white text-fuchsia-800 border-fuchsia-200 hover:bg-fuchsia-50 focus:ring-fuchsia-300`;
          return (
            <button
              key={table.id}
              disabled={isDisabled}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => {
                if (isDisabled) return;
                setSelectedTableId((prev) => (prev === table.id ? null : table.id));
              }}
              className={cls}
            >
              Mesa {table.number} · {table.capacity} pax
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          className="px-4 py-2 rounded bg-fuchsia-600 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-fuchsia-700"
          disabled={!selectedTableId || (!selectedCustomerId && !useNewCustomer) || createReservation.isPending}
          onClick={() => {
            if (!selectedTableId) return;
            // Si está en modo nuevo cliente y hay datos, primero lo creamos
            const doCreate = (customerId:number) => createReservation.mutate({
              tableId: selectedTableId!,
              customerId,
              partySize,
              startAt: startISO,
              endAt: endISO,
            });

            if (useNewCustomer) {
              if (!newCustomer.fullName || !newCustomer.phone) {
                alert('Completa nombre y teléfono del cliente');
                return;
              }
              createCustomer.mutateAsync().then((c:any)=> doCreate(c.id));
            } else if (selectedCustomerId) {
              doCreate(selectedCustomerId);
            }
          }}
        >
          {createReservation.isPending ? 'Creando…' : 'Confirmar reserva'}
        </button>
        {selectedTableId && (
          <button
            className="px-3 py-2 rounded border border-fuchsia-300 text-fuchsia-700 hover:bg-fuchsia-50"
            onClick={() => setSelectedTableId(null)}
          >
            Cancelar selección
          </button>
        )}
      </div>
    </div>
  );
}
