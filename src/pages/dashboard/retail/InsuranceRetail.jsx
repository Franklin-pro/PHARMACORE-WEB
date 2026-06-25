import React, { useState, useEffect } from 'react';
import { RetailDashboardLayout } from '../../../components/layout/RetailDashboardLayout';
import { retailsService } from '../../../services/retails.service';




function InsuranceRetail() {
  const [insuranceData, setInsuranceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchInsuranceData();
  }, []);

  const fetchInsuranceData = async () => {
    try {
      setLoading(true);
      const response = await retailsService.getInsuranceSales();
      const data = response.data || response;
      setInsuranceData(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching insurance data:', err);
      setError('Failed to load insurance sales data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-RW', {
      style: 'currency',
      currency: 'RWF',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString    ) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-RW', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  // Get status badge styles
  const getPaymentStatusBadge = (status) => {
    const styles = {
      PAID: 'bg-green-100 text-green-800 border-green-200',
      INSURANCE_PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      PENDING: 'bg-orange-100 text-orange-800 border-orange-200',
      OVERDUE: 'bg-red-100 text-red-800 border-red-200',
    };
    const defaultStyle = 'bg-gray-100 text-gray-800 border-gray-200';
    return styles[status] || defaultStyle;
  };

  if (loading) {
    return (
      <RetailDashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading insurance sales...</p>
          </div>
        </div>
      </RetailDashboardLayout>
    );
  }

  if (error) {
    return (
      <RetailDashboardLayout>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600">{error}</p>
          <button
            onClick={fetchInsuranceData}
            className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </RetailDashboardLayout>
    );
  }

  return (
    <RetailDashboardLayout>
      <div className="p-4 md:p-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Insurance Sales</h1>
            <p className="text-sm text-gray-500 mt-1">
              {insuranceData.length} {insuranceData.length === 1 ? 'sale' : 'sales'} found
            </p>
          </div>
          <button
            onClick={fetchInsuranceData}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Total Sales</p>
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(insuranceData.reduce((sum, sale) => sum + sale.total_amount, 0))}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Insurance Claims</p>
            <p className="text-2xl font-bold text-blue-600">
              {formatCurrency(insuranceData.reduce((sum, sale) => sum + sale.insurance_amount, 0))}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Customer Payments</p>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(insuranceData.reduce((sum, sale) => sum + sale.customer_amount, 0))}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Outstanding</p>
            <p className="text-2xl font-bold text-orange-600">
              {formatCurrency(insuranceData.reduce((sum, sale) => sum + sale.due_amount, 0))}
            </p>
          </div>
        </div>

        {/* Sales Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-4 py-3">
                    Invoice
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-4 py-3">
                    Customer
                  </th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider px-4 py-3">
                    Items
                  </th>
                  <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider px-4 py-3">
                    Total
                  </th>
                  <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider px-4 py-3">
                    Insurance
                  </th>
                  <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider px-4 py-3">
                    Customer
                  </th>
                  <th className="text-center text-xs font-medium text-gray-500 uppercase tracking-wider px-4 py-3">
                    Status
                  </th>
                  <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider px-4 py-3">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {insuranceData.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-8 text-gray-500">
                      No insurance sales found
                    </td>
                  </tr>
                ) : (
                  insuranceData.map((sale) => (
                    <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <span className="font-medium text-gray-900 text-sm">
                          {sale.invoice_number}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{sale.customer_name}</p>
                          <p className="text-xs text-gray-500">{sale.customer_phone}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-0.5">
                          {sale.SaleItems.map((item) => (
                            <span key={item.id} className="text-sm text-gray-700">
                              {item.Medicine.name} × {item.quantity}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-gray-900 text-sm">
                        {formatCurrency(sale.total_amount)}
                      </td>
                      <td className="px-4 py-3 text-right text-blue-600 font-medium text-sm">
                        {formatCurrency(sale.insurance_amount)}
                      </td>
                      <td className="px-4 py-3 text-right text-green-600 font-medium text-sm">
                        {formatCurrency(sale.customer_amount)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getPaymentStatusBadge(sale.payment_status)}`}>
                          {sale.payment_status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-gray-500">
                        {formatDate(sale.createdAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </RetailDashboardLayout>
  );
}

export default InsuranceRetail;