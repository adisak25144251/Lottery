
export interface GloStatus {
  online: boolean;
  date?: string;
  source: string;
  latestDraw?: any; // Include raw data for audit verification
}

export const checkGloStatus = async (): Promise<GloStatus> => {
  try {
    const apiPath = '/api/glo/latest';
    const response = await fetch(apiPath);
    
    // Validate content type to avoid parsing HTML 404s as JSON
    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
        // If we get HTML (e.g. 404 page), assume API route is missing/offline
        return { online: false, source: 'Offline (API Route Missing)' };
    }

    if (response.ok) {
        const data = await response.json();
        if (data.ok && data.data) {
             return { 
                 online: true, 
                 date: data.data?.response?.date, 
                 source: 'Official GLO API',
                 latestDraw: data.data 
             };
        }
    }
    throw new Error('API unreachable');
  } catch (e) {
    console.warn("GLO API Check Failed (Offline Mode Active)");
    return { 
        online: false, 
        source: 'Offline (Connection Failed)' 
    };
  }
};

export const subscribeToGloUpdates = (
  onMessage: (data: any) => void,
  onError: (err: any) => void
): (() => void) => {
  let eventSource: EventSource | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;
  let isUnmounted = false;

  const connect = () => {
    if (isUnmounted) return;

    eventSource = new EventSource('/api/stream/latest');

    eventSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.type === 'latest_update') {
           onMessage(parsed.payload);
        }
      } catch (e) {
        console.error('SSE Parse Error', e);
      }
    };

    eventSource.onerror = (err) => {
      console.warn("Real-time stream disconnected. Attempting reconnect...");
      if (eventSource) {
          eventSource.close();
          eventSource = null;
      }
      if (onError) onError(err);
      
      // Auto-reconnect with exponential backoff or simple delay
      if (!retryTimer) {
          retryTimer = setTimeout(() => {
              retryTimer = null;
              connect();
          }, 5000);
      }
    };
  };

  connect();

  return () => {
    isUnmounted = true;
    if (retryTimer) clearTimeout(retryTimer);
    if (eventSource) eventSource.close();
  };
};
