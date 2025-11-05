
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Event, SwapRequest, EventStatus } from '../types';
import { getMyEvents, getSwappableSlots, getMySwapRequests, createEvent, updateEventStatus, createSwapRequest, respondToSwapRequest } from '../services/mockApi';
import { useAuth } from './AuthContext';

interface DataContextType {
  myEvents: Event[];
  swappableSlots: Event[];
  incomingRequests: SwapRequest[];
  outgoingRequests: SwapRequest[];
  loading: boolean;
  fetchData: () => Promise<void>;
  addEvent: (event: Omit<Event, 'id' | 'userId' | 'status'>) => Promise<void>;
  changeEventStatus: (eventId: string, status: EventStatus) => Promise<void>;
  requestSwap: (mySlotId: string, theirSlotId: string) => Promise<void>;
  handleSwapResponse: (requestId: string, accepted: boolean) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [myEvents, setMyEvents] = useState<Event[]>([]);
  const [swappableSlots, setSwappableSlots] = useState<Event[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<SwapRequest[]>([]);
  const [outgoingRequests, setOutgoingRequests] = useState<SwapRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [myEventsData, swappableSlotsData, myRequestsData] = await Promise.all([
        getMyEvents(user.id),
        getSwappableSlots(user.id),
        getMySwapRequests(user.id),
      ]);
      setMyEvents(myEventsData);
      setSwappableSlots(swappableSlotsData);
      setIncomingRequests(myRequestsData.incoming);
      setOutgoingRequests(myRequestsData.outgoing);
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if(user) {
        fetchData();
    } else {
        // Clear data on logout
        setMyEvents([]);
        setSwappableSlots([]);
        setIncomingRequests([]);
        setOutgoingRequests([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const addEvent = async (eventData: Omit<Event, 'id' | 'userId' | 'status'>) => {
    if(!user) return;
    await createEvent({ ...eventData, userId: user.id, status: EventStatus.BUSY });
    await fetchData();
  };

  const changeEventStatus = async (eventId: string, status: EventStatus) => {
    await updateEventStatus(eventId, status);
    await fetchData();
  };
  
  const requestSwap = async (mySlotId: string, theirSlotId: string) => {
    if (!user) return;
    await createSwapRequest(mySlotId, theirSlotId, user.id);
    await fetchData();
  };

  const handleSwapResponse = async (requestId: string, accepted: boolean) => {
    await respondToSwapRequest(requestId, accepted);
    await fetchData();
  }

  return (
    <DataContext.Provider value={{ myEvents, swappableSlots, incomingRequests, outgoingRequests, loading, fetchData, addEvent, changeEventStatus, requestSwap, handleSwapResponse }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
