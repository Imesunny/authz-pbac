// src/types/testOrders.ts
export interface Farmer {
  name: string;
  id: string;
  phone: string;
  farmerReferenceCode: string;
  __typename: string;
}

export interface Plot {
  id: string;
  address: string;
  plotReferenceCode: string;
  __typename: string;
}

export interface TestCentre {
  id: string;
  name: string;
  __typename: string;
}

export interface Test {
  id: string;
  location: string;
  crop: string;
  testCompletedAt: string;
  results: any; // Define more specific type based on your data
  staticRecommendation: any; // Define more specific type based on your data
  __typename: string;
}

export interface AssignedOrganization {
  id: string;
  __typename: string;
}

export interface TestOrder {
  id: string;
  computedID: string;
  status: string;
  farmer: Farmer;
  plot: Plot;
  testCentre: TestCentre;
  createdAt: string;
  test: Test;
  assignedOrganization: AssignedOrganization;
  __typename: string;
}

export interface GetTestOrderDetailsVariables {
  organization?: string;
  type: string;
  farmer?: string;
  plot?: string;
  from?: string;
  to?: string;
  testCentre?: string;
  allotment?: string;
  status?: string;
  limit?: number;
  skip?: number;
  computedId?: string;
  allottedBy?: string;
}

export interface GetTestOrderDetailsResponse {
  getTestOrders: TestOrder[];
}

// src/pages/dashboard/soilHealth/type.ts (add these interfaces)
export interface TestFarmer {
  name: string;
  phone: string;
  __typename: string;
}

export interface TestDevice {
  id: string;
  __typename: string;
}

export interface TestData {
  id: string;
  farmer: TestFarmer;
  device: TestDevice;
  computedID: string;
  createdAt: string;
  updatedAt: string;
  html: string;
  results: any;
  __typename: string;
}

export interface GetTestVariables {
  id: string;
  htmlLocale?: string;
}

export interface GetTestResponse {
  getTest: TestData;
}

export interface GenerateAccessTokenVariables {
  generateAccessTokenRefreshToken: string;
  generateAccessTokenClientId: string;
  generateAccessTokenClientSecret: string;
}

export interface GenerateAccessTokenResponse {
  generateAccessToken: string;
}
