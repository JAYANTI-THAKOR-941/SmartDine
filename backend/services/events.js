let io;
export function setSocketServer(server) { io = server; }
export const restaurantRoom = restaurant => 'restaurant:' + restaurant;
export function publish(restaurant, event, payload) {
  io?.to(restaurantRoom(String(restaurant))).emit(event, payload);
}
