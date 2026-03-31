import { useEffect, useMemo, useState } from 'react';
import { BarChart3, Bug, Lightbulb, Plus, ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent } from '../../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import TicketForm from '../../../components/support/TicketForm';
import TicketList from '../../../components/support/TicketList';
import { useAuth } from '../../../hooks/useAuth';
import supportService from '../../../services/support.service';
import { toast } from 'sonner';

const summaryCards = [
  {
    key: 'total',
    label: 'My Tickets',
    icon: BarChart3,
    accent: 'bg-sky-100 text-sky-700',
  },
  {
    key: 'bug',
    label: 'Maintenance Requests',
    icon: Bug,
    accent: 'bg-rose-100 text-rose-700',
  },
  {
    key: 'feature',
    label: 'Feature Requests',
    icon: Lightbulb,
    accent: 'bg-amber-100 text-amber-700',
  },
  {
    key: 'open',
    label: 'Open Items',
    icon: ShieldCheck,
    accent: 'bg-emerald-100 text-emerald-700',
  },
];

export default function SupportCenter() {
  const { user } = useAuth();
  const createdBy =
    user?.name || user?.full_name || user?.username || user?.pharmacy_name || user?.tenant_name || 'Current User';
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isOwnedByCurrentUser = (ticket) => {
    const identifiers = [
      user?.id,
      user?.user_id,
      user?.name,
      user?.full_name,
      user?.username,
      user?.email,
    ]
      .filter(Boolean)
      .map((value) => String(value).toLowerCase());

    const createdValues = [ticket.createdById, ticket.createdBy]
      .filter(Boolean)
      .map((value) => String(value).toLowerCase());

    return identifiers.some((identifier) => createdValues.includes(identifier));
  };

  useEffect(() => {
    let isMounted = true;

    const loadTickets = async () => {
      setIsLoading(true);

      try {
        const response = await supportService.listTickets();
        const ownTickets = response.filter(isOwnedByCurrentUser);
        const resolvedTickets = ownTickets.length > 0 || response.length === 0 ? ownTickets : response;

        if (isMounted) {
          setTickets(resolvedTickets);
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
  }, [user?.email, user?.full_name, user?.id, user?.name, user?.user_id, user?.username]);

  const createTicket = async (payload) => {
    setIsSubmitting(true);

    try {
      const createdTicket = await supportService.createTicket(payload);
      setTickets((current) => [createdTicket, ...current]);
      toast.success('Support ticket created successfully');
    } catch (error) {
      console.error('Failed to create support ticket:', error);
      toast.error(error.response?.data?.detail || 'Failed to create support ticket');
    } finally {
      setIsSubmitting(false);
    }
  };

  const bugTickets = useMemo(() => tickets.filter((ticket) => ticket.type === 'bug'), [tickets]);
  const featureTickets = useMemo(() => tickets.filter((ticket) => ticket.type === 'feature'), [tickets]);

  const totals = {
    total: tickets.length,
    bug: bugTickets.length,
    feature: featureTickets.length,
    open: tickets.filter((ticket) => ticket.status !== 'resolved').length,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;

            return (
              <Card key={card.key} className="border-0 border-l-4 border-green-500 bg-slate-50 shadow-md shadow-slate-200/60">
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-sm text-slate-500">{card.label}</p>
                    <p className="mt-2 text-3xl font-semibold text-slate-900">{totals[card.key]}</p>
                  </div>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.05fr_1.35fr]">
          <TicketForm onCreateTicket={createTicket} isSubmitting={isSubmitting} />

          <Card className="border-0 bg-slate-50 shadow-md shadow-slate-200/60">
            <CardContent className="p-4 sm:p-6">
              <Tabs defaultValue="bug" className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">Your ticket history</h2>
                    <p className="text-sm text-slate-500">Switch between maintenance and feature requests.</p>
                  </div>
                  <TabsList className="grid w-full grid-cols-2 sm:w-auto">
                    <TabsTrigger value="bug">
                      <Bug className="mr-2 h-4 w-4" />
                      Maintenance Requests
                    </TabsTrigger>
                    <TabsTrigger value="feature">
                      <Plus className="mr-2 h-4 w-4" />
                      Feature Requests
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="bug" className="mt-0">
                  <TicketList
                    tickets={isLoading ? [] : bugTickets}
                    title="Maintenance Requests"
                    description="Bugs and operational issues reported by your pharmacy."
                    emptyMessage={
                      isLoading
                        ? 'Loading your maintenance requests...'
                        : 'Create a maintenance request whenever a workflow breaks or behaves unexpectedly.'
                    }
                  />
                </TabsContent>

                <TabsContent value="feature" className="mt-0">
                  <TicketList
                    tickets={isLoading ? [] : featureTickets}
                    title="Feature Requests"
                    description="Product ideas and workflow improvements suggested by your team."
                    emptyMessage={
                      isLoading
                        ? 'Loading your feature requests...'
                        : 'Use feature requests for dashboards, reports, alerts, and any improvements your team would benefit from.'
                    }
                  />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </section>
      </div>
    </DashboardLayout>
  );
}
