import { useEffect, useState } from 'react';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Textarea } from '../../../components/ui/textarea';
import { Badge } from '../../../components/ui/badge';
import { Switch } from '../../../components/ui/switch';
import { Label } from '../../../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import superAdminService from '../../../services/superAdmin.service';

export const PlansPage = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [form, setForm] = useState({
    code: '',
    name: '',
    description: '',
    price: 0,
    business_type: 'BOTH',
    max_users: 1,
    max_branches: 1,
    features: {
      expiry_alerts: false,
      advanced_reports: false,
      priority_support: false,
      sales_management: false,
      inventory_management: false,
      multi_branch_support: false,
      collaborative_retail_orders: false
    }
  });

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    setLoading(true);
    try {
      const res = await superAdminService.listPlans();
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
    setForm({
      code: '',
      name: '',
      description: '',
      price: 0,
      business_type: 'BOTH',
      max_users: 1,
      max_branches: 1,
      features: {
        expiry_alerts: false,
        advanced_reports: false,
        priority_support: false,
        sales_management: false,
        inventory_management: false,
        multi_branch_support: false,
        collaborative_retail_orders: false
      }
    });
    setShowDialog(true);
  };

  const editPlan = (p) => {
    setEditing(p.id);
    setForm({
      code: p.code || '',
      name: p.name,
      description: p.description || '',
      price: parseFloat(p.price),
      business_type: p.business_type,
      max_users: p.max_users,
      max_branches: p.max_branches,
      features: {
        expiry_alerts: p.features?.expiry_alerts || false,
        advanced_reports: p.features?.advanced_reports || false,
        priority_support: p.features?.priority_support || false,
        sales_management: p.features?.sales_management || false,
        inventory_management: p.features?.inventory_management || false,
        multi_branch_support: p.features?.multi_branch_support || false,
        collaborative_retail_orders: p.features?.collaborative_retail_orders || false
      }
    });
    setShowDialog(true);
  };

  const viewDetails = (plan) => {
    setSelectedPlan(plan);
  };

  const savePlan = async () => {
    try {
      if (editing) {
        await superAdminService.updatePlan(editing, form);
      } else {
        await superAdminService.createPlan(form);
      }
      await loadPlans();
      setShowDialog(false);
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

  const FeatureToggle = ({ label, checked, onChange }) => (
    <div className="flex items-center justify-between">
      <Label className="text-sm">{label}</Label>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Plan Management</h1>
          <Button onClick={startCreate}>Create New Plan</Button>
        </div>

        {loading ? (
          <Card>
            <CardContent className="py-8">
              <div className="text-center">Loading plans...</div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Array.isArray(plans) && plans.length > 0 ? plans.map(plan => (
              <Card key={plan.id} className="relative">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-2xl">{plan.name}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">{plan.code}</p>
                    </div>
                    <Badge variant={plan.is_active ? "default" : "secondary"}>
                      {plan.is_active ? "Active" : "Disabled"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-3xl font-bold">RWF {parseFloat(plan.price).toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground mt-2">{plan.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{plan.business_type}</Badge>
                    </div>
                    <div>👥 {plan.max_users} users max</div>
                    <div>🏢 {plan.max_branches} branches max</div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">Features:</h4>
                    <div className="grid grid-cols-2 gap-1 text-sm">
                      {plan.features?.expiry_alerts && <div className="flex items-center gap-1">✅ Expiry Alerts</div>}
                      {plan.features?.advanced_reports && <div className="flex items-center gap-1">📊 Advanced Reports</div>}
                      {plan.features?.priority_support && <div className="flex items-center gap-1">⭐ Priority Support</div>}
                      {plan.features?.sales_management && <div className="flex items-center gap-1">💰 Sales Management</div>}
                      {plan.features?.inventory_management && <div className="flex items-center gap-1">📦 Inventory Management</div>}
                      {plan.features?.multi_branch_support && <div className="flex items-center gap-1">🏪 Multi-branch Support</div>}
                      {plan.features?.collaborative_retail_orders && <div className="flex items-center gap-1">🤝 Collaborative Orders</div>}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button variant="outline" size="sm" onClick={() => viewDetails(plan)}>
                      View Details
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => editPlan(plan)}>
                      Edit
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => disablePlan(plan)}>
                      Disable
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )) : (
              <Card>
                <CardContent className="py-8">
                  <div className="text-center text-muted-foreground">
                    No plans available. Create your first plan!
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Create/Edit Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? 'Edit Plan' : 'Create New Plan'}</DialogTitle>
              <DialogDescription>
                Configure the plan details and features below.
              </DialogDescription>
            </DialogHeader>

            <Tabs defaultValue="basic" className="mt-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Basic Info</TabsTrigger>
                <TabsTrigger value="limits">Limits</TabsTrigger>
                <TabsTrigger value="features">Features</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4 mt-4">
                <div>
                  <Label>Plan Code *</Label>
                  <Input
                    placeholder="e.g., starter, growth, enterprise"
                    value={form.code}
                    onChange={e => setForm(f => ({ ...f, code: e.target.value.toLowerCase().replace(/\s+/g, '_') }))}
                  />
                </div>
                <div>
                  <Label>Plan Name *</Label>
                  <Input
                    placeholder="e.g., Starter Plan"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    placeholder="Describe what this plan offers..."
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Price (RWF) *</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={form.price}
                    onChange={e => setForm(f => ({ ...f, price: Number(e.target.value) }))}
                  />
                </div>
                <div>
                  <Label>Business Type *</Label>
                  <select
                    className="w-full border rounded-md px-3 py-2"
                    value={form.business_type}
                    onChange={e => setForm(f => ({ ...f, business_type: e.target.value }))}
                  >
                    <option value="RETAIL">Retail Only</option>
                    <option value="WHOLESALE">Wholesale Only</option>
                    <option value="BOTH">Both Retail & Wholesale</option>
                  </select>
                </div>
              </TabsContent>

              <TabsContent value="limits" className="space-y-4 mt-4">
                <div>
                  <Label>Maximum Users</Label>
                  <Input
                    type="number"
                    min="1"
                    value={form.max_users}
                    onChange={e => setForm(f => ({ ...f, max_users: Number(e.target.value) }))}
                  />
                </div>
                <div>
                  <Label>Maximum Branches</Label>
                  <Input
                    type="number"
                    min="1"
                    value={form.max_branches}
                    onChange={e => setForm(f => ({ ...f, max_branches: Number(e.target.value) }))}
                  />
                </div>
              </TabsContent>

              <TabsContent value="features" className="space-y-3 mt-4">
                <FeatureToggle
                  label="Expiry Alerts"
                  checked={form.features.expiry_alerts}
                  onChange={(checked) => setForm(f => ({ ...f, features: { ...f.features, expiry_alerts: checked } }))}
                />
                <FeatureToggle
                  label="Advanced Reports"
                  checked={form.features.advanced_reports}
                  onChange={(checked) => setForm(f => ({ ...f, features: { ...f.features, advanced_reports: checked } }))}
                />
                <FeatureToggle
                  label="Priority Support"
                  checked={form.features.priority_support}
                  onChange={(checked) => setForm(f => ({ ...f, features: { ...f.features, priority_support: checked } }))}
                />
                <FeatureToggle
                  label="Sales Management"
                  checked={form.features.sales_management}
                  onChange={(checked) => setForm(f => ({ ...f, features: { ...f.features, sales_management: checked } }))}
                />
                <FeatureToggle
                  label="Inventory Management"
                  checked={form.features.inventory_management}
                  onChange={(checked) => setForm(f => ({ ...f, features: { ...f.features, inventory_management: checked } }))}
                />
                <FeatureToggle
                  label="Multi-branch Support"
                  checked={form.features.multi_branch_support}
                  onChange={(checked) => setForm(f => ({ ...f, features: { ...f.features, multi_branch_support: checked } }))}
                />
                <FeatureToggle
                  label="Collaborative Retail Orders"
                  checked={form.features.collaborative_retail_orders}
                  onChange={(checked) => setForm(f => ({ ...f, features: { ...f.features, collaborative_retail_orders: checked } }))}
                />
              </TabsContent>
            </Tabs>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDialog(false)}>
                Cancel
              </Button>
              <Button onClick={savePlan}>
                {editing ? 'Save Changes' : 'Create Plan'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Details Dialog */}
        <Dialog open={!!selectedPlan} onOpenChange={() => setSelectedPlan(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Plan Details: {selectedPlan?.name}</DialogTitle>
            </DialogHeader>
            {selectedPlan && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Code</Label>
                    <p className="text-sm font-mono">{selectedPlan.code}</p>
                  </div>
                  <div>
                    <Label>Status</Label>
                    <Badge variant={selectedPlan.is_active ? "default" : "secondary"} className="mt-1">
                      {selectedPlan.is_active ? "Active" : "Disabled"}
                    </Badge>
                  </div>
                  <div>
                    <Label>Price</Label>
                    <p className="text-lg font-bold">RWF {parseFloat(selectedPlan.price).toLocaleString()}</p>
                  </div>
                  <div>
                    <Label>Business Type</Label>
                    <p>{selectedPlan.business_type}</p>
                  </div>
                  <div>
                    <Label>Max Users</Label>
                    <p>{selectedPlan.max_users}</p>
                  </div>
                  <div>
                    <Label>Max Branches</Label>
                    <p>{selectedPlan.max_branches}</p>
                  </div>
                </div>
                
                <div>
                  <Label>Description</Label>
                  <p className="text-sm text-muted-foreground">{selectedPlan.description || 'No description provided'}</p>
                </div>

                <div>
                  <Label>Features</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {Object.entries(selectedPlan.features || {}).map(([key, value]) => (
                      value && (
                        <div key={key} className="flex items-center gap-2 text-sm">
                          <Badge variant="outline" className="capitalize">
                            {key.replace(/_/g, ' ')}
                          </Badge>
                        </div>
                      )
                    ))}
                  </div>
                </div>

                <div className="text-xs text-muted-foreground pt-4 border-t">
                  <p>Created: {new Date(selectedPlan.createdAt).toLocaleString()}</p>
                  <p>Last Updated: {new Date(selectedPlan.updatedAt).toLocaleString()}</p>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setSelectedPlan(null)}>Close</Button>
                  <Button onClick={() => {
                    setSelectedPlan(null);
                    editPlan(selectedPlan);
                  }}>Edit Plan</Button>
                </DialogFooter>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default PlansPage;