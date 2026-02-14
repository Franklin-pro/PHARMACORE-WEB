import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Checkbox } from '../ui/checkbox';
import { Badge } from '../ui/badge';
import { X, Plus, Search, AlertCircle, Package, Clock, DollarSign } from 'lucide-react';
import { useCurrency } from '../../hooks/useCurrency';
import { toast } from 'sonner';
import { Separator } from '../ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

export const MultiMedicineRequest = ({ availableMedicines, onSubmit, onCancel }) => {
  const { formatCurrency } = useCurrency();
  const [selectedMedicines, setSelectedMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [reason, setReason] = useState('');

  const filteredMedicines = availableMedicines.filter(medicine =>
    medicine.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    medicine.generic_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleMedicineSelect = (medicine, isChecked) => {
    if (isChecked) {
      setSelectedMedicines(prev => [...prev, { 
        ...medicine, 
        requestedQuantity: 1,
        unitPrice: parseFloat(medicine.selling_price || medicine.price || 0)
      }]);
    } else {
      setSelectedMedicines(prev => prev.filter(m => m.id !== medicine.id));
    }
  };

  const updateQuantity = (medicineId, quantity) => {
    const medicine = availableMedicines.find(m => m.id === medicineId);
    const requestedQty = parseInt(quantity) || 1;
    
    if (medicine && requestedQty > medicine.quantity) {
      toast.error(`Cannot request ${requestedQty} units. Only ${medicine.quantity} available in stock.`);
      return;
    }
    
    setSelectedMedicines(prev =>
      prev.map(m => m.id === medicineId ? { ...m, requestedQuantity: requestedQty } : m)
    );
  };

  const removeSelected = (medicineId) => {
    setSelectedMedicines(prev => prev.filter(m => m.id !== medicineId));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedMedicines.length === 0) {
      toast.error('Please select at least one medicine');
      return;
    }
    
    onSubmit({
      medicines: selectedMedicines.map(m => ({
        medicineId: m.id,
        quantity: m.requestedQuantity,
        unitPrice: parseFloat(m.unitPrice || 0)
      })),
      priority,
      notes: reason || `${priority} priority request`
    });
  };

  const totalValue = selectedMedicines.reduce(
    (sum, m) => sum + (m.requestedQuantity * parseFloat(m.unitPrice || 0)), 
    0
  );

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH': return 'text-red-600 bg-red-50 border-red-200';
      case 'MEDIUM': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'LOW': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'HIGH': return '🔴';
      case 'MEDIUM': return '🟡';
      case 'LOW': return '🟢';
      default: return '⚪';
    }
  };

  return (
    <Card className="border border-gray-200 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-semibold text-gray-900">Medicine Request Form</CardTitle>
            <CardDescription className="text-gray-500 mt-1">
              Select multiple medicines from inventory to request
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Package className="h-5 w-5 text-blue-600" />
            <Badge variant="outline" className="font-normal">
              {availableMedicines.length} available
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <Separator />
      
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Search Section */}
          <div className="space-y-2">
            <Label htmlFor="search-medicine" className="text-sm font-medium text-gray-700">
              Search Medicines
            </Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="search-medicine"
                placeholder="Search by medicine name or generic name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Medicine Selection Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium text-gray-700">
                Available Medicines
              </Label>
              <span className="text-xs text-gray-500">
                {filteredMedicines.length} results
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-72 overflow-y-auto p-1">
              {filteredMedicines.map((medicine) => {
                const isSelected = selectedMedicines.some(m => m.id === medicine.id);
                return (
                  <div
                    key={medicine.id}
                    className={`p-3 border rounded-lg transition-all duration-200 ${
                      isSelected 
                        ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' 
                        : 'border-gray-200 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={(checked) => handleMedicineSelect(medicine, checked)}
                          className="mt-0.5"
                        />
                        <div className="space-y-1">
                          <div className="font-medium text-gray-900">{medicine.name}</div>
                          <div className="text-sm text-gray-500">{medicine.generic_name}</div>
                          <div className="flex items-center space-x-3 text-xs">
                            <span className={`px-2 py-0.5 rounded-full ${
                              medicine.quantity > 20 
                                ? 'bg-green-100 text-green-800' 
                                : medicine.quantity > 5 
                                ? 'bg-amber-100 text-amber-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              Stock: {medicine.quantity}
                            </span>
                            <span className="text-gray-600">
                              {formatCurrency(parseFloat(medicine.selling_price || 0))}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Medicines Section */}
          {selectedMedicines.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-gray-700">
                  Selected Medicines ({selectedMedicines.length})
                </Label>
                <Badge variant="secondary" className="font-normal">
                  Total: {formatCurrency(totalValue)}
                </Badge>
              </div>
              
              <div className="space-y-3">
                {selectedMedicines.map((medicine) => (
                  <div
                    key={medicine.id}
                    className="flex items-center justify-between p-3 bg-blue-50 border border-blue-100 rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="font-medium">
                          {medicine.name}
                        </Badge>
                        <span className="text-sm text-gray-600">
                          {formatCurrency(parseFloat(medicine.unitPrice || 0))} each
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-gray-500">
                        Max available: {medicine.quantity} units
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-2">
                        <Input
                          type="number"
                          min="1"
                          max={medicine.quantity}
                          value={medicine.requestedQuantity}
                          onChange={(e) => updateQuantity(medicine.id, e.target.value)}
                          className="w-20 h-9 text-center border-gray-300"
                        />
                        <span className="text-sm text-gray-600">units</span>
                      </div>
                      
                      <div className="w-32 text-right">
                        <div className="font-medium text-gray-900">
                          {formatCurrency(medicine.requestedQuantity * parseFloat(medicine.unitPrice || 0))}
                        </div>
                        <div className="text-xs text-gray-500">
                          {medicine.requestedQuantity} × {formatCurrency(parseFloat(medicine.unitPrice || 0))}
                        </div>
                      </div>
                      
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSelected(medicine.id)}
                        className="h-8 w-8 p-0 text-gray-400 hover:text-red-600"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Summary Card */}
              <div className="p-4 bg-gradient-to-r from-gray-50 to-blue-50 border border-gray-200 rounded-lg">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <div className="text-xs text-gray-500">Total Items</div>
                    <div className="text-xl font-semibold text-gray-900">
                      {selectedMedicines.length}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-gray-500">Total Quantity</div>
                    <div className="text-xl font-semibold text-gray-900">
                      {selectedMedicines.reduce((sum, m) => sum + m.requestedQuantity, 0)}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-gray-500">Priority</div>
                    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(priority)}`}>
                      {getPriorityIcon(priority)} {priority}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-gray-500">Total Value</div>
                    <div className="text-2xl font-bold text-gray-900">
                      {formatCurrency(totalValue)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Request Details */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4" />
                    <span>Priority Level</span>
                  </div>
                </Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger className="border-gray-300">
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">
                      <div className="flex items-center space-x-2">
                        <div className="h-2 w-2 rounded-full bg-green-500" />
                        <span>Low Priority</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="MEDIUM">
                      <div className="flex items-center space-x-2">
                        <div className="h-2 w-2 rounded-full bg-amber-500" />
                        <span>Medium Priority</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="HIGH">
                      <div className="flex items-center space-x-2">
                        <div className="h-2 w-2 rounded-full bg-red-500" />
                        <span>High Priority</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="reason" className="text-sm font-medium text-gray-700">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="h-4 w-4" />
                    <span>Request Reason</span>
                  </div>
                </Label>
                <Input
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g., Ward restocking, emergency request, etc."
                  className="border-gray-300"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <Separator />
          
          <div className="flex items-center justify-between pt-2">
            <div className="text-sm text-gray-500">
              {selectedMedicines.length === 0 ? (
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-4 w-4" />
                  <span>Select medicines to continue</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <span>Ready to submit request for {selectedMedicines.length} medicine{selectedMedicines.length !== 1 ? 's' : ''}</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="border-gray-300 hover:bg-gray-50"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={selectedMedicines.length === 0}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6"
              >
                <Plus className="h-4 w-4 mr-2" />
                Submit Request
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};