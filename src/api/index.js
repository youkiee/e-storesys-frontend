import dataWarehouseApi from './dataWarehouse'
import userProfileApi from './userProfile'
import securityApi from './security'
import marketingApi from './marketing'
import riskApi from './risk'
import systemApi from './system'
import behaviorApi from './behavior'

export {
  dataWarehouseApi,
  userProfileApi,
  securityApi,
  marketingApi,
  riskApi,
  systemApi,
  behaviorApi
}

export default {
  dataWarehouse: dataWarehouseApi,
  userProfile: userProfileApi,
  security: securityApi,
  marketing: marketingApi,
  risk: riskApi,
  system: systemApi,
  behavior: behaviorApi
}
