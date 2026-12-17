import { CalendarCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getBookings } from '../../services/projectService';

export default function ClientBookings() {
  const { user } = useAuth();
  const bookings = getBookings().filter(
    (b) => b.clientId === (user?.uid || 'guest')
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <CalendarCheck className="h-6 w-6 text-[#7C3AED]" />
        <h1 className="text-2xl font-extrabold text-gray-950">My Booking Requests</h1>
      </div>

      {bookings.length > 0 ? (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 sm:flex-row sm:items-center"
            >
              <div>
                <h3 className="font-bold text-gray-950">{b.projectTitle}</h3>
                <p className="text-xs text-gray-500">
                  Builder: {b.builderName} • Business: {b.businessType}
                </p>
                <p className="mt-1 text-sm text-gray-700">{b.message}</p>
              </div>
              <div className="text-right">
                <span className="inline-block rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                  {b.status}
                </span>
                <p className="mt-1 text-sm font-bold text-gray-950">
                  ₹{Number(b.price || 0).toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-12 text-center text-sm text-gray-600">
          No booking requests sent yet. Open any project and click &ldquo;Book This Project&rdquo;.
        </div>
      )}
    </div>
  );
}
