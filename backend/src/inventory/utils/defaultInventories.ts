export const getSensorByProductId = (
  productId: string,
  isProd: boolean,
): string | null => {
  if (isProd) {
    switch (productId) {
      case '67470c57cda3ee59c740fad9':
        return 'Water_Temperature';
      case '67470c19cda3ee59c740fad8':
        return 'PH';
      case '67470bd5cda3ee59c740fad7':
        return 'EC';
      case '67470b8fcda3ee59c740fad6':
        return 'Humidity';
      case '67470a45cda3ee59c740fad5':
        return 'Temperature';
      default:
        return null;
    }
  }
  switch (productId) {
    case '673c20cda035efef026f6af6':
      return 'Water_Temperature';
    case '673c2088a035efef026f6af5':
      return 'PH';
    case '673c2045a035efef026f6af4':
      return 'EC';
    case '673c2036a035efef026f6af3':
      return 'Humidity';
    case '673c1fd2a035efef026f6af2':
      return 'Temperature';
    default:
      return null;
  }
};

export const defaultInventoriesForSandbox = [
  {
    productId: '673c20cda035efef026f6af6', // water temperature
    description: null,
    provider: 'local',
    quantity: 1,
    cost: 0,
    time: 1577880000000,
  },
  {
    productId: '673c2088a035efef026f6af5', // PH
    description: null,
    provider: 'local',
    quantity: 1,
    cost: 0,
    time: 1577880000000,
  },
  {
    productId: '673c2045a035efef026f6af4', // EC
    description: null,
    provider: 'local',
    quantity: 1,
    cost: 0,
    time: 1577880000000,
  },
  {
    productId: '673c2036a035efef026f6af3', // humidity
    description: null,
    provider: 'local',
    quantity: 1,
    cost: 0,
    time: 1577880000000,
  },
  {
    productId: '673c1fd2a035efef026f6af2', // temperature
    description: null,
    provider: 'local',
    quantity: 1,
    cost: 0,
    time: 1577880000000,
  },
];

export const defaultInventoriesForProd = [
  {
    productId: '67470c57cda3ee59c740fad9', // water temperature
    description: null,
    provider: 'local',
    quantity: 1,
    cost: 0,
    time: 1577880000000,
  },
  {
    productId: '67470c19cda3ee59c740fad8', // PH
    description: null,
    provider: 'local',
    quantity: 1,
    cost: 0,
    time: 1577880000000,
  },
  {
    productId: '67470bd5cda3ee59c740fad7', // EC
    description: null,
    provider: 'local',
    quantity: 1,
    cost: 0,
    time: 1577880000000,
  },
  {
    productId: '67470b8fcda3ee59c740fad6', // humidity
    description: null,
    provider: 'local',
    quantity: 1,
    cost: 0,
    time: 1577880000000,
  },
  {
    productId: '67470a45cda3ee59c740fad5', // temperature
    description: null,
    provider: 'local',
    quantity: 1,
    cost: 0,
    time: 1577880000000,
  },
];
