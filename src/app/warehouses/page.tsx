'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

type AddressType = 'primary' | 'secondary' | 'warehouse';

interface WarehouseProviders {
  shiprocket?: { pickupLocationCode?: string; pickupId?: string };
  delhivery?: { warehouseName?: string; warehouseId?: string };
}

interface Warehouse {
  _id: string;
  label: string;
  addressType: AddressType;
  buildingNumber: string;
  streetName: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  landmark?: string;
  isDefault: boolean;
  isActive: boolean;
  providers?: WarehouseProviders;
}

interface WarehouseFormData {
  label: string;
  addressType: AddressType;
  buildingNumber: string;
  streetName: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  landmark: string;
  isDefault: boolean;
}

const EMPTY_FORM: WarehouseFormData = {
  label: '',
  addressType: 'warehouse',
  buildingNumber: '',
  streetName: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  landmark: '',
  isDefault: false,
};

function authHeaders(extra: Record<string, string> = {}) {
  const token = localStorage.getItem('vendorToken');
  return {
    Authorization: `Bearer ${token}`,
    ...extra,
  };
}

function formFromWarehouse(warehouse: Warehouse): WarehouseFormData {
  return {
    label: warehouse.label || '',
    addressType: warehouse.addressType || 'warehouse',
    buildingNumber: warehouse.buildingNumber || '',
    streetName: warehouse.streetName || '',
    city: warehouse.city || '',
    state: warehouse.state || '',
    postalCode: warehouse.postalCode || '',
    country: warehouse.country || 'India',
    landmark: warehouse.landmark || '',
    isDefault: warehouse.isDefault,
  };
}

function payloadFromForm(form: WarehouseFormData) {
  return {
    label: form.label.trim() || undefined,
    addressType: form.addressType,
    buildingNumber: form.buildingNumber.trim(),
    streetName: form.streetName.trim(),
    city: form.city.trim(),
    state: form.state.trim(),
    postalCode: form.postalCode.trim(),
    country: form.country.trim(),
    landmark: form.landmark.trim() || undefined,
    isDefault: form.isDefault,
  };
}

function WarehouseFormFields({
  formData,
  onChange,
  showDefaultToggle,
}: {
  formData: WarehouseFormData;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  showDefaultToggle: boolean;
}) {
  const fieldClass =
    'w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent';

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Label</label>
        <input
          type="text"
          name="label"
          value={formData.label}
          onChange={onChange}
          className={fieldClass}
          placeholder="e.g., Mumbai Hub"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Address Type *</label>
        <select
          name="addressType"
          value={formData.addressType}
          onChange={onChange}
          className={fieldClass}
          required
        >
          <option value="warehouse">Warehouse</option>
          <option value="primary">Primary Address</option>
          <option value="secondary">Secondary Address</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Building/House Number *</label>
        <input
          type="text"
          name="buildingNumber"
          value={formData.buildingNumber}
          onChange={onChange}
          className={fieldClass}
          placeholder="e.g., 123, A-15"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Street Name *</label>
        <input
          type="text"
          name="streetName"
          value={formData.streetName}
          onChange={onChange}
          className={fieldClass}
          placeholder="e.g., Main Street, Industrial Area"
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
          <input
            type="text"
            name="city"
            value={formData.city}
            onChange={onChange}
            className={fieldClass}
            placeholder="e.g., Mumbai"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
          <input
            type="text"
            name="state"
            value={formData.state}
            onChange={onChange}
            className={fieldClass}
            placeholder="e.g., Maharashtra"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code *</label>
          <input
            type="text"
            name="postalCode"
            value={formData.postalCode}
            onChange={onChange}
            className={fieldClass}
            placeholder="e.g., 400001"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Country *</label>
          <input
            type="text"
            name="country"
            value={formData.country}
            onChange={onChange}
            className={fieldClass}
            placeholder="e.g., India"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Landmark (Optional)</label>
        <input
          type="text"
          name="landmark"
          value={formData.landmark}
          onChange={onChange}
          className={fieldClass}
          placeholder="e.g., Near Metro Station"
        />
      </div>

      {showDefaultToggle && (
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            name="isDefault"
            checked={formData.isDefault}
            onChange={onChange}
            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
          />
          Set as default pickup
        </label>
      )}
    </div>
  );
}

function ProviderBadges({ providers }: { providers?: WarehouseProviders }) {
  const shiprocket = providers?.shiprocket;
  const delhivery = providers?.delhivery;
  if (!shiprocket && !delhivery) return null;

  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {shiprocket && (
        <span className="px-2 py-0.5 text-xs font-medium bg-sky-100 text-sky-800 rounded-full">
          Shiprocket
          {shiprocket.pickupLocationCode ? ` · ${shiprocket.pickupLocationCode}` : ''}
        </span>
      )}
      {delhivery && (
        <span className="px-2 py-0.5 text-xs font-medium bg-amber-100 text-amber-800 rounded-full">
          Delhivery
          {delhivery.warehouseName ? ` · ${delhivery.warehouseName}` : ''}
        </span>
      )}
    </div>
  );
}

