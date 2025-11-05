
import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { getUserById } from '../services/mockApi';
import EventCard from '../components/EventCard';
import SwapRequestModal from '../components/SwapRequestModal';
import { Event } from '../types';
import { Loader2, ArrowRightLeft } from 'lucide-react';

const MarketplacePage: React.FC = () => {
  const { swappableSlots, loading } = useData();
  const [selectedSlot, setSelectedSlot] = useState<Event | null>(null);

  const handleRequestSwap = (event: Event) => {
    setSelectedSlot(event);
  };

  const handleCloseModal = () => {
    setSelectedSlot(null);
  };

  return (
    <div className="px-4 sm:px-0">
      <div className="pb-5 border-b border-gray-200">
        <h1 className="text-3xl font-bold leading-6 text-gray-900">Marketplace</h1>
        <p className="mt-2 max-w-4xl text-sm text-gray-500">
          Browse swappable time slots offered by other users.
        </p>
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
        </div>
      ) : (
        swappableSlots.length > 0 ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {swappableSlots.map(event => (
              <EventCard key={event.id} event={event} userName={getUserById(event.userId)?.name}>
                <button
                  onClick={() => handleRequestSwap(event)}
                  className="w-full py-2 px-4 text-sm font-semibold rounded-md transition-colors bg-indigo-600 text-white hover:bg-indigo-700 flex items-center justify-center"
                >
                  <ArrowRightLeft className="h-4 w-4 mr-2"/>
                  Request Swap
                </button>
              </EventCard>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-lg shadow-sm mt-8">
            <h3 className="text-xl font-medium text-gray-900">No swappable slots available</h3>
            <p className="mt-1 text-sm text-gray-500">Check back later to see new opportunities.</p>
          </div>
        )
      )}
      {selectedSlot && <SwapRequestModal targetSlot={selectedSlot} onClose={handleCloseModal} />}
    </div>
  );
};

export default MarketplacePage;
