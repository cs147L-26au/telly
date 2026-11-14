import { Platform } from 'react-native';
import { type Channel, type Delivery, type Post } from '../model/prototype';
const simulatedFailures = new Set<Channel>();
export async function publishDemo(post: Post, channels: Channel[]): Promise<Delivery[]> {
  // Isolated adapter for a later server-backed Meta integration. Never sends externally.
  const fail = Platform.OS === 'web' ? new URLSearchParams(window.location.search).get('failPublish') : null;
  await new Promise(resolve => setTimeout(resolve, 500));
  return channels.map(channel => {
    if (Platform.OS === 'web' && !navigator.onLine) return { channel, status: 'failed', error: 'You appear to be offline. Reconnect and try again.' };
    if (fail === channel && !simulatedFailures.has(channel)) {
      simulatedFailures.add(channel);
      return { channel, status: 'failed', error: 'The connection was interrupted. Try again; your draft is safe.' };
    }
    return { channel, status: 'success' };
  });
}
