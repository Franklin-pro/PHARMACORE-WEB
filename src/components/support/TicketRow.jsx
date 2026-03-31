import { Badge } from '../ui/badge';
import {
  formatTicketDate,
  getPriorityBadgeClass,
  getPriorityLabel,
  getStatusBadgeClass,
  getStatusLabel,
  getTypeLabel,
} from './supportData';

export default function TicketRow({ ticket, compact = false }) {
  if (compact) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-sky-200">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-slate-900">{ticket.title}</h3>
              <Badge className={getStatusBadgeClass(ticket.status)}>{getStatusLabel(ticket.status)}</Badge>
              <Badge className={getPriorityBadgeClass(ticket.priority)}>{getPriorityLabel(ticket.priority)}</Badge>
            </div>
            <p className="text-sm text-slate-600">{ticket.description}</p>
          </div>
          <div className="space-y-1 text-sm text-slate-500 sm:text-right">
            <p>{getTypeLabel(ticket.type)}</p>
            <p>{formatTicketDate(ticket.createdAt)}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <td className="p-4 align-top">
        <div className="space-y-1">
          <p className="font-medium text-slate-900">{ticket.title}</p>
          <p className="line-clamp-2 max-w-md text-sm text-slate-500">{ticket.description}</p>
        </div>
      </td>
      <td className="p-4 align-top text-sm text-slate-600">{ticket.createdBy}</td>
      <td className="p-4 align-top">
        <Badge variant="outline" className="border-slate-200 bg-slate-50 text-slate-700">
          {getTypeLabel(ticket.type)}
        </Badge>
      </td>
      <td className="p-4 align-top">
        <Badge className={getPriorityBadgeClass(ticket.priority)}>{getPriorityLabel(ticket.priority)}</Badge>
      </td>
      <td className="p-4 align-top">
        <Badge className={getStatusBadgeClass(ticket.status)}>{getStatusLabel(ticket.status)}</Badge>
      </td>
      <td className="p-4 align-top text-sm text-slate-600">{formatTicketDate(ticket.createdAt)}</td>
    </>
  );
}
