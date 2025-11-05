
import React from 'react';
import { useData } from '../contexts/DataContext';
import { getEventById, getUserById } from '../services/mockApi';
import { format } from 'date-fns';
import { Loader2, Check, X, ArrowRightLeft } from 'lucide-react';

const RequestsPage: React.FC = () => {
  const { incomingRequests, outgoingRequests, loading, handleSwapResponse } = useData();

  const renderRequest = (request: any, type: 'incoming' | 'outgoing') => {
    const mySlot = type === 'incoming' ? getEventById(request.requesteeSlotId) : getEventById(request.requesterSlotId);
    const theirSlot = type === 'incoming' ? getEventById(request.requesterSlotId) : getEventById(request.requesteeSlotId);
    const otherUser = type === 'incoming' ? getUserById(request.requesterId) : getUserById(request.requesteeId);

    if (!mySlot || !theirSlot || !otherUser) {
      return null;
    }

    return (
      <li key={request.id} className="bg-white p-4 rounded-lg shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div className="flex-1 mb-4 md:mb-0">
            <p className="text-sm text-gray-500">
              {type === 'incoming' ? `${otherUser.name} wants to swap with you` : `You requested a swap with ${otherUser.name}`}
            </p>
            <div className="flex items-center mt-2 space-x-4">
              <div className="text-center p-3 bg-gray-50 rounded-md flex-1">
                  <p className="font-semibold text-gray-800">{mySlot.title}</p>
                  <p className="text-sm text-gray-600">{format(mySlot.startTime, 'MMM d, p')}</p>
                  <p className="text-xs font-medium text-indigo-600 mt-1">(Your Slot)</p>
              </div>
              <ArrowRightLeft className="text-gray-400 flex-shrink-0"/>
               <div className="text-center p-3 bg-gray-50 rounded-md flex-1">
                  <p className="font-semibold text-gray-800">{theirSlot.title}</p>
                  <p className="text-sm text-gray-600">{format(theirSlot.startTime, 'MMM d, p')}</p>
                   <p className="text-xs font-medium text-green-600 mt-1">(Their Slot)</p>
              </div>
            </div>
          </div>
          {type === 'incoming' && (
            <div className="flex space-x-2 md:ml-6">
              <button onClick={() => handleSwapResponse(request.id, true)} className="flex-1 md:flex-initial flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium">
                <Check className="h-4 w-4 mr-1"/> Accept
              </button>
              <button onClick={() => handleSwapResponse(request.id, false)} className="flex-1 md:flex-initial flex items-center justify-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm font-medium">
                <X className="h-4 w-4 mr-1"/> Reject
              </button>
            </div>
          )}
           {type === 'outgoing' && (
             <div className="md:ml-6">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                    Pending
                </span>
             </div>
           )}
        </div>
      </li>
    );
  };
  
  return (
    <div className="px-4 sm:px-0">
      <div className="pb-5 border-b border-gray-200">
        <h1 className="text-3xl font-bold leading-6 text-gray-900">Swap Requests</h1>
        <p className="mt-2 max-w-4xl text-sm text-gray-500">
          Manage your incoming and outgoing swap requests.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
        </div>
      ) : (
        <div className="mt-8 grid gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Incoming Requests</h2>
              {incomingRequests.length > 0 ? (
                <ul className="space-y-4">
                  {incomingRequests.map(req => renderRequest(req, 'incoming'))}
                </ul>
              ) : (
                <p className="text-gray-500">No incoming requests.</p>
              )}
            </div>
             <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Outgoing Requests</h2>
               {outgoingRequests.length > 0 ? (
                <ul className="space-y-4">
                  {outgoingRequests.map(req => renderRequest(req, 'outgoing'))}
                </ul>
              ) : (
                <p className="text-gray-500">You haven't made any requests.</p>
              )}
            </div>
        </div>
      )}
    </div>
  );
};

export default RequestsPage;
