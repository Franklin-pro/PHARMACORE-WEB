import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import superAdminService from '../../../services/superAdmin.service';

export const PlansPage = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', price: 0, business_type: 'BOTH', max_users: 1, max_branches: 1, features: {} });

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    setLoading(true);
    try {
      const res = await superAdminService.listPlans();
      // Handle response structure: res.data.data or res.data
      const plansData = res.data?.data || res.data || [];
      setPlans(Array.isArray(plansData) ? plansData : []);
    } catch (err) {
      console.error(err);
      setPlans([]);
    } finally {
      setLoading(false);
    }
  };

  const startCreate = () => {
    setEditing(null);
    setForm({ name: '', price: 0, business_type: 'BOTH', max_users: 1, max_branches: 1, features: {} });
  };

  const editPlan = (p) => {
    setEditing(p.id);
    setForm({ name: p.name, price: p.price, business_type: p.business_type, max_users: p.max_users, max_branches: p.max_branches, features: p.features || {} });
  };

  const savePlan = async () => {
    try {
      if (editing) {
        await superAdminService.updatePlan(editing, form);
      } else {
        await superAdminService.createPlan(form);
      }
      await loadPlans();
      setEditing(null);
    } catch (err) {
      console.error(err);
      alert('Failed to save plan');
    }
  };

  const disablePlan = async (p) => {
    if (!window.confirm('Disable this plan?')) return;
    try {
      await superAdminService.disablePlan(p.id);
      await loadPlans();
    } catch (err) {
      console.error(err);
      alert('Failed to disable');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Plan Management</h1>

        <Card>
          <CardHeader>
            <CardTitle>Plans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <Button onClick={startCreate}>Create Plan</Button>
            </div>

            {loading ? <div>Loading plans...</div> : (
              <div className="space-y-4">
                {Array.isArray(plans) && plans.length > 0 ? plans.map(p => (
                  <div key={p.id} className="p-3 border rounded flex justify-between items-center">
                    <div>
                      <div className="font-bold">{p.name} — RWF {p.price}</div>
                      <div className="text-sm text-muted-foreground">{p.business_type} • {p.max_users} users • {p.max_branches} branches</div>
                    </div>
                    <div className="space-x-2">
                      <Button size="sm" onClick={() => editPlan(p)}>Edit</Button>
                      <Button size="sm" onClick={() => disablePlan(p)}>Disable</Button>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-4 text-muted-foreground">
                    No plans available
                  </div>
                )}

                <div>
                  <h3 className="font-semibold">Edit / Create</h3>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <Input placeholder="Name" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} />
                    <Input placeholder="Price" type="number" value={form.price} onChange={e => setForm(f => ({...f, price: Number(e.target.value)}))} />
                    <Input placeholder="Business Type" value={form.business_type} onChange={e => setForm(f => ({...f, business_type: e.target.value}))} />
                    <Input placeholder="Max Users" type="number" value={form.max_users} onChange={e => setForm(f => ({...f, max_users: Number(e.target.value)}))} />
                    <Input placeholder="Max Branches" type="number" value={form.max_branches} onChange={e => setForm(f => ({...f, max_branches: Number(e.target.value)}))} />
                  </div>
                  <div className="mt-2 space-x-2">
                    <Button onClick={savePlan}>{editing ? 'Save' : 'Create'}</Button>
                    <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default PlansPage;
