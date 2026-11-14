export const weekdays = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
export type Market = { id: string; name: string; day: number; start: string; end: string; stall?: string };
export const defaultMarkets: Market[] = [
  { id:'palo', name:'Palo Alto Market', day:6, start:'09:00', end:'13:00', stall:'14' },
  { id:'cal', name:'Cal Ave Market', day:0, start:'09:00', end:'13:00' },
];
export function marketTime(time:string) {
  const [hour, minute] = time.split(':').map(Number);
  return String(hour % 12 || 12) + (minute ? ':' + String(minute).padStart(2,'0') : '') + (hour < 12 ? ' AM' : ' PM');
}
export function nextMarket(markets:Market[], now=new Date()){
  return markets.map(m=>{
    const date=new Date(now);
    date.setDate(date.getDate()+(m.day-now.getDay()+7)%7);
    const [hours,minutes]=m.start.split(':').map(Number);
    date.setHours(hours,minutes,0,0);
    if(date<=now)date.setDate(date.getDate()+7);
    return {market:m,date};
  }).sort((a,b)=>a.date.getTime()-b.date.getTime())[0];
}
