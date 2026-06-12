import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise, DataConnectSettings } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;
export const dataConnectSettings: DataConnectSettings;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface CreateMedicineData {
  medicine_insert: Medicine_Key;
}

export interface CreateMedicineVariables {
  name: string;
  category: string;
  unit: string;
}

export interface InventoryItem_Key {
  id: UUIDString;
  __typename?: 'InventoryItem_Key';
}

export interface ListInventoryWithMedicinesData {
  inventoryItems: ({
    quantity: number;
    expirationDate: DateString;
    status: string;
    medicine: {
      name: string;
      manufacturer?: string | null;
    };
  })[];
}

export interface Medicine_Key {
  id: UUIDString;
  __typename?: 'Medicine_Key';
}

export interface ReportLog_Key {
  id: UUIDString;
  __typename?: 'ReportLog_Key';
}

export interface RequestSuppliesData {
  supplyRequest_insert: SupplyRequest_Key;
}

export interface RequestSuppliesVariables {
  medicineId: UUIDString;
  quantity: number;
}

export interface StockSetting_Key {
  id: UUIDString;
  __typename?: 'StockSetting_Key';
}

export interface SupplyRequest_Key {
  id: UUIDString;
  __typename?: 'SupplyRequest_Key';
}

export interface UpdateStockSettingData {
  stockSetting_update?: StockSetting_Key | null;
}

export interface UpdateStockSettingVariables {
  id: UUIDString;
  threshold: number;
}

export interface UserPreferences_Key {
  id: UUIDString;
  __typename?: 'UserPreferences_Key';
}

interface CreateMedicineRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateMedicineVariables): MutationRef<CreateMedicineData, CreateMedicineVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateMedicineVariables): MutationRef<CreateMedicineData, CreateMedicineVariables>;
  operationName: string;
}
export const createMedicineRef: CreateMedicineRef;

export function createMedicine(vars: CreateMedicineVariables): MutationPromise<CreateMedicineData, CreateMedicineVariables>;
export function createMedicine(dc: DataConnect, vars: CreateMedicineVariables): MutationPromise<CreateMedicineData, CreateMedicineVariables>;

interface RequestSuppliesRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: RequestSuppliesVariables): MutationRef<RequestSuppliesData, RequestSuppliesVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: RequestSuppliesVariables): MutationRef<RequestSuppliesData, RequestSuppliesVariables>;
  operationName: string;
}
export const requestSuppliesRef: RequestSuppliesRef;

export function requestSupplies(vars: RequestSuppliesVariables): MutationPromise<RequestSuppliesData, RequestSuppliesVariables>;
export function requestSupplies(dc: DataConnect, vars: RequestSuppliesVariables): MutationPromise<RequestSuppliesData, RequestSuppliesVariables>;

interface ListInventoryWithMedicinesRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListInventoryWithMedicinesData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListInventoryWithMedicinesData, undefined>;
  operationName: string;
}
export const listInventoryWithMedicinesRef: ListInventoryWithMedicinesRef;

export function listInventoryWithMedicines(options?: ExecuteQueryOptions): QueryPromise<ListInventoryWithMedicinesData, undefined>;
export function listInventoryWithMedicines(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListInventoryWithMedicinesData, undefined>;

interface UpdateStockSettingRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateStockSettingVariables): MutationRef<UpdateStockSettingData, UpdateStockSettingVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateStockSettingVariables): MutationRef<UpdateStockSettingData, UpdateStockSettingVariables>;
  operationName: string;
}
export const updateStockSettingRef: UpdateStockSettingRef;

export function updateStockSetting(vars: UpdateStockSettingVariables): MutationPromise<UpdateStockSettingData, UpdateStockSettingVariables>;
export function updateStockSetting(dc: DataConnect, vars: UpdateStockSettingVariables): MutationPromise<UpdateStockSettingData, UpdateStockSettingVariables>;