export default function WarehousesPage() {
  const router = useRouter();
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState({ type: '', content: '' });
  const [formData, setFormData] = useState<WarehouseFormData>(EMPTY_FORM);
  const [editFormData, setEditFormData] = useState<WarehouseFormData>(EMPTY_FORM);

  const activeWarehouses = warehouses.filter((w) => w.isActive !== false);
  const hasWarehouses = activeWarehouses.length > 0;

  const loadWarehouses = useCallback(async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/vendor/warehouses`, {
        credentials: 'include',
        headers: authHeaders(),
      });

      const data = await response.json();
      if (response.ok) {
        setWarehouses(data.data?.warehouses || []);
      } else {
        setMessage({ type: 'error', content: data.message || 'Failed to load warehouses' });
      }
    } catch {
      setMessage({ type: 'error', content: 'An error occurred while loading warehouses' });
    }
  }, []);

  const checkSessionAndLoad = useCallback(async () => {
    try {
      const token = localStorage.getItem('vendorToken');

      if (!token) {
        router.push('/auth/signin');
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/vendor/session`, {
        credentials: 'include',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        localStorage.removeItem('vendorToken');
        router.push('/auth/signin');
        return;
      }

      await loadWarehouses();
    } catch (error) {
      console.error('Session check error:', error);
      localStorage.removeItem('vendorToken');
      router.push('/auth/signin');
    } finally {
      setIsLoading(false);
    }
  }, [router, loadWarehouses]);

  useEffect(() => {
    checkSessionAndLoad();
  }, [checkSessionAndLoad]);

  useEffect(() => {
    if (!isLoading && !hasWarehouses) {
      setShowAddForm(true);
    }
  }, [isLoading, hasWarehouses]);

  const handleFormChange = (
    setter: React.Dispatch<React.SetStateAction<WarehouseFormData>>
  ) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setter((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const resetAddForm = () => {
    setFormData(EMPTY_FORM);
    if (hasWarehouses) setShowAddForm(false);
  };

  const startEdit = (warehouse: Warehouse) => {
    setEditingId(warehouse._id);
    setEditFormData(formFromWarehouse(warehouse));
    setShowAddForm(false);
    setMessage({ type: '', content: '' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditFormData(EMPTY_FORM);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ type: '', content: '' });

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/vendor/warehouses`, {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payloadFromForm(formData)),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', content: data.message || 'Warehouse saved successfully' });
        setWarehouses(data.data?.warehouses || []);
        setFormData(EMPTY_FORM);
        setShowAddForm(false);
      } else {
        setMessage({ type: 'error', content: data.message || 'Failed to save warehouse' });
      }
    } catch {
      setMessage({ type: 'error', content: 'An error occurred while saving warehouse' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setIsSubmitting(true);
    setMessage({ type: '', content: '' });

    try {
      const payload = payloadFromForm(editFormData);
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/vendor/warehouses`, {
        method: 'PATCH',
        credentials: 'include',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          warehouseId: editingId,
          ...payload,
          ...(payload.isDefault ? { setDefault: true } : {}),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', content: data.message || 'Warehouse updated' });
        setWarehouses(data.data?.warehouses || []);
        cancelEdit();
      } else {
        setMessage({ type: 'error', content: data.message || 'Failed to update warehouse' });
      }
    } catch {
      setMessage({ type: 'error', content: 'An error occurred while updating warehouse' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSetDefault = async (warehouseId: string) => {
    setBusyId(warehouseId);
    setMessage({ type: '', content: '' });

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/vendor/warehouses`, {
        method: 'PATCH',
        credentials: 'include',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ warehouseId, setDefault: true }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', content: data.message || 'Default warehouse updated' });
        setWarehouses(data.data?.warehouses || []);
      } else {
        setMessage({ type: 'error', content: data.message || 'Failed to set default warehouse' });
      }
    } catch {
      setMessage({ type: 'error', content: 'An error occurred while setting default warehouse' });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (warehouse: Warehouse) => {
    const confirmed = window.confirm(
      `Remove “${warehouse.label || warehouse.city}”? It will be deactivated and will no longer be used for new pickups.`
    );
    if (!confirmed) return;

    setBusyId(warehouse._id);
    setMessage({ type: '', content: '' });

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/vendor/warehouses?warehouseId=${encodeURIComponent(warehouse._id)}`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: authHeaders(),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', content: data.message || 'Warehouse removed' });
        setWarehouses(data.data?.warehouses || []);
        if (editingId === warehouse._id) cancelEdit();
      } else {
        setMessage({ type: 'error', content: data.message || 'Failed to remove warehouse' });
      }
    } catch {
      setMessage({ type: 'error', content: 'An error occurred while removing warehouse' });
    } finally {
      setBusyId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading warehouses...</p>
        </div>
      </div>
    );
  }

  const addForm = (
    <div className="bg-white rounded-xl shadow border border-gray-100 overflow-hidden">
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-3 border-b border-indigo-200">
        <h3 className="text-xl font-semibold text-indigo-800">
          {hasWarehouses ? 'Add warehouse' : 'Add your first warehouse'}
        </h3>
        <p className="text-indigo-600 text-sm">
          {hasWarehouses
            ? 'Add another pickup location for order fulfillment'
            : 'Set a pickup address to start receiving orders'}
        </p>
      </div>

      <form onSubmit={handleCreate} className="p-3 sm:p-4 space-y-4">
        <WarehouseFormFields
          formData={formData}
          onChange={handleFormChange(setFormData)}
          showDefaultToggle={hasWarehouses}
        />

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 text-sm font-medium"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                <span>Saving...</span>
              </>
            ) : (
              <span>{hasWarehouses ? 'Add warehouse' : 'Save warehouse'}</span>
            )}
          </button>
          {hasWarehouses && (
            <button
              type="button"
              onClick={resetAddForm}
              className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-6xl mx-auto">
        <div className="mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-2">
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Warehouses
              </h1>
              <p className="text-gray-600 mt-1 text-sm">
                {hasWarehouses
                  ? 'Manage pickup locations for order fulfillment'
                  : 'Add a pickup location to start receiving orders'}
              </p>
            </div>
            {hasWarehouses && !showAddForm && (
              <button
                type="button"
                onClick={() => {
                  cancelEdit();
                  setShowAddForm(true);
                  setMessage({ type: '', content: '' });
                }}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg text-sm font-medium hover:from-indigo-700 hover:to-purple-700"
              >
                Add warehouse
              </button>
            )}
          </div>
        </div>

        {message.content && (
          <div
            className={`mb-4 p-3 rounded-lg shadow-sm ${
              message.type === 'success'
                ? 'bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 text-green-700'
                : 'bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 text-red-700'
            }`}
          >
            {message.content}
          </div>
        )}

        {!hasWarehouses ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div>{addForm}</div>
            <div className="bg-white rounded-xl shadow border border-gray-100 p-3 sm:p-4 flex items-center">
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-1">No warehouses yet</h3>
                <p className="text-gray-600 text-sm">
                  Add a pickup address so orders can be fulfilled from this location. You can add more warehouses and change the default anytime.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className={`grid grid-cols-1 ${showAddForm ? 'lg:grid-cols-3' : ''} gap-3`}>
            {showAddForm && <div className="lg:col-span-1">{addForm}</div>}

            <div className={showAddForm ? 'lg:col-span-2' : ''}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeWarehouses.map((warehouse) => {
                  const isEditing = editingId === warehouse._id;
                  const isBusy = busyId === warehouse._id;

                  return (
                    <div
                      key={warehouse._id}
                      className={`bg-white rounded-xl shadow border overflow-hidden ${
                        warehouse.isDefault ? 'border-indigo-200' : 'border-gray-100'
                      }`}
                    >
                      <div className="p-3 sm:p-4">
                        {isEditing ? (
                          <form onSubmit={handleUpdate} className="space-y-4">
                            <h4 className="text-xl font-semibold text-gray-900">Edit warehouse</h4>
                            <WarehouseFormFields
                              formData={editFormData}
                              onChange={handleFormChange(setEditFormData)}
                              showDefaultToggle={!warehouse.isDefault}
                            />
                            <div className="flex flex-col sm:flex-row gap-3">
                              <button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg text-sm font-medium disabled:opacity-50"
                              >
                                {isSubmitting ? 'Saving...' : 'Save changes'}
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm"
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        ) : (
                          <>
                            <div className="flex items-start justify-between gap-3 mb-2">
                              <div>
                                <h4 className="text-xl font-semibold text-gray-900">
                                  {warehouse.label || `${warehouse.city} Pickup`}
                                </h4>
                                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                  <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-800 rounded-full capitalize">
                                    {warehouse.addressType}
                                  </span>
                                  {warehouse.isDefault && (
                                    <span className="px-2 py-0.5 text-xs font-medium bg-indigo-100 text-indigo-800 rounded-full">
                                      Default
                                    </span>
                                  )}
                                  <span className="px-2 py-0.5 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                                    Active
                                  </span>
                                </div>
                                <ProviderBadges providers={warehouse.providers} />
                              </div>
                            </div>

                            <div className="text-gray-600 text-sm space-y-0.5 mb-3">
                              <p>
                                {warehouse.buildingNumber}, {warehouse.streetName}
                              </p>
                              <p>
                                {warehouse.city}, {warehouse.state} {warehouse.postalCode}
                              </p>
                              <p>{warehouse.country}</p>
                              {warehouse.landmark && (
                                <p className="text-gray-500">Near: {warehouse.landmark}</p>
                              )}
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => startEdit(warehouse)}
                                className="px-3 py-1.5 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                              >
                                Edit
                              </button>
                              {!warehouse.isDefault && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleSetDefault(warehouse._id)}
                                  className="px-3 py-1.5 text-sm border border-indigo-200 text-indigo-700 rounded-lg hover:bg-indigo-50 disabled:opacity-50"
                                >
                                  {isBusy ? 'Updating...' : 'Set as default'}
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDelete(warehouse)}
                                className="px-3 py-1.5 text-sm border border-red-200 text-red-700 rounded-lg hover:bg-red-50 disabled:opacity-50"
                              >
                                {isBusy ? 'Removing...' : 'Delete'}
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
