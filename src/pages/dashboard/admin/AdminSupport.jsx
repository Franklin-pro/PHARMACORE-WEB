import { useEffect, useMemo, useState } from 'react';
import { Filter, Search, ShieldCheck, Sparkles, Ticket, Wrench } from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '../../../components/ui/table';
import TicketRow from '../../../components/support/TicketRow';
import { PRIORITY_OPTIONS, STATUS_OPTIONS, TICKET_TYPES } from '../../../components/support/supportData';
import supportService from '../../../services/support.service';
import { toast } from 'sonner';

const filterOptions = [{ value: 'all', label: 'All' }];

export default function AdminSupport() {
  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState({
    type: 'all',
    status: 'all',
    priority: 'all',
    search: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [updatingTicketId, setUpdatingTicketId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadTickets = async () => {
      setIsLoading(true);

      try {
        const response = await supportService.listTickets();
        if (isMounted) {
          setTickets(response);
        }
      } catch (error) {
        console.error('Failed to load support tickets:', error);
        toast.error(error.response?.data?.detail || 'Failed to load support tickets');
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadTickets();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredTickets = useMemo(() => {
    const searchValue = filters.search.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const matchesType = filters.type === 'all' || ticket.type === filters.type;
      const matchesStatus = filters.status === 'all' || ticket.status === filters.status;
      const matchesPriority = filters.priority === 'all' || ticket.priority === filters.priority;
      const matchesSearch = !searchValue || ticket.title.toLowerCase().includes(searchValue);

      return matchesType && matchesStatus && matchesPriority && matchesSearch;
    });
  }, [filters, tickets]);

  const updateStatus = async (ticketId, status) => {
    setUpdatingTicketId(ticketId);

    try {
      const updatedTicket = await supportService.patchTicket(ticketId, { status });
      setTickets((current) =>
        current.map((ticket) => (ticket.id === ticketId ? updatedTicket : ticket))
      );
      toast.success('Ticket status updated');
    } catch (error) {
      console.error('Failed to update support ticket:', error);
      toast.error(error.response?.data?.detail || 'Failed to update ticket status');
    } finally {
      setUpdatingTicketId(null);
    }
  };

  const stats = {
    total: tickets.length,
    open: tickets.filter((ticket) => ticket.status === 'open').length,
    inProgress: tickets.filter((ticket) => ticket.status === 'in_progress').length,
    resolved: tickets.filter((ticket) => ticket.status === 'resolved').length,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
    

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="border-0 shadow-md shadow-slate-200/60">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-slate-500">All Tickets</p>
                <p className="mt-2 text-3xl font-semibold">{stats.total}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                <Ticket className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md shadow-slate-200/60">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-slate-500">Open</p>
                <p className="mt-2 text-3xl font-semibold">{stats.open}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <Wrench className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md shadow-slate-200/60">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-slate-500">In Progress</p>
                <p className="mt-2 text-3xl font-semibold">{stats.inProgress}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
                <Sparkles className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-md shadow-slate-200/60">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-slate-500">Resolved</p>
                <p className="mt-2 text-3xl font-semibold">{stats.resolved}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <ShieldCheck className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </section>

        <Card className="border-0 shadow-lg shadow-slate-200/60">
          <CardHeader>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Ticket Filters
                </CardTitle>
                <CardDescription>Search and filter support tickets across every pharmacy account.</CardDescription>
              </div>
              <div className="relative w-full lg:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <Input
                  className="pl-9"
                  placeholder="Search by title"
                  value={filters.search}
                  onChange={(event) =>
                    setFilters((current) => ({ ...current, search: event.target.value }))
                  }
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Type</label>
              <Select
                value={filters.type}
                onValueChange={(value) => setFilters((current) => ({ ...current, type: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by type" />
                </SelectTrigger>
                <SelectContent>
                  {[...filterOptions, ...TICKET_TYPES].map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Status</label>
              <Select
                value={filters.status}
                onValueChange={(value) => setFilters((current) => ({ ...current, status: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  {[...filterOptions, ...STATUS_OPTIONS].map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Priority</label>
              <Select
                value={filters.priority}
                onValueChange={(value) => setFilters((current) => ({ ...current, priority: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by priority" />
                </SelectTrigger>
                <SelectContent>
                  {[...filterOptions, ...PRIORITY_OPTIONS].map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg shadow-slate-200/60">
          <CardHeader>
            <CardTitle>All Support Tickets</CardTitle>
            <CardDescription>Status can be updated inline for faster ticket triage.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow className="hover:bg-slate-50">
                    <TableHead>Title</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead>Update Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!isLoading && filteredTickets.length === 0 ? (
                    <TableRow>
                      <td className="p-8 text-center text-sm text-slate-500" colSpan={7}>
                        No tickets match the current filters.
                      </td>
                    </TableRow>
                  ) : isLoading ? (
                    <TableRow>
                      <td className="p-8 text-center text-sm text-slate-500" colSpan={7}>
                        Loading support tickets...
                      </td>
                    </TableRow>
                  ) : (
                    filteredTickets.map((ticket) => (
                      <TableRow key={ticket.id}>
                        <TicketRow ticket={ticket} />
                        <td className="p-4 align-top">
                          <Select
                            value={ticket.status}
                            onValueChange={(value) => updateStatus(ticket.id, value)}
                            disabled={updatingTicketId === ticket.id}
                          >
                            <SelectTrigger className="min-w-[160px]">
                              <SelectValue placeholder="Update status" />
                            </SelectTrigger>
                            <SelectContent>
                              {STATUS_OPTIONS.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  {option.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
