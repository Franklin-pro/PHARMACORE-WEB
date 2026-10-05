import { CreateMedicineData, CreateMedicineVariables, RequestSuppliesData, RequestSuppliesVariables, ListInventoryWithMedicinesData, UpdateStockSettingData, UpdateStockSettingVariables } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useCreateMedicine(options?: useDataConnectMutationOptions<CreateMedicineData, FirebaseError, CreateMedicineVariables>): UseDataConnectMutationResult<CreateMedicineData, CreateMedicineVariables>;
export function useCreateMedicine(dc: DataConnect, options?: useDataConnectMutationOptions<CreateMedicineData, FirebaseError, CreateMedicineVariables>): UseDataConnectMutationResult<CreateMedicineData, CreateMedicineVariables>;

export function useRequestSupplies(options?: useDataConnectMutationOptions<RequestSuppliesData, FirebaseError, RequestSuppliesVariables>): UseDataConnectMutationResult<RequestSuppliesData, RequestSuppliesVariables>;
export function useRequestSupplies(dc: DataConnect, options?: useDataConnectMutationOptions<RequestSuppliesData, FirebaseError, RequestSuppliesVariables>): UseDataConnectMutationResult<RequestSuppliesData, RequestSuppliesVariables>;

export function useListInventoryWithMedicines(options?: useDataConnectQueryOptions<ListInventoryWithMedicinesData>): UseDataConnectQueryResult<ListInventoryWithMedicinesData, undefined>;
export function useListInventoryWithMedicines(dc: DataConnect, options?: useDataConnectQueryOptions<ListInventoryWithMedicinesData>): UseDataConnectQueryResult<ListInventoryWithMedicinesData, undefined>;

export function useUpdateStockSetting(options?: useDataConnectMutationOptions<UpdateStockSettingData, FirebaseError, UpdateStockSettingVariables>): UseDataConnectMutationResult<UpdateStockSettingData, UpdateStockSettingVariables>;
export function useUpdateStockSetting(dc: DataConnect, options?: useDataConnectMutationOptions<UpdateStockSettingData, FirebaseError, UpdateStockSettingVariables>): UseDataConnectMutationResult<UpdateStockSettingData, UpdateStockSettingVariables>;
