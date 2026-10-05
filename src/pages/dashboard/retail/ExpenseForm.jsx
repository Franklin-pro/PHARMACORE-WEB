import React, { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Label } from '../../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { retailsService } from '../../../services/retails.service';
import { Textarea } from '../../../components/ui/textarea';

const ExpenseForm = ({ onClose, onSuccess }) => {
  const defaultCategories = [
    'Rent',
    'Utilities',
    'Inventory',
    'Salaries',
    'Marketing',
    'Maintenance',
    'Insurance',
    'Taxes',
    'Shipping',
    'Office Supplies',
    'Professional Fees',
    'Other'
  ];

  const paymentMethods = [
    'Cash',
    'Credit Card',
    'Debit Card',
    'Bank Transfer',
    'Check',
    'Mobile Payment',
    'Other'
  ];

  const [formData, setFormData] = useState({
    description: '',
    category: '',
    customCategory: '',
    payment_method: '',
    customPaymentMethod: '',
    amount: '',
    expense_date: new Date().toISOString().split('T')[0]
  });
  
  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [showCustomPaymentMethod, setShowCustomPaymentMethod] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Use custom category if provided and selected, otherwise use selected category
      const finalCategory = showCustomCategory && formData.customCategory 
        ? formData.customCategory 
        : formData.category;
      
      // Use custom payment method if provided and selected, otherwise use selected payment method
      const finalPaymentMethod = showCustomPaymentMethod && formData.customPaymentMethod 
        ? formData.customPaymentMethod 
        : formData.payment_method;
      
      const expenseData = {
        ...formData,
        category: finalCategory,
        payment_method: finalPaymentMethod
      };
      
      await retailsService.createExpense(expenseData);
      onSuccess();
    } catch (error) {
      console.error('Error creating expense:', error);
    }
  };

  const handleCategoryChange = (value) => {
    if (value === 'custom') {
      setShowCustomCategory(true);
      setFormData({...formData, category: value, customCategory: ''});
    } else {
      setShowCustomCategory(false);
      setFormData({...formData, category: value});
    }
  };

  const handlePaymentMethodChange = (value) => {
    if (value === 'custom') {
      setShowCustomPaymentMethod(true);
      setFormData({...formData, payment_method: value, customPaymentMethod: ''});
    } else {
      setShowCustomPaymentMethod(false);
      setFormData({...formData, payment_method: value});
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Add Expense</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={formData.category} onValueChange={handleCategoryChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {defaultCategories.map((category) => (
                    <SelectItem key={category} value={category.toLowerCase().replace(/\s+/g, '-')}>
                      {category}
                    </SelectItem>
                  ))}
                  <SelectItem value="custom">+ Add New Category</SelectItem>
                </SelectContent>
              </Select>
              
              {showCustomCategory && (
                <Input
                  placeholder="Type new category name"
                  value={formData.customCategory}
                  onChange={(e) => setFormData({...formData, customCategory: e.target.value})}
                  required
                  className="mt-2"
                />
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment_method">Payment Method *</Label>
              <Select value={formData.payment_method} onValueChange={handlePaymentMethodChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a payment method" />
                </SelectTrigger>
                <SelectContent>
                  {paymentMethods.map((method) => (
                    <SelectItem key={method} value={method.toLowerCase().replace(/\s+/g, '-')}>
                      {method}
                    </SelectItem>
                  ))}
                  <SelectItem value="custom">+ Add New Payment Method</SelectItem>
                </SelectContent>
              </Select>
              
              {showCustomPaymentMethod && (
                <Input
                  placeholder="Type new payment method"
                  value={formData.customPaymentMethod}
                  onChange={(e) => setFormData({...formData, customPaymentMethod: e.target.value})}
                  required
                  className="mt-2"
                />
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount *</Label>
              <Input
                id="amount"
                type="number"
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => setFormData({...formData, amount: e.target.value})}
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="date">Date *</Label>
              <Input
                id="date"
                type="date"
                value={formData.expense_date}
                onChange={(e) => setFormData({...formData, expense_date: e.target.value})}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Enter expense description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                required
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button type="submit" className="flex-1">Add Expense</Button>
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ExpenseForm;