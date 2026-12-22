import { studioEvents } from '@/lib/studio-events';

export function POST(request: Request) {
  const event = studioEvents.find(name=>name===request.headers.get('X-Studio-Event'));
  if (!event || request.headers.get('Sec-Fetch-Site') === 'cross-site') {
    return new Response(null,{status:400});
  }
  console.info(JSON.stringify({source:'eldstad',event}));
  return new Response(null,{status:204});
}
