export enum Route {
  HOME = '/',
  JOIN = '/join',

  CREATE = '/create',
  CREATE_CATEGORY = '/create/:category',
  CREATE_TEMPLATE = '/create/:category/:template',

  ROOM = '/room/:roomId',
  ROOM_RESULTS = '/room/:roomId/results',
}
