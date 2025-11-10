import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

export default function RootLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-fuchsia-50 to-violet-50">
      <Sidebar />
      <main className="ml-64">
        <div className="h-16 bg-gradient-to-r from-fuchsia-600 to-violet-600 text-white flex items-center px-6 shadow">
          <h1 className="text-base font-medium">Sistema de Reservas</h1>
        </div>
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
