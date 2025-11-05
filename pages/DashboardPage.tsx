
import React from 'react';
import { useData } from '../contexts/DataContext';
import EventCard from '../components/EventCard';
import { EventStatus } from '../types';
import { Loader2 } from 'lucide-react';

const DashboardPage: React.FC = () => {
  const { myEvents, changeEventStatus, loading } = useData();

  const handleStatusChange = async (eventId: string, currentStatus: EventStatus) => {
    const newStatus = currentStatus === EventStatus.BUSY ? EventStatus.SWAPPABLE : EventStatus.BUSY;
    try {
      await changeEventStatus(eventId, newStatus);
    } catch (error) {
      console.error("Failed to update status", error);
    }
  };

  return (
    <div className="px-4 sm:px-0">
      <div className="pb-5 border-b border-gray-200">
        <h1 className="text-3xl font-bold leading-6 text-gray-900">My Calendar</h1>
        <p className="mt-2 max-w-4xl text-sm text-gray-500">
          View your scheduled events. Mark events as "swappable" to make them available to others in the marketplace.
        </p>
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
        </div>
      ) : (
        myEvents.length > 0 ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {myEvents.map(event => (
              <EventCard key={event.id} event={event}>
                {event.status !== EventStatus.SWAP_PENDING && (
                  <button
                    onClick={() => handleStatusChange(event.id, event.status)}
                    className={`w-full py-2 px-4 text-sm font-semibold rounded-md transition-colors ${
                      event.status === EventStatus.BUSY
                        ? 'bg-green-600 text-white hover:bg-green-700'
                        : 'bg-gray-600 text-white hover:bg-gray-700'
                    }`}
                  >
                    {event.status === EventStatus.BUSY ? 'Make Swappable' : 'Make Busy'}
                  </button>
                )}
                 {event.status === EventStatus.SWAP_PENDING && (
                  <p className="text-sm text-center font-medium text-yellow-800 bg-yellow-100 p-2 rounded-md">
                    This slot is currently in a pending swap.
                  </p>
                )}
              </EventCard>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-lg shadow-sm mt-8">
            <h3 className="text-xl font-medium text-gray-900">No events scheduled</h3>
            <p className="mt-1 text-sm text-gray-500">You can create new events to get started.</p>
          </div>
        )
      )}
    </div>
  );
};

export default DashboardPage;
