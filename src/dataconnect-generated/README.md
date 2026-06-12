# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `example`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

**If you're looking for the `React README`, you can find it at [`dataconnect-generated/react/README.md`](./react/README.md)**

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*ListInventoryWithMedicines*](#listinventorywithmedicines)
- [**Mutations**](#mutations)
  - [*CreateMedicine*](#createmedicine)
  - [*RequestSupplies*](#requestsupplies)
  - [*UpdateStockSetting*](#updatestocksetting)

# Accessing the connector
A connector is a collection of Queries and Mutations. One SDK is generated for each connector - this SDK is generated for the connector `example`. You can find more information about connectors in the [Data Connect documentation](https://firebase.google.com/docs/data-connect#how-does).

You can use this generated SDK by importing from the package `@dataconnect/generated` as shown below. Both CommonJS and ESM imports are supported.

You can also follow the instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#set-client).

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
```

## Connecting to the local Emulator
By default, the connector will connect to the production service.

To connect to the emulator, you can use the following code.
You can also follow the emulator instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#instrument-clients).

```typescript
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
connectDataConnectEmulator(dataConnect, 'localhost', 9399);
```

After it's initialized, you can call your Data Connect [queries](#queries) and [mutations](#mutations) from your generated SDK.

# Queries

There are two ways to execute a Data Connect Query using the generated Web SDK:
- Using a Query Reference function, which returns a `QueryRef`
  - The `QueryRef` can be used as an argument to `executeQuery()`, which will execute the Query and return a `QueryPromise`
- Using an action shortcut function, which returns a `QueryPromise`
  - Calling the action shortcut function will execute the Query and return a `QueryPromise`

The following is true for both the action shortcut function and the `QueryRef` function:
- The `QueryPromise` returned will resolve to the result of the Query once it has finished executing
- If the Query accepts arguments, both the action shortcut function and the `QueryRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Query
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `example` connector's generated functions to execute each query. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-queries).

## ListInventoryWithMedicines
You can execute the `ListInventoryWithMedicines` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listInventoryWithMedicines(options?: ExecuteQueryOptions): QueryPromise<ListInventoryWithMedicinesData, undefined>;

interface ListInventoryWithMedicinesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListInventoryWithMedicinesData, undefined>;
}
export const listInventoryWithMedicinesRef: ListInventoryWithMedicinesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listInventoryWithMedicines(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListInventoryWithMedicinesData, undefined>;

interface ListInventoryWithMedicinesRef {
  ...
  (dc: DataConnect): QueryRef<ListInventoryWithMedicinesData, undefined>;
}
export const listInventoryWithMedicinesRef: ListInventoryWithMedicinesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listInventoryWithMedicinesRef:
```typescript
const name = listInventoryWithMedicinesRef.operationName;
console.log(name);
```

### Variables
The `ListInventoryWithMedicines` query has no variables.
### Return Type
Recall that executing the `ListInventoryWithMedicines` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListInventoryWithMedicinesData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `ListInventoryWithMedicines`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listInventoryWithMedicines } from '@dataconnect/generated';


// Call the `listInventoryWithMedicines()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listInventoryWithMedicines();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listInventoryWithMedicines(dataConnect);

console.log(data.inventoryItems);

// Or, you can use the `Promise` API.
listInventoryWithMedicines().then((response) => {
  const data = response.data;
  console.log(data.inventoryItems);
});
```

### Using `ListInventoryWithMedicines`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listInventoryWithMedicinesRef } from '@dataconnect/generated';


// Call the `listInventoryWithMedicinesRef()` function to get a reference to the query.
const ref = listInventoryWithMedicinesRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listInventoryWithMedicinesRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.inventoryItems);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.inventoryItems);
});
```

# Mutations

There are two ways to execute a Data Connect Mutation using the generated Web SDK:
- Using a Mutation Reference function, which returns a `MutationRef`
  - The `MutationRef` can be used as an argument to `executeMutation()`, which will execute the Mutation and return a `MutationPromise`
- Using an action shortcut function, which returns a `MutationPromise`
  - Calling the action shortcut function will execute the Mutation and return a `MutationPromise`

The following is true for both the action shortcut function and the `MutationRef` function:
- The `MutationPromise` returned will resolve to the result of the Mutation once it has finished executing
- If the Mutation accepts arguments, both the action shortcut function and the `MutationRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Mutation
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `example` connector's generated functions to execute each mutation. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-mutations).

## CreateMedicine
You can execute the `CreateMedicine` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createMedicine(vars: CreateMedicineVariables): MutationPromise<CreateMedicineData, CreateMedicineVariables>;

interface CreateMedicineRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateMedicineVariables): MutationRef<CreateMedicineData, CreateMedicineVariables>;
}
export const createMedicineRef: CreateMedicineRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createMedicine(dc: DataConnect, vars: CreateMedicineVariables): MutationPromise<CreateMedicineData, CreateMedicineVariables>;

interface CreateMedicineRef {
  ...
  (dc: DataConnect, vars: CreateMedicineVariables): MutationRef<CreateMedicineData, CreateMedicineVariables>;
}
export const createMedicineRef: CreateMedicineRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createMedicineRef:
```typescript
const name = createMedicineRef.operationName;
console.log(name);
```

### Variables
The `CreateMedicine` mutation requires an argument of type `CreateMedicineVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateMedicineVariables {
  name: string;
  category: string;
  unit: string;
}
```
### Return Type
Recall that executing the `CreateMedicine` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateMedicineData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateMedicineData {
  medicine_insert: Medicine_Key;
}
```
### Using `CreateMedicine`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createMedicine, CreateMedicineVariables } from '@dataconnect/generated';

// The `CreateMedicine` mutation requires an argument of type `CreateMedicineVariables`:
const createMedicineVars: CreateMedicineVariables = {
  name: ..., 
  category: ..., 
  unit: ..., 
};

// Call the `createMedicine()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createMedicine(createMedicineVars);
// Variables can be defined inline as well.
const { data } = await createMedicine({ name: ..., category: ..., unit: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createMedicine(dataConnect, createMedicineVars);

console.log(data.medicine_insert);

// Or, you can use the `Promise` API.
createMedicine(createMedicineVars).then((response) => {
  const data = response.data;
  console.log(data.medicine_insert);
});
```

### Using `CreateMedicine`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createMedicineRef, CreateMedicineVariables } from '@dataconnect/generated';

// The `CreateMedicine` mutation requires an argument of type `CreateMedicineVariables`:
const createMedicineVars: CreateMedicineVariables = {
  name: ..., 
  category: ..., 
  unit: ..., 
};

// Call the `createMedicineRef()` function to get a reference to the mutation.
const ref = createMedicineRef(createMedicineVars);
// Variables can be defined inline as well.
const ref = createMedicineRef({ name: ..., category: ..., unit: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createMedicineRef(dataConnect, createMedicineVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.medicine_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.medicine_insert);
});
```

## RequestSupplies
You can execute the `RequestSupplies` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
requestSupplies(vars: RequestSuppliesVariables): MutationPromise<RequestSuppliesData, RequestSuppliesVariables>;

interface RequestSuppliesRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: RequestSuppliesVariables): MutationRef<RequestSuppliesData, RequestSuppliesVariables>;
}
export const requestSuppliesRef: RequestSuppliesRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
requestSupplies(dc: DataConnect, vars: RequestSuppliesVariables): MutationPromise<RequestSuppliesData, RequestSuppliesVariables>;

interface RequestSuppliesRef {
  ...
  (dc: DataConnect, vars: RequestSuppliesVariables): MutationRef<RequestSuppliesData, RequestSuppliesVariables>;
}
export const requestSuppliesRef: RequestSuppliesRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the requestSuppliesRef:
```typescript
const name = requestSuppliesRef.operationName;
console.log(name);
```

### Variables
The `RequestSupplies` mutation requires an argument of type `RequestSuppliesVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface RequestSuppliesVariables {
  medicineId: UUIDString;
  quantity: number;
}
```
### Return Type
Recall that executing the `RequestSupplies` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `RequestSuppliesData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface RequestSuppliesData {
  supplyRequest_insert: SupplyRequest_Key;
}
```
### Using `RequestSupplies`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, requestSupplies, RequestSuppliesVariables } from '@dataconnect/generated';

// The `RequestSupplies` mutation requires an argument of type `RequestSuppliesVariables`:
const requestSuppliesVars: RequestSuppliesVariables = {
  medicineId: ..., 
  quantity: ..., 
};

// Call the `requestSupplies()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await requestSupplies(requestSuppliesVars);
// Variables can be defined inline as well.
const { data } = await requestSupplies({ medicineId: ..., quantity: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await requestSupplies(dataConnect, requestSuppliesVars);

console.log(data.supplyRequest_insert);

// Or, you can use the `Promise` API.
requestSupplies(requestSuppliesVars).then((response) => {
  const data = response.data;
  console.log(data.supplyRequest_insert);
});
```

### Using `RequestSupplies`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, requestSuppliesRef, RequestSuppliesVariables } from '@dataconnect/generated';

// The `RequestSupplies` mutation requires an argument of type `RequestSuppliesVariables`:
const requestSuppliesVars: RequestSuppliesVariables = {
  medicineId: ..., 
  quantity: ..., 
};

// Call the `requestSuppliesRef()` function to get a reference to the mutation.
const ref = requestSuppliesRef(requestSuppliesVars);
// Variables can be defined inline as well.
const ref = requestSuppliesRef({ medicineId: ..., quantity: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = requestSuppliesRef(dataConnect, requestSuppliesVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.supplyRequest_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.supplyRequest_insert);
});
```

## UpdateStockSetting
You can execute the `UpdateStockSetting` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateStockSetting(vars: UpdateStockSettingVariables): MutationPromise<UpdateStockSettingData, UpdateStockSettingVariables>;

interface UpdateStockSettingRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateStockSettingVariables): MutationRef<UpdateStockSettingData, UpdateStockSettingVariables>;
}
export const updateStockSettingRef: UpdateStockSettingRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateStockSetting(dc: DataConnect, vars: UpdateStockSettingVariables): MutationPromise<UpdateStockSettingData, UpdateStockSettingVariables>;

interface UpdateStockSettingRef {
  ...
  (dc: DataConnect, vars: UpdateStockSettingVariables): MutationRef<UpdateStockSettingData, UpdateStockSettingVariables>;
}
export const updateStockSettingRef: UpdateStockSettingRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateStockSettingRef:
```typescript
const name = updateStockSettingRef.operationName;
console.log(name);
```

### Variables
The `UpdateStockSetting` mutation requires an argument of type `UpdateStockSettingVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateStockSettingVariables {
  id: UUIDString;
  threshold: number;
}
```
### Return Type
Recall that executing the `UpdateStockSetting` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateStockSettingData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateStockSettingData {
  stockSetting_update?: StockSetting_Key | null;
}
```
### Using `UpdateStockSetting`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateStockSetting, UpdateStockSettingVariables } from '@dataconnect/generated';

// The `UpdateStockSetting` mutation requires an argument of type `UpdateStockSettingVariables`:
const updateStockSettingVars: UpdateStockSettingVariables = {
  id: ..., 
  threshold: ..., 
};

// Call the `updateStockSetting()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateStockSetting(updateStockSettingVars);
// Variables can be defined inline as well.
const { data } = await updateStockSetting({ id: ..., threshold: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateStockSetting(dataConnect, updateStockSettingVars);

console.log(data.stockSetting_update);

// Or, you can use the `Promise` API.
updateStockSetting(updateStockSettingVars).then((response) => {
  const data = response.data;
  console.log(data.stockSetting_update);
});
```

### Using `UpdateStockSetting`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateStockSettingRef, UpdateStockSettingVariables } from '@dataconnect/generated';

// The `UpdateStockSetting` mutation requires an argument of type `UpdateStockSettingVariables`:
const updateStockSettingVars: UpdateStockSettingVariables = {
  id: ..., 
  threshold: ..., 
};

// Call the `updateStockSettingRef()` function to get a reference to the mutation.
const ref = updateStockSettingRef(updateStockSettingVars);
// Variables can be defined inline as well.
const ref = updateStockSettingRef({ id: ..., threshold: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateStockSettingRef(dataConnect, updateStockSettingVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.stockSetting_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.stockSetting_update);
});
```

