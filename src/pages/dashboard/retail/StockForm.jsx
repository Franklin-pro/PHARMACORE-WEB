import React, { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { retailsService } from '../../../services/retails.service';

const StockForm = ({ medicines, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    medicineId: '',
    quantity: '',
    batchNumber: '',
    expiryDate: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await retailsService.addStock(formData);
      onSuccess();
    } catch (error) {
      console.error('Error adding stock:', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
      <Card className="w-96">
        <CardHeader>
          <CardTitle>Add Stock</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <select
              className="w-full p-2 border rounded"
              value={formData.medicineId}
              onChange={(e) => setFormData({...formData, medicineId: e.target.value})}
              required
            >
              <option value="">Select Medicine</option>
              {medicines.map((med) => (
                <option key={med.id} value={med.id}>{med.name}</option>
              ))}
            </select>
            <Input
              type="number"
              placeholder="Quantity to Add"
              value={formData.quantity}
              onChange={(e) => setFormData({...formData, quantity: e.target.value})}
              required
            />
            <Input
              placeholder="Batch Number"
              value={formData.batchNumber}
              onChange={(e) => setFormData({...formData, batchNumber: e.target.value})}
            />
            <Input
              type="date"
              placeholder="Expiry Date"
              value={formData.expiryDate}
              onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
              required
            />
            <div className="flex gap-2">
              <Button type="submit">Add Stock</Button>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default StockForm;