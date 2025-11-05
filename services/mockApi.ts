
import { addHours, addDays, startOfHour } from 'date-fns';
import { User, Event, EventStatus, SwapRequest, SwapRequestStatus } from '../types';

// In-memory database
let users: User[] = [
  { id: 'user-1', name: 'Alice', email: 'alice@example.com' },
  { id: 'user-2', name: 'Bob', email: 'bob@example.com' },
  { id: 'user-3', name: 'Charlie', email: 'charlie@example.com' },
];

let events: Event[] = [
  // Alice's events
  { id: 'event-1', title: 'Team Meeting', startTime: addHours(startOfHour(addDays(new Date(), 1)), 10), endTime: addHours(startOfHour(addDays(new Date(), 1)), 11), status: EventStatus.SWAPPABLE, userId: 'user-1' },
  { id: 'event-2', title: 'Doctor Appointment', startTime: addHours(startOfHour(addDays(new Date(), 2)), 14), endTime: addHours(startOfHour(addDays(new Date(), 2)), 15), status: EventStatus.BUSY, userId: 'user-1' },
  { id: 'event-3', title: 'Focus Block', startTime: addHours(startOfHour(addDays(new Date(), 3)), 9), endTime: addHours(startOfHour(addDays(new Date(), 3)), 12), status: EventStatus.SWAPPABLE, userId: 'user-1' },

  // Bob's events
  { id: 'event-4', title: 'Project Sync', startTime: addHours(startOfHour(addDays(new Date(), 1)), 15), endTime: addHours(startOfHour(addDays(new Date(), 1)), 16), status: EventStatus.SWAPPABLE, userId: 'user-2' },
  { id: 'event-5', title: 'Design Review', startTime: addHours(startOfHour(addDays(new Date(), 2)), 11), endTime: addHours(startOfHour(addDays(new Date(), 2)), 12), status: EventStatus.BUSY, userId: 'user-2' },

  // Charlie's events
  { id: 'event-6', title: '1-on-1', startTime: addHours(startOfHour(addDays(new Date(), 4)), 13), endTime: addHours(startOfHour(addDays(new Date(), 4)), 14), status: EventStatus.SWAPPABLE, userId: 'user-3' },
];

let swapRequests: SwapRequest[] = [];

const simulateDelay = <T,>(data: T): Promise<T> => {
  return new Promise(resolve => setTimeout(() => resolve(data), 500));
};

// --- API Functions ---

export const mockLogin = async (email: string): Promise<{ user: User, token: string } | null> => {
  const user = users.find(u => u.email === email);
  if (user) {
    const token = `mock-jwt-token-for-${user.id}`;
    return simulateDelay({ user, token });
  }
  return simulateDelay(null);
};

export const mockSignup = async (name: string, email: string): Promise<{ user: User, token: string } | null> => {
    if (users.some(u => u.email === email)) {
        throw new Error("User already exists");
    }
    const newUser: User = { id: `user-${Date.now()}`, name, email };
    users.push(newUser);
    const token = `mock-jwt-token-for-${newUser.id}`;
    return simulateDelay({ user: newUser, token });
};


export const getUserFromToken = (token: string): User | undefined => {
    const userId = token.replace('mock-jwt-token-for-', '');
    return users.find(u => u.id === userId);
}

export const getUserById = (userId: string): User | undefined => {
    return users.find(u => u.id === userId);
}

export const getMyEvents = async (userId: string): Promise<Event[]> => {
  return simulateDelay(events.filter(e => e.userId === userId).sort((a, b) => a.startTime.getTime() - b.startTime.getTime()));
};

export const createEvent = async (eventData: Omit<Event, 'id'>): Promise<Event> => {
    const newEvent: Event = { ...eventData, id: `event-${Date.now()}` };
    events.push(newEvent);
    return simulateDelay(newEvent);
}

export const updateEventStatus = async (eventId: string, status: EventStatus): Promise<Event> => {
    const event = events.find(e => e.id === eventId);
    if (!event) throw new Error("Event not found");
    event.status = status;
    return simulateDelay(event);
}

export const getSwappableSlots = async (userId: string): Promise<Event[]> => {
  return simulateDelay(events.filter(e => e.userId !== userId && e.status === EventStatus.SWAPPABLE).sort((a, b) => a.startTime.getTime() - b.startTime.getTime()));
};

export const getMySwapRequests = async (userId: string): Promise<{ incoming: SwapRequest[], outgoing: SwapRequest[] }> => {
    const incoming = swapRequests.filter(sr => sr.requesteeId === userId && sr.status === SwapRequestStatus.PENDING);
    const outgoing = swapRequests.filter(sr => sr.requesterId === userId && sr.status === SwapRequestStatus.PENDING);
    return simulateDelay({ incoming, outgoing });
}

export const createSwapRequest = async (mySlotId: string, theirSlotId: string, myUserId: string): Promise<SwapRequest> => {
    const mySlot = events.find(e => e.id === mySlotId);
    const theirSlot = events.find(e => e.id === theirSlotId);

    if (!mySlot || !theirSlot || mySlot.status !== EventStatus.SWAPPABLE || theirSlot.status !== EventStatus.SWAPPABLE) {
        throw new Error("One or both slots are not available for swapping.");
    }

    mySlot.status = EventStatus.SWAP_PENDING;
    theirSlot.status = EventStatus.SWAP_PENDING;

    const newRequest: SwapRequest = {
        id: `swap-${Date.now()}`,
        requesterId: myUserId,
        requesterSlotId: mySlotId,
        requesteeId: theirSlot.userId,
        requesteeSlotId: theirSlotId,
        status: SwapRequestStatus.PENDING
    };
    swapRequests.push(newRequest);
    return simulateDelay(newRequest);
}

export const respondToSwapRequest = async (requestId: string, accepted: boolean): Promise<SwapRequest> => {
    const request = swapRequests.find(sr => sr.id === requestId);
    if (!request) throw new Error("Swap request not found");

    const slot1 = events.find(e => e.id === request.requesterSlotId);
    const slot2 = events.find(e => e.id === request.requesteeSlotId);

    if(!slot1 || !slot2) throw new Error("One of the slots in the request does not exist anymore");

    if (accepted) {
        request.status = SwapRequestStatus.ACCEPTED;
        
        // The actual swap of ownership
        const originalOwner1 = slot1.userId;
        const originalOwner2 = slot2.userId;
        slot1.userId = originalOwner2;
        slot2.userId = originalOwner1;

        slot1.status = EventStatus.BUSY;
        slot2.status = EventStatus.BUSY;

    } else {
        request.status = SwapRequestStatus.REJECTED;
        slot1.status = EventStatus.SWAPPABLE;
        slot2.status = EventStatus.SWAPPABLE;
    }

    return simulateDelay(request);
}

export const getEventById = (eventId: string): Event | undefined => {
    return events.find(e => e.id === eventId);
}
