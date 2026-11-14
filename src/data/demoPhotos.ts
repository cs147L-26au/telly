export const demoPhotos = [
  {id:'wildflower', title:'Wildflower honey', description:'Golden honey beside wildflowers'},
  {id:'spring', title:'Spring blossoms', description:'A bee visiting apple blossoms'},
  {id:'lavender', title:'Lavender tasting', description:'A honey jar beside fresh lavender'},
  {id:'calave', title:'Market stall', description:'Honey jars at the farmers market'},
] as const;

export function seedPhoto(id:string) {
  const photo = demoPhotos.find(item => item.id === id);
  return photo ? [{id:id+'-photo', kind:'photo' as const, text:photo.description, uri:'demo:'+id}] : [];
}
