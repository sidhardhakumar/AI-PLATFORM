import { Inbox } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getBookings } from '../../services/projectService';

export default function PublisherBookings() {
  const { user } = useAuth();
  const bookings = getBookings().filter(
    (b) => b.publisherId === user?.uid || b.builderName === user?.fullName
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Inbox className="h-6 w-6 text-[#7C3AED]" />
        <h1 className="text-2xl font-extrabold text-gray-950">
          Booking Requests Received
        </h1>
      </div>

      {bookings.length > 0 ? (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-gray-950">{b.projectTitle}</h3>
                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-[#16A34A]">
                  {b.clientPhone}
                </span>
              </div>
              <p className="mt-1 text-xs text-gray-500">
                From: {b.clientName} ({b.businessType})
              </p>
              <p className="mt-2 text-sm text-gray-700">{b.message}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center text-sm text-gray-600">
          No booking requests received yet.
        </div>
      )}
    </div>
  );
}
