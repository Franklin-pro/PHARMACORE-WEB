import React, { useState, useEffect } from 'react';
import { RetailDashboardLayout } from '../../../components/layout/RetailDashboardLayout';
import { retailsService } from '../../../services/retails.service';

function LowStockRetail() {
  const [lowStockData, setLowStockData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [newQuantity, setNewQuantity] = useState('');
  const [reorderNote, setReorderNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reorderSuccess, setReorderSuccess] = useState(null);

  const fetchLowStockData = async () => {
    try {
      setLoading(true);
      const response = await retailsService.getLowStock();
      // Handle both response formats
      const data = response.data || response;
      setLowStockData(data);
      setError(null);
    } catch (error) {
      console.error('Error fetching low stock data:', error);
      setError('Failed to load low stock data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateStock = async (itemId, quantity) => {
    try {
      await retailsService.updateMedicine(itemId, { quantity });
    } catch (error) {
      console.error('Error updating stock:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchLowStockData();
  }, []);

  // Open reorder modal
  const openReorderModal = (item) => {
    setSelectedItem(item);
    setNewQuantity(item.quantity.toString());
    setReorderNote('');
    setReorderSuccess(null);
    setIsModalOpen(true);
  };

  // Close reorder modal
  const closeReorderModal = () => {
    setIsModalOpen(false);
    setSelectedItem(null);
    setNewQuantity('');
    setReorderNote('');
    setIsSubmitting(false);
    setReorderSuccess(null);
  };

  // Handle reorder submission
  const handleReorderSubmit = async (e) => {
    e.preventDefault();
    
    const quantity = parseInt(newQuantity);
    if (!newQuantity || quantity < 0) {
      alert('Please enter a valid quantity');
      return;
    }

    setIsSubmitting(true);
    setReorderSuccess(null);

    try {
      // Call the updateMedicine API
      await updateStock(selectedItem.id, quantity);
      
      // Update local state
      setLowStockData(prevData => 
        prevData.map(item => 
          item.id === selectedItem.id 
            ? { ...item, quantity: quantity } 
            : item
        )
      );
      
      setReorderSuccess('Stock updated successfully!');
      
      // Close modal after success
      setTimeout(() => {
        closeReorderModal();
      }, 1500);
      
    } catch (error) {
      console.error('Error updating stock:', error);
      setReorderSuccess('Failed to update stock. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get unique categories for filter
  const categories = ['all', ...new Set(lowStockData.map(function(item) {
    return item.category;
  }))];

  // Filter data based on category and search
  const filteredData = lowStockData.filter(function(item) {
    var matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    var matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       item.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Get stock level status
  function getStockStatus(quantity) {
    if (quantity === 0) {
      return { label: 'Out of Stock', color: 'bg-red-100 text-red-800 border-red-200' };
    }
    if (quantity <= 5) {
      return { label: 'Critical', color: 'bg-orange-100 text-orange-800 border-orange-200' };
    }
    if (quantity <= 10) {
      return { label: 'Low', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' };
    }
    return { label: 'In Stock', color: 'bg-green-100 text-green-800 border-green-200' };
  }

  // Get progress bar color
  function getProgressColor(quantity) {
    if (quantity === 0) return 'bg-red-600';
    if (quantity <= 5) return 'bg-orange-500';
    if (quantity <= 10) return 'bg-yellow-500';
    return 'bg-green-500';
  }

  // Calculate stock percentage (assuming max stock is 50 for visualization)
  function getStockPercentage(quantity) {
    var maxStock = 50;
    return Math.min((quantity / maxStock) * 100, 100);
  }

  // Count statistics
  var totalItems = lowStockData.length;
  var outOfStock = lowStockData.filter(function(item) {
    return item.quantity === 0;
  }).length;
  var criticalStock = lowStockData.filter(function(item) {
    return item.quantity > 0 && item.quantity <= 5;
  }).length;
  var lowStockCount = lowStockData.filter(function(item) {
    return item.quantity > 5 && item.quantity <= 10;
  }).length;

  if (loading) {
    return (
      <RetailDashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading low stock data...</p>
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
            onClick={fetchLowStockData}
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
            <h1 className="text-2xl font-bold text-gray-900">Low Stock Monitor</h1>
            <p className="text-sm text-gray-500 mt-1">
              {totalItems} items with low or critical stock levels
            </p>
          </div>
          <button
            onClick={fetchLowStockData}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Total Items</p>
            <p className="text-2xl font-bold text-gray-900">{totalItems}</p>
          </div>
          <div className="bg-white rounded-xl border border-red-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Out of Stock</p>
            <p className="text-2xl font-bold text-red-600">{outOfStock}</p>
          </div>
          <div className="bg-white rounded-xl border border-orange-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Critical (&le;5)</p>
            <p className="text-2xl font-bold text-orange-600">{criticalStock}</p>
          </div>
          <div className="bg-white rounded-xl border border-yellow-200 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Low (&lt;10)</p>
            <p className="text-2xl font-bold text-yellow-600">{lowStockCount}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by name or category..."
              value={searchTerm}
              onChange={function(e) { setSearchTerm(e.target.value); }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map(function(category) {
              return (
                <button
                  key={category}
                  onClick={function() { setSelectedCategory(category); }}
                  className={'px-4 py-2 rounded-lg whitespace-nowrap transition-colors ' + (
                    selectedCategory === category
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  )}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Items Grid */}
        {filteredData.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <p className="text-gray-500">No items match your filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredData.map(function(item) {
              var status = getStockStatus(item.quantity);
              var percentage = getStockPercentage(item.quantity);
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">{item.name}</h3>
                      <p className="text-sm text-gray-500">{item.category}</p>
                    </div>
                    <span className={'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ' + status.color}>
                      {status.label}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Current Stock</span>
                      <span className={'font-medium ' + (
                        item.quantity === 0 ? 'text-red-600' :
                        item.quantity <= 5 ? 'text-orange-600' :
                        item.quantity <= 10 ? 'text-yellow-600' :
                        'text-green-600'
                      )}>
                        {item.quantity} units
                      </span>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div
                        className={'h-2.5 rounded-full transition-all duration-500 ' + getProgressColor(item.quantity)}
                        style={{ width: percentage + '%' }}
                      ></div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button 
                        onClick={function() { openReorderModal(item); }}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
                      >
                        Reorder
                      </button>
                      <span className="mx-2 text-gray-300">|</span>
                      <button className="text-sm text-gray-600 hover:text-gray-800 transition-colors">
                        History
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reorder Modal */}
      {isModalOpen && selectedItem && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            {/* Background overlay */}
            <div 
              className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
              onClick={closeReorderModal}
            ></div>

            {/* Modal panel */}
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleReorderSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="sm:flex sm:items-start">
                    <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                      <h3 className="text-lg leading-6 font-semibold text-gray-900">
                        Reorder Stock
                      </h3>
                      
                      <div className="mt-4">
                        <div className="bg-gray-50 rounded-lg p-4 mb-4">
                          <p className="text-sm text-gray-600">Item Details</p>
                          <p className="font-medium text-gray-900">{selectedItem.name}</p>
                          <p className="text-sm text-gray-500">{selectedItem.category}</p>
                          <p className="text-sm mt-1">
                            Current Stock: 
                            <span className={'font-medium ml-1 ' + (
                              selectedItem.quantity === 0 ? 'text-red-600' :
                              selectedItem.quantity <= 5 ? 'text-orange-600' :
                              selectedItem.quantity <= 10 ? 'text-yellow-600' :
                              'text-green-600'
                            )}>
                              {selectedItem.quantity} units
                            </span>
                          </p>
                        </div>

                        <div className="mb-4">
                          <label htmlFor="newQuantity" className="block text-sm font-medium text-gray-700 mb-1">
                            New Quantity *
                          </label>
                          <input
                            type="number"
                            id="newQuantity"
                            min="0"
                            value={newQuantity}
                            onChange={function(e) { setNewQuantity(e.target.value); }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Enter new quantity"
                            required
                          />
                        </div>

                        <div className="mb-4">
                          <label htmlFor="reorderNote" className="block text-sm font-medium text-gray-700 mb-1">
                            Notes (Optional)
                          </label>
                          <textarea
                            id="reorderNote"
                            value={reorderNote}
                            onChange={function(e) { setReorderNote(e.target.value); }}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Add any notes about this reorder..."
                            rows="3"
                          ></textarea>
                        </div>

                        {reorderSuccess && (
                          <div className={'p-3 rounded-lg mb-4 ' + (
                            reorderSuccess.includes('successfully') 
                              ? 'bg-green-50 text-green-800 border border-green-200' 
                              : 'bg-red-50 text-red-800 border border-red-200'
                          )}>
                            {reorderSuccess}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={'w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white sm:ml-3 sm:w-auto sm:text-sm ' + (
                      isSubmitting 
                        ? 'bg-blue-400 cursor-not-allowed' 
                        : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                    )}
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Updating...
                      </>
                    ) : (
                      'Update Stock'
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={closeReorderModal}
                    className="mt-3 w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </RetailDashboardLayout>
  );
}

export default LowStockRetail;