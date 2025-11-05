
import React from 'react';
import { format } from 'date-fns';
import { Event, EventStatus } from '../types';
import { Clock, Calendar, Tag, ArrowRightLeft } from 'lucide-react';

interface EventCardProps {
  event: Event;
  children?: React.ReactNode;
  userName?: string;
}

const statusConfig = {
    [EventStatus.BUSY]: {
        bgColor: 'bg-gray-100',
        textColor: 'text-gray-800',
        borderColor: 'border-gray-300',
        label: 'Busy'
    },
    [EventStatus.SWAPPABLE]: {
        bgColor: 'bg-green-100',
        textColor: 'text-green-800',
        borderColor: 'border-green-300',
        label: 'Swappable'
    },
    [EventStatus.SWAP_PENDING]: {
        bgColor: 'bg-yellow-100',
        textColor: 'text-yellow-800',
        borderColor: 'border-yellow-300',
        label: 'Swap Pending'
    }
}

const EventCard: React.FC<EventCardProps> = ({ event, children, userName }) => {
  const config = statusConfig[event.status];

  return (
    <div className={`border-l-4 ${config.borderColor} bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200`}>
      <div className="flex justify-between items-start">
        <h3 className="text-lg font-semibold text-gray-800">{event.title}</h3>
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bgColor} ${config.textColor}`}>
          {config.label}
        </span>
      </div>
      <div className="mt-2 text-sm text-gray-600 space-y-2">
        <div className="flex items-center">
            <Calendar className="h-4 w-4 mr-2 text-gray-400" />
            <span>{format(event.startTime, 'EEEE, MMM d')}</span>
        </div>
        <div className="flex items-center">
            <Clock className="h-4 w-4 mr-2 text-gray-400" />
            <span>{format(event.startTime, 'p')} - {format(event.endTime, 'p')}</span>
        </div>
        {userName && (
             <div className="flex items-center pt-1">
                <Tag className="h-4 w-4 mr-2 text-gray-400" />
                <span>Owner: {userName}</span>
            </div>
        )}
      </div>
      {children && <div className="mt-4 pt-4 border-t border-gray-200">{children}</div>}
    </div>
  );
};

export default EventCard;
