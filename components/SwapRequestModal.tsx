
import React, { useState } from 'react';
import { Event } from '../types';
import { useData } from '../contexts/DataContext';
import { format } from 'date-fns';
import { X, ArrowRightLeft } from 'lucide-react';

interface SwapRequestModalProps {
  targetSlot: Event;
  onClose: () => void;
}

const SwapRequestModal: React.FC<SwapRequestModalProps> = ({ targetSlot, onClose }) => {
  const { myEvents, requestSwap } = useData();
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const mySwappableSlots = myEvents.filter(e => e.status === 'SWAPPABLE');

  const handleSubmit = async () => {
    if (!selectedSlotId) {
      alert("Please select one of your slots to offer.");
      return;
    }
    setIsSubmitting(true);
    try {
      await requestSwap(selectedSlotId, targetSlot.id);
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to create swap request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X size={24} />
        </button>
        <h2 className="text-xl font-bold text-gray-800 mb-4">Request Swap</h2>
        <p className="text-gray-600 mb-4">You are requesting to swap for:</p>
        <div className="bg-gray-50 p-3 rounded-md border border-gray-200 mb-6">
            <p className="font-semibold">{targetSlot.title}</p>
            <p className="text-sm text-gray-500">{format(targetSlot.startTime, 'MMM d, p')} - {format(targetSlot.endTime, 'p')}</p>
        </div>

        <h3 className="text-lg font-semibold text-gray-700 mb-3">Choose your slot to offer:</h3>
        <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
          {mySwappableSlots.length > 0 ? (
            mySwappableSlots.map(slot => (
              <label
                key={slot.id}
                className={`flex items-center p-3 rounded-md border-2 cursor-pointer transition-all ${
                  selectedSlotId === slot.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300'
                }`}
              >
                <input
                  type="radio"
                  name="my-slot"
                  value={slot.id}
                  checked={selectedSlotId === slot.id}
                  onChange={() => setSelectedSlotId(slot.id)}
                  className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                />
                <div className="ml-3">
                  <p className="font-medium text-gray-800">{slot.title}</p>
                  <p className="text-sm text-gray-500">{format(slot.startTime, 'MMM d, p')} - {format(slot.endTime, 'p')}</p>
                </div>
              </label>
            ))
          ) : (
            <p className="text-gray-500 text-center py-4">You have no swappable slots to offer.</p>
          )}
        </div>

        <div className="mt-6 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!selectedSlotId || isSubmitting}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 font-medium flex items-center disabled:bg-indigo-300 disabled:cursor-not-allowed"
          >
            <ArrowRightLeft className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Requesting...' : 'Request Swap'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SwapRequestModal;
