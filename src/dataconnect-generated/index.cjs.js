const { queryRef, executeQuery, validateArgsWithOptions, mutationRef, executeMutation, validateArgs, makeMemoryCacheProvider } = require('firebase/data-connect');

const connectorConfig = {
  connector: 'example',
  service: 'pms-fn',
  location: 'us-east4'
};
exports.connectorConfig = connectorConfig;
const dataConnectSettings = {
  cacheSettings: {
    cacheProvider: makeMemoryCacheProvider()
  }
};
exports.dataConnectSettings = dataConnectSettings;

const createMedicineRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateMedicine', inputVars);
}
createMedicineRef.operationName = 'CreateMedicine';
exports.createMedicineRef = createMedicineRef;

exports.createMedicine = function createMedicine(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(createMedicineRef(dcInstance, inputVars));
}
;

const requestSuppliesRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'RequestSupplies', inputVars);
}
requestSuppliesRef.operationName = 'RequestSupplies';
exports.requestSuppliesRef = requestSuppliesRef;

exports.requestSupplies = function requestSupplies(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(requestSuppliesRef(dcInstance, inputVars));
}
;

const listInventoryWithMedicinesRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'ListInventoryWithMedicines');
}
listInventoryWithMedicinesRef.operationName = 'ListInventoryWithMedicines';
exports.listInventoryWithMedicinesRef = listInventoryWithMedicinesRef;

exports.listInventoryWithMedicines = function listInventoryWithMedicines(dcOrOptions, options) {
  
  const { dc: dcInstance, vars: inputVars, options: inputOpts } = validateArgsWithOptions(connectorConfig, dcOrOptions, options, undefined,false, false);
  return executeQuery(listInventoryWithMedicinesRef(dcInstance, inputVars), inputOpts && { fetchPolicy: inputOpts.fetchPolicy });
}
;

const updateStockSettingRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'UpdateStockSetting', inputVars);
}
updateStockSettingRef.operationName = 'UpdateStockSetting';
exports.updateStockSettingRef = updateStockSettingRef;

exports.updateStockSetting = function updateStockSetting(dcOrVars, vars) {
  const { dc: dcInstance, vars: inputVars } = validateArgs(connectorConfig, dcOrVars, vars, true);
  return executeMutation(updateStockSettingRef(dcInstance, inputVars));
}
;
